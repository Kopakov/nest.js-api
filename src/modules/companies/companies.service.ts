import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CompanyQueryDto } from './dto/company-query.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) { }

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const existingCompany = await this.companyRepository.findOne({
      where: { domain: createCompanyDto.domain },
    });

    if (existingCompany) {
      throw new ConflictException('Company with this domain already exists');
    }

    const company = this.companyRepository.create(createCompanyDto);
    return this.companyRepository.save(company);
  }

  async findAll(query: CompanyQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.companyRepository.createQueryBuilder('company')
      .leftJoinAndSelect('company.users', 'users')
      .leftJoinAndSelect('company.projects', 'projects');

    // Search filter
    if (search) {
      queryBuilder.andWhere(
        '(company.name ILIKE :search OR company.domain ILIKE :search OR company.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Active status filter
    if (isActive !== undefined) {
      queryBuilder.andWhere('company.isActive = :isActive', { isActive });
    }

    // Sorting
    queryBuilder.orderBy(`company.${sortBy}`, sortOrder as 'ASC' | 'DESC');

    // Pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [companies, total] = await queryBuilder.getManyAndCount();

    return {
      data: companies,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['users', 'projects'],
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findOne(id);

    // Check for domain conflict if domain is being updated
    if (updateCompanyDto.domain && updateCompanyDto.domain !== company.domain) {
      const existingCompany = await this.companyRepository.findOne({
        where: { domain: updateCompanyDto.domain },
      });

      if (existingCompany) {
        throw new ConflictException('Company with this domain already exists');
      }
    }

    Object.assign(company, updateCompanyDto);
    return this.companyRepository.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await this.companyRepository.remove(company);
  }

  async toggleActiveStatus(id: string): Promise<Company> {
    const company = await this.findOne(id);
    company.isActive = !company.isActive;
    return this.companyRepository.save(company);
  }

  async getStatistics() {
    const totalCompanies = await this.companyRepository.count();
    const activeCompanies = await this.companyRepository.count({ where: { isActive: true } });

    const companiesWithUserCount = await this.companyRepository
      .createQueryBuilder('company')
      .leftJoin('company.users', 'users')
      .select('company.id', 'id')
      .addSelect('company.name', 'name')
      .addSelect('COUNT(users.id)', 'userCount')
      .groupBy('company.id')
      .addGroupBy('company.name')
      .getRawMany();

    return {
      totalCompanies,
      activeCompanies,
      companiesWithUserCount,
    };
  }
}
