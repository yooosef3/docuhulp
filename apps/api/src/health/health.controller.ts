import { Controller, Get, Inject } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';

@Controller('health')
export class HealthController {
  constructor(@Inject(DB) private readonly db: Database) {}

  @Get()
  async check() {
    const result = await this.db.execute(
      sql`select current_database() as db, now() as time`,
    );
    return { status: 'ok', ...result.rows[0] };
  }
}
