import { Module } from '@nestjs/common';
import { ChunksController } from './chunks.controller';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';

@Module({
  controllers: [DocumentsController, ChunksController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
