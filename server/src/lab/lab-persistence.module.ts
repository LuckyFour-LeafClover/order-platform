import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { LabRepository } from './lab.repository.js';

@Module({
  imports: [DatabaseModule],
  providers: [LabRepository],
  exports: [LabRepository],
})
export class LabPersistenceModule {}
