import {
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { JwtGuard } from '../auth/jwt.guard';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';
import { alerts } from '../db/schema';
import { severityRank } from '../rules/rules';
import { DocumentsService } from './documents.service';

@UseGuards(JwtGuard)
@Controller('documents/:id/alerts')
export class AlertsController {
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
    const rows = await this.db
      .select({
        id: alerts.id,
        ruleId: alerts.ruleId,
        severity: alerts.severity,
        title: alerts.title,
        explanation: alerts.explanation,
        chunkPosition: alerts.chunkPosition,
        sources: alerts.sources,
        lastVerified: alerts.lastVerified,
      })
      .from(alerts)
      .where(eq(alerts.documentId, id));
    return rows.sort(
      (a, b) =>
        severityRank(a.severity) - severityRank(b.severity) ||
        (a.chunkPosition ?? 0) - (b.chunkPosition ?? 0),
    );
  }
}
