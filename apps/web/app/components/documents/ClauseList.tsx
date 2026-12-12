import { SEVERITY_CLAUSE } from "../../lib/severity";
import type { ChunkDto, Severity } from "../../types/documents";

type Props = {
  chunks: ChunkDto[];
  severityByPosition: Map<number, Severity>;
  selectedPosition: number | null;
};

export function ClauseList({
  chunks,
  severityByPosition,
  selectedPosition,
}: Props) {
  return (
    <section aria-label="Document clauses" className="flex flex-col gap-3">
      {chunks.map((c) => {
        const severity = severityByPosition.get(c.position);
        return (
          <div
            key={c.position}
            id={`clause-${c.position}`}
            className={`rounded-lg border p-4 ${
              severity ? SEVERITY_CLAUSE[severity] : "border-slate-200 bg-white"
            } ${c.position === selectedPosition ? "ring-2 ring-sky-700" : ""}`}
          >
            {c.heading && <div className="mb-1 font-semibold">{c.heading}</div>}
            <p className="text-sm leading-relaxed">{c.content}</p>
          </div>
        );
      })}
    </section>
  );
}
