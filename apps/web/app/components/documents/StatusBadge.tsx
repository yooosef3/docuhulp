import type { DocStatus } from "../../types/documents";

const STYLE: Record<DocStatus, string> = {
  uploaded: "bg-slate-100 text-slate-700",
  processing: "bg-sky-100 text-sky-800",
  ready: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: DocStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${STYLE[status]}`}>
      {status}
    </span>
  );
}
