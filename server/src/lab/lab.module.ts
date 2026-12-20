import { Module } from '@nestjs/common';
import { LabController } from './lab.controller.js';
import { LabPersistenceModule } from './lab-persistence.module.js';
import { LabService } from './lab.service.js';

@Module({
  imports: [LabPersistenceModule],
  controllers: [LabController],
  providers: [LabService],
  exports: [LabService],
})
export class LabModule {}
