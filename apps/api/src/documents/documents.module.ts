import { Module } from '@nestjs/common';
import { AlertsController } from './alerts.controller';
import { ChunksController } from './chunks.controller';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';

@Module({
  controllers: [DocumentsController, ChunksController, AlertsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
