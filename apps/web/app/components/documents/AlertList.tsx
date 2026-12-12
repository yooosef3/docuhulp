import { hostname } from "../../lib/format";
import { SEVERITY_BADGE } from "../../lib/severity";
import type { AlertDto } from "../../types/documents";

type Props = {
  alerts: AlertDto[];
  docType: string;
  selectedId: string | null;
  onSelect: (alert: AlertDto) => void;
};

export function AlertList({ alerts, docType, selectedId, onSelect }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-bold">Alerts ({alerts.length})</h2>

      {alerts.length === 0 && (
        <p className="text-sm text-slate-600">
          {docType === "rental_contract"
            ? "No alerts found."
            : "Alerts are only available for rental contracts so far."}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {alerts.map((a) => (
          <button
            key={a.id}
            onClick={() => onSelect(a)}
            aria-expanded={selectedId === a.id}
            className={`rounded-lg border p-3 text-left hover:bg-slate-50 ${
              selectedId === a.id ? "border-sky-700" : "border-slate-200"
            }`}
          >
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${SEVERITY_BADGE[a.severity]}`}
            >
              {a.severity}
            </span>
            <div className="mt-1 text-sm font-semibold">{a.title}</div>

            {selectedId === a.id && (
              <div className="mt-2 text-sm text-slate-700">
                <p>{a.explanation}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Rule last checked: {a.lastVerified}
                </p>
                {a.sources.length > 0 ? (
                  <ul className="mt-1 text-xs">
                    {a.sources.map((s) => (
                      <li key={s}>
                        <a
                          href={s}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-sky-800 underline"
                        >
                          {hostname(s)}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    No official source checked for this rule.
                  </p>
                )}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
