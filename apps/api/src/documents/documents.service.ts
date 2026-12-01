import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join } from 'path';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';
import { documents } from '../db/schema';

const STORAGE_DIR = join(process.cwd(), 'storage');

// Check the real file content, not just the extension or client mime type
function detectType(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.subarray(0, 4).toString('latin1') === '%PDF') {
    return { mime: 'application/pdf', ext: '.pdf' };
  }
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.subarray(0, 8).equals(png)) {
    return { mime: 'image/png', ext: '.png' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  return null;
}

@Injectable()
export class DocumentsService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async upload(userId: string, file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded (field "file")');

    const type = detectType(file.buffer);
    if (!type) {
      throw new BadRequestException('Only PDF, PNG and JPEG files are allowed');
    }

    const id = randomUUID();
    const storedName = `${id}${type.ext}`;
    await mkdir(STORAGE_DIR, { recursive: true });
    await writeFile(join(STORAGE_DIR, storedName), file.buffer);

    // Multer decodes names as latin1; restore UTF-8 for display only
    const filename = Buffer.from(file.originalname, 'latin1')
      .toString('utf8')
      .slice(0, 200);

    const [doc] = await this.db
      .insert(documents)
      .values({
        id,
        userId,
        filename,
        storedName,
        mimeType: type.mime,
        sizeBytes: file.size,
      })
      .returning();
    return doc;
  }

  list(userId: string) {
    return this.db
      .select()
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.createdAt));
  }

  async get(userId: string, id: string) {
    const [doc] = await this.db
      .select()
      .from(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, userId)))
      .limit(1);
    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }

  async remove(userId: string, id: string) {
    const doc = await this.get(userId, id);
    await unlink(join(STORAGE_DIR, doc.storedName)).catch(() => undefined);
    await this.db.delete(documents).where(eq(documents.id, doc.id));
    return { deleted: true };
  }
}
