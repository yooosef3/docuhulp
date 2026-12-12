import { eur } from "../../lib/format";
import type { Facts } from "../../types/documents";

function buildItems(f: Facts | null) {
  const items: { label: string; value: string }[] = [];
  if (!f) return items;

  if (f.monthlyRent)
    items.push({ label: "Monthly rent", value: eur(f.monthlyRent.value) });
  if (f.deposit) {
    const { amount, monthsStated } = f.deposit.value;
    const parts = [
      amount !== undefined ? eur(amount) : null,
      monthsStated !== undefined ? `${monthsStated} month(s)` : null,
    ].filter(Boolean);
    items.push({ label: "Deposit", value: parts.join(" · ") });
  }
  if (f.termMonths)
    items.push({ label: "Fixed term", value: `${f.termMonths.value} months` });
  if (f.noticeMonths)
    items.push({
      label: "Notice period",
      value: `${f.noticeMonths.value} month(s)`,
    });
  if (f.earlyExitFeeMonths) {
    items.push({
      label: "Early exit fee",
      value: `${f.earlyExitFeeMonths.value} months of rent`,
    });
  }
  if (f.latePenaltyPerDay) {
    items.push({
      label: "Late fee",
      value: `${eur(f.latePenaltyPerDay.value)} per day`,
    });
  }
  return items;
}

export function FactsCard({ facts }: { facts: Facts | null }) {
  const items = buildItems(facts);
  if (items.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-bold">Key facts</h2>
      <div className="grid grid-cols-2 gap-2">
        {items.map((x) => (
          <div key={x.label} className="rounded-lg bg-slate-50 p-3">
            <div className="text-xs text-slate-600">{x.label}</div>
            <div className="font-bold">{x.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
