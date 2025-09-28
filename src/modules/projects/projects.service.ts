import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectStatus, ProjectPriority } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
  ) { }

  async create(createProjectDto: CreateProjectDto, ownerId: string): Promise<Project> {
    const project = this.projectRepository.create({
      ...createProjectDto,
      ownerId,
    });
    return this.projectRepository.save(project);
  }

  async findAll(query: ProjectQueryDto, user: User) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      priority,
      ownerId,
      companyId,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.projectRepository.createQueryBuilder('project')
      .leftJoinAndSelect('project.owner', 'owner')
      .leftJoinAndSelect('project.company', 'company')
      .leftJoinAndSelect('project.tasks', 'tasks');

    // Search filter
    if (search) {
      queryBuilder.andWhere(
        '(project.name ILIKE :search OR project.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Status filter
    if (status) {
      queryBuilder.andWhere('project.status = :status', { status });
    }

    // Priority filter
    if (priority) {
      queryBuilder.andWhere('project.priority = :priority', { priority });
    }

    // Owner filter
    if (ownerId) {
      queryBuilder.andWhere('project.ownerId = :ownerId', { ownerId });
    }

    // Company filter
    if (companyId) {
      queryBuilder.andWhere('project.companyId = :companyId', { companyId });
    }

    // User-based filtering (non-admin users can only see their own projects or company projects)
    if (user.role !== 'admin') {
      if (user.companyId) {
        queryBuilder.andWhere(
          '(project.ownerId = :userId OR project.companyId = :companyId)',
          { userId: user.id, companyId: user.companyId }
        );
      } else {
        queryBuilder.andWhere('project.ownerId = :userId', { userId: user.id });
      }
    }

    // Sorting
    queryBuilder.orderBy(`project.${sortBy}`, sortOrder as 'ASC' | 'DESC');

    // Pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [projects, total] = await queryBuilder.getManyAndCount();

    return {
      data: projects,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, user: User): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: ['owner', 'company', 'tasks', 'tasks.assignee'],
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Check permissions
    if (user.role !== 'admin' && project.ownerId !== user.id && project.companyId !== user.companyId) {
      throw new ForbiddenException('You do not have permission to view this project');
    }

    return project;
  }

  async update(id: string, updateProjectDto: UpdateProjectDto, user: User): Promise<Project> {
    const project = await this.findOne(id, user);

    // Check if user can update (owner or admin)
    if (user.role !== 'admin' && project.ownerId !== user.id) {
      throw new ForbiddenException('You do not have permission to update this project');
    }

    Object.assign(project, updateProjectDto);
    return this.projectRepository.save(project);
  }

  async remove(id: string, user: User): Promise<void> {
    const project = await this.findOne(id, user);

    // Check if user can delete (owner or admin)
    if (user.role !== 'admin' && project.ownerId !== user.id) {
      throw new ForbiddenException('You do not have permission to delete this project');
    }

    await this.projectRepository.remove(project);
  }

  async updateStatus(id: string, status: ProjectStatus, user: User): Promise<Project> {
    const project = await this.findOne(id, user);

    // Check if user can update status
    if (user.role !== 'admin' && project.ownerId !== user.id) {
      throw new ForbiddenException('You do not have permission to update this project status');
    }

    project.status = status;

    // Set completion date if status is completed
    if (status === ProjectStatus.COMPLETED) {
      project.progress = 100;
    }

    return this.projectRepository.save(project);
  }

  async updateProgress(id: string, progress: number, user: User): Promise<Project> {
    const project = await this.findOne(id, user);

    // Check if user can update progress
    if (user.role !== 'admin' && project.ownerId !== user.id) {
      throw new ForbiddenException('You do not have permission to update this project progress');
    }

    if (progress < 0 || progress > 100) {
      throw new Error('Progress must be between 0 and 100');
    }

    project.progress = progress;

    // Update status based on progress
    if (progress === 100 && project.status !== ProjectStatus.COMPLETED) {
      project.status = ProjectStatus.COMPLETED;
    } else if (progress > 0 && project.status === ProjectStatus.PLANNING) {
      project.status = ProjectStatus.ACTIVE;
    }

    return this.projectRepository.save(project);
  }

  async getStatistics(user: User) {
    const queryBuilder = this.projectRepository.createQueryBuilder('project');

    // User-based filtering
    if (user.role !== 'admin') {
      if (user.companyId) {
        queryBuilder.andWhere(
          '(project.ownerId = :userId OR project.companyId = :companyId)',
          { userId: user.id, companyId: user.companyId }
        );
      } else {
        queryBuilder.andWhere('project.ownerId = :userId', { userId: user.id });
      }
    }

    const totalProjects = await queryBuilder.getCount();

    const projectsByStatus = await queryBuilder
      .select('project.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('project.status')
      .getRawMany();

    const projectsByPriority = await queryBuilder
      .select('project.priority', 'priority')
      .addSelect('COUNT(*)', 'count')
      .groupBy('project.priority')
      .getRawMany();

    const overdueProjects = await queryBuilder
      .andWhere('project.endDate < :now', { now: new Date() })
      .andWhere('project.status != :completed', { completed: ProjectStatus.COMPLETED })
      .getCount();

    return {
      totalProjects,
      projectsByStatus,
      projectsByPriority,
      overdueProjects,
    };
  }
}
