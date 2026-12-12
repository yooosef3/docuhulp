import { http } from "../lib/http";
import { DOCUMENT_LINKS } from "../service-links/documents.links";
import type { AlertDto, ChunkDto, DocumentDto } from "../types/documents";

export const documentsService = {
  list: () => http<DocumentDto[]>(DOCUMENT_LINKS.base),

  get: (id: string) => http<DocumentDto>(DOCUMENT_LINKS.byId(id)),

  chunks: (id: string) => http<ChunkDto[]>(DOCUMENT_LINKS.chunks(id)),

  alerts: (id: string) => http<AlertDto[]>(DOCUMENT_LINKS.alerts(id)),

  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http<DocumentDto>(DOCUMENT_LINKS.base, {
      method: "POST",
      body: form,
    });
  },

  remove: (id: string) =>
    http<{ deleted: boolean }>(DOCUMENT_LINKS.byId(id), { method: "DELETE" }),
};
