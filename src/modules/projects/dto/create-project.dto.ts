import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsDateString, IsNumber, Min, Max, IsArray } from 'class-validator';
import { ProjectStatus, ProjectPriority } from '../entities/project.entity';

export class CreateProjectDto {
  @ApiProperty({
    example: 'Website Redesign',
    description: 'Project name',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Complete redesign of the company website',
    description: 'Project description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'planning',
    description: 'Project status',
    enum: ProjectStatus,
    default: ProjectStatus.PLANNING,
  })
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @ApiProperty({
    example: 'medium',
    description: 'Project priority',
    enum: ProjectPriority,
    default: ProjectPriority.MEDIUM,
  })
  @IsOptional()
  @IsEnum(ProjectPriority)
  priority?: ProjectPriority;

  @ApiProperty({
    example: '2024-01-01',
    description: 'Project start date',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    example: '2024-06-30',
    description: 'Project end date',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    example: 50000,
    description: 'Project budget',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  budget?: number;

  @ApiProperty({
    example: '#FF5733',
    description: 'Project color',
    required: false,
  })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({
    example: ['frontend', 'design', 'responsive'],
    description: 'Project tags',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    example: 'company-uuid',
    description: 'Company ID',
    required: false,
  })
  @IsOptional()
  @IsString()
  companyId?: string;
}
