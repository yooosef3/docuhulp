import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';
import { alerts, chunks, documents } from '../db/schema';
import { extractFacts } from '../rules/facts';
import { evaluateRules } from '../rules/rules';
import { detectDocType, splitIntoClauses } from './text';

// Import the file directly: the package's index runs debug code on load
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require('pdf-parse/lib/pdf-parse.js') as (
  data: Buffer,
) => Promise<{ text: string; numpages: number }>;

const STORAGE_DIR = join(process.cwd(), 'storage');

// pdf-parse (old pdf.js) sometimes throws "bad XRef entry" on the first
// attempt and succeeds on the next one. A truly broken file fails both times.
async function parsePdf(buffer: Buffer) {
  try {
    return await pdfParse(buffer);
  } catch {
    return await pdfParse(buffer);
  }
}

type Job = { id: string; stored_name: string; mime_type: string };

@Injectable()
export class IngestService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(IngestService.name);
  private timer?: NodeJS.Timeout;
  private busy = false;

  constructor(@Inject(DB) private readonly db: Database) {}

  async onModuleInit() {
    // Crash recovery: anything left in "processing" goes back to the queue
    await this.db
      .update(documents)
      .set({ status: 'uploaded' })
      .where(eq(documents.status, 'processing'));
    this.timer = setInterval(() => void this.tick(), 3000);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      let job = await this.claim();
      while (job) {
        await this.process(job);
        job = await this.claim();
      }
    } catch (e) {
      this.log.error(`Worker error: ${e instanceof Error ? e.message : e}`);
    } finally {
      this.busy = false;
    }
  }

  // Atomically take one document; SKIP LOCKED makes this safe with several workers
  private async claim(): Promise<Job | undefined> {
    const res = await this.db.execute<Job>(sql`
      update documents set status = 'processing'
      where id = (
        select id from documents
        where status = 'uploaded'
        order by created_at
        limit 1
        for update skip locked
      )
      returning id, stored_name, mime_type`);
    return res.rows[0];
  }

  private async process(job: Job) {
    try {
      if (job.mime_type !== 'application/pdf') {
        throw new Error('Image OCR is not available yet');
      }
      const buffer = await readFile(join(STORAGE_DIR, job.stored_name));
      const parsed = await parsePdf(buffer);
      const text = parsed.text.trim();

      if (text.length < 30 * parsed.numpages) {
        throw new Error(
          'No text layer found (scanned PDF). OCR is not available yet',
        );
      }
      const clauses = splitIntoClauses(text);
      if (clauses.length === 0) throw new Error('No readable clauses found');

      const docType = detectDocType(text);
      const facts = extractFacts(
        clauses.map((c, i) => ({ position: i, content: c.content })),
      );
      // The rules only apply to rental contracts
      const findings =
        docType === 'rental_contract' ? evaluateRules(facts) : [];

      await this.db.transaction(async (tx) => {
        await tx.delete(chunks).where(eq(chunks.documentId, job.id));
        await tx.insert(chunks).values(
          clauses.map((c, i) => ({
            documentId: job.id,
            position: i,
            heading: c.heading,
            content: c.content,
          })),
        );
        await tx.delete(alerts).where(eq(alerts.documentId, job.id));
        if (findings.length > 0) {
          await tx.insert(alerts).values(
            findings.map((f) => ({
              documentId: job.id,
              ruleId: f.ruleId,
              severity: f.severity,
              title: f.title,
              explanation: f.explanation,
              chunkPosition: f.position,
              sources: f.sources,
              lastVerified: f.lastVerified,
            })),
          );
        }
        await tx
          .update(documents)
          .set({
            status: 'ready',
            docType,
            pageCount: parsed.numpages,
            facts,
            errorMessage: null,
          })
          .where(eq(documents.id, job.id));
      });
      // Never log document text: it is personal data
      this.log.log(
        `Document ${job.id} ready: ${clauses.length} clauses, ${findings.length} alerts`,
      );
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      this.log.warn(`Document ${job.id} failed: ${message}`);
      await this.db
        .update(documents)
        .set({ status: 'failed', errorMessage: message.slice(0, 300) })
        .where(eq(documents.id, job.id));
    }
  }
}
