"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, type ChangeEvent } from "react";
import { useDocuments } from "../../hooks/documents/useDocuments";
import { useUploadDocument } from "../../hooks/documents/useUploadDocument";
import { StatusBadge } from "./StatusBadge";

const TYPE_LABEL: Record<string, string> = {
  rental_contract: "Rental contract",
  tax_letter: "Tax letter",
  unknown: "Document",
};

export function DocumentSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const fileInput = useRef<HTMLInputElement>(null);
  const documents = useDocuments();
  const upload = useUploadDocument();

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    upload.mutate(file, {
      onSuccess: (doc) => router.push(`/documents/${doc.id}`),
    });
  }

  const errorMessage = upload.error?.message ?? documents.error?.message;

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-white p-4">
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        onChange={onFile}
        className="hidden"
      />
      <button
        onClick={() => fileInput.current?.click()}
        disabled={upload.isPending}
        className="h-11 w-full rounded-lg bg-sky-800 font-semibold text-white hover:bg-sky-900 disabled:opacity-60"
      >
        {upload.isPending ? "Uploading…" : "+ Upload document"}
      </button>

      {errorMessage && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {errorMessage}
        </p>
      )}

      <h2 className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Your documents
      </h2>

      <ul className="flex flex-col gap-1">
        {documents.data?.map((d) => (
          <li key={d.id}>
            <Link
              href={`/documents/${d.id}`}
              className={`block rounded-lg border px-3 py-2 ${
                pathname === `/documents/${d.id}`
                  ? "border-sky-300 bg-sky-50"
                  : "border-transparent hover:bg-slate-50"
              }`}
            >
              <div className="truncate text-sm font-medium">{d.filename}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span>{TYPE_LABEL[d.docType] ?? "Document"}</span>
                <StatusBadge status={d.status} />
              </div>
            </Link>
          </li>
        ))}
        {documents.isPending && (
          <li className="px-1 text-sm text-slate-500">Loading…</li>
        )}
        {documents.data?.length === 0 && (
          <li className="px-1 text-sm text-slate-500">No documents yet.</li>
        )}
      </ul>
    </aside>
  );
}
