import {
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { JwtGuard } from '../auth/jwt.guard';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';
import { chunks } from '../db/schema';
import { DocumentsService } from './documents.service';

@UseGuards(JwtGuard)
@Controller('documents/:id/chunks')
export class ChunksController {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly documents: DocumentsService,
  ) {}

  @Get()
  async list(
    @Req() req: { user: { sub: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.documents.get(req.user.sub, id); // 404 if it isn't yours
    return this.db
      .select({
        position: chunks.position,
        heading: chunks.heading,
        content: chunks.content,
      })
      .from(chunks)
      .where(eq(chunks.documentId, id))
      .orderBy(asc(chunks.position));
  }
}
