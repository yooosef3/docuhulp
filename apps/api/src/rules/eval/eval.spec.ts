import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { splitIntoClauses } from '../../ingest/text';
import { extractFacts } from '../facts';
import { evaluateRules } from '../rules';
import { CASES, ExpectedFacts } from './cases';

type Counts = { tp: number; fp: number; fn: number };

const FACT_KEYS: (keyof ExpectedFacts)[] = [
  'rent',
  'depositAmount',
  'depositMonths',
  'termMonths',
  'noticeMonths',
  'earlyFeeMonths',
  'latePenaltyPerDay',
  'uncappedIncrease',
];

function run(text: string) {
  const clauses = splitIntoClauses(text).map((c, i) => ({
    position: i,
    content: c.content,
  }));
  const f = extractFacts(clauses);
  const facts: ExpectedFacts = {
    rent: f.monthlyRent?.value,
    depositAmount: f.deposit?.value.amount,
    depositMonths: f.deposit?.value.monthsStated,
    termMonths: f.termMonths?.value,
    noticeMonths: f.noticeMonths?.value,
    earlyFeeMonths: f.earlyExitFeeMonths?.value,
    latePenaltyPerDay: f.latePenaltyPerDay?.value,
    uncappedIncrease: f.uncappedRentIncrease?.value,
  };
  return { facts, alerts: evaluateRules(f).map((x) => x.ruleId) };
}

const ratio = (a: number, b: number) => (b === 0 ? 1 : a / b);
const pct = (n: number) => `${(n * 100).toFixed(0)}%`;

function score({ tp, fp, fn }: Counts) {
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);
  const f1 =
    precision + recall === 0
      ? 0
      : (2 * precision * recall) / (precision + recall);
  return { precision, recall, f1 };
}

describe('Rule engine eval', () => {
  it('scores the engine on the golden dataset and writes a report', () => {
    const factCounts: Counts = { tp: 0, fp: 0, fn: 0 };
    const alertCounts: Counts = { tp: 0, fp: 0, fn: 0 };
    const problems: string[] = [];
    let perfect = 0;

    for (const c of CASES) {
      const got = run(c.text);
      const issues: string[] = [];

      for (const key of FACT_KEYS) {
        const want = c.facts[key];
        const have = got.facts[key];
        if (want === undefined && have === undefined) continue;
        if (want === have) {
          factCounts.tp++;
        } else {
          if (want !== undefined) factCounts.fn++;
          if (have !== undefined) factCounts.fp++;
          issues.push(
            `fact \`${key}\`: expected ${want ?? 'none'}, got ${have ?? 'none'}`,
          );
        }
      }

      const wantAlerts = new Set(c.alerts);
      const gotAlerts = new Set(got.alerts);
      for (const id of wantAlerts) {
        if (gotAlerts.has(id)) {
          alertCounts.tp++;
        } else {
          alertCounts.fn++;
          issues.push(`alert \`${id}\` was missed`);
        }
      }
      for (const id of gotAlerts) {
        if (!wantAlerts.has(id)) {
          alertCounts.fp++;
          issues.push(`alert \`${id}\` is a false alarm`);
        }
      }

      if (issues.length === 0) perfect++;
      else problems.push(`- **${c.id}** (${c.note}): ${issues.join('; ')}`);
    }

    const facts = score(factCounts);
    const alerts = score(alertCounts);

    const report = [
      '# Rule engine eval report',
      '',
      `Cases: ${CASES.length} fictional contracts. Fully correct: ${perfect}/${CASES.length}.`,
      '',
      '| Metric | Precision | Recall | F1 |',
      '|---|---|---|---|',
      `| Fact extraction | ${pct(facts.precision)} | ${pct(facts.recall)} | ${pct(facts.f1)} |`,
      `| Alerts | ${pct(alerts.precision)} | ${pct(alerts.recall)} | ${pct(alerts.f1)} |`,
      '',
      '## Known problems',
      '',
      problems.length ? problems.join('\n') : 'None.',
      '',
    ].join('\n');

    const dir = join(process.cwd(), 'evals');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'report.md'), report);
    console.log(report);

    // Regression gates: raise these as the engine improves
    expect(facts.recall).toBeGreaterThanOrEqual(0.9);
    expect(alerts.recall).toBeGreaterThanOrEqual(0.9);
    expect(alerts.precision).toBeGreaterThanOrEqual(0.95);
  });
});
