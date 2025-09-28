import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) { }

  async log(
    action: AuditAction,
    entityType: string,
    entityId: string,
    userId: string,
    oldValues?: Record<string, any>,
    newValues?: Record<string, any>,
    metadata?: Record<string, any>,
  ) {
    const auditLog = this.auditLogRepository.create({
      action,
      entityType,
      entityId,
      userId,
      oldValues,
      newValues,
      metadata,
    });

    return this.auditLogRepository.save(auditLog);
  }
}
