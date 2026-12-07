import type { Facts } from './facts';

export type Severity = 'high' | 'medium' | 'low';

export type Finding = {
  ruleId: string;
  severity: Severity;
  title: string;
  explanation: string;
  position: number; // clause the alert points to
  sources: string[];
  lastVerified: string;
};

type Outcome = Pick<Finding, 'severity' | 'title' | 'explanation' | 'position'>;

type Rule = {
  id: string;
  sources: string[]; // official pages the rule is based on (empty = no source checked)
  lastVerified: string; // when a human last checked the rule against the sources
  evaluate: (facts: Facts) => Outcome | null;
};

// Tunable values: they come from law or are heuristics. Review them regularly.
export const CONFIG = {
  maxDepositMonths: 2, // contracts signed on/after 1 July 2023
  rentCaps2026: { free: 4.4, mid: 6.1, social: 4.1 }, // % per year
  maxLatePenaltyShareOfRent: 0.25, // heuristic: 30 days of daily penalties vs monthly rent
};

const round = (n: number) => Number(n.toFixed(1));

export const RULES: Rule[] = [
  {
    id: 'deposit-over-two-months',
    sources: [
      'https://www.rijksoverheid.nl/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom',
    ],
    lastVerified: '2026-12-04',
    evaluate: (f) => {
      const d = f.deposit;
      if (!d) return null;
      const months =
        d.value.amount !== undefined && f.monthlyRent
          ? d.value.amount / f.monthlyRent.value
          : d.value.monthsStated;
      if (months === undefined || months <= CONFIG.maxDepositMonths + 0.0001)
        return null;
      return {
        severity: 'high',
        title: `Deposit is ${round(months)} months of rent (legal maximum: ${CONFIG.maxDepositMonths})`,
        explanation:
          `The contract asks for a deposit of about ${round(months)} months of rent. ` +
          `For contracts signed on or after 1 July 2023, a deposit may be at most two months of basic rent (kale huur); ` +
          `for older contracts the maximum was three. If the rent in the contract includes service costs, ` +
          `the real basic rent is lower and the deposit is even higher in comparison. ` +
          `If the deposit is too high, a tenant can ask the municipality or the court to act.`,
        position: d.position,
      };
    },
  },
  {
    id: 'unlimited-rent-increase',
    sources: [
      'https://www.rijksoverheid.nl/vraag-en-antwoord/woning-huren/maximale-huurverhoging-vrijesectorhuur-2026',
      'https://www.rijksoverheid.nl/onderwerpen/huurverhoging',
    ],
    lastVerified: '2026-12-04',
    evaluate: (f) => {
      const u = f.uncappedRentIncrease;
      if (!u) return null;
      const c = CONFIG.rentCaps2026;
      return {
        severity: 'high',
        title: 'Landlord can raise the rent without a legal limit',
        explanation:
          `The clause lets the landlord choose the yearly increase regardless of the legal maximum. ` +
          `Yearly rent increases are capped by law and must be agreed in the contract. ` +
          `For 2026 the maximum is ${c.free}% in the free sector and ${c.mid}% in mid-rent homes ` +
          `(${c.social}% for social housing from 1 July 2026). A clause that ignores these caps conflicts with them.`,
        position: u.position,
      };
    },
  },
  {
    id: 'fixed-term-contract',
    sources: [
      'https://www.rijksoverheid.nl/vraag-en-antwoord/woning-verhuren/verschillende-soorten-huurcontracten-voor-een-woning',
    ],
    lastVerified: '2026-12-04',
    evaluate: (f) => {
      const t = f.termMonths;
      if (!t) return null;
      return {
        severity: 'medium',
        title: `Fixed-term contract (${t.value} months)`,
        explanation:
          `This contract has a fixed end date. Since 1 July 2024, new rental contracts are in principle for an indefinite period, ` +
          `and temporary contracts are only allowed in specific situations. If none of them applies to you, ` +
          `the fixed term may not be valid. These rules are under review in 2026, so check the current situation ` +
          `with the Huurcommissie or the Juridisch Loket.`,
        position: t.position,
      };
    },
  },
  {
    id: 'early-exit-fee',
    sources: [],
    lastVerified: '2026-12-04',
    evaluate: (f) => {
      const e = f.earlyExitFeeMonths;
      if (!e) return null;
      return {
        severity: 'medium',
        title: `Leaving early costs ${e.value} months of rent`,
        explanation:
          `Ending the contract in the first year costs ${e.value} months of rent on top of the notice period. ` +
          `This is a contract term and not automatically illegal, but it is expensive. ` +
          `Consider negotiating it before you sign. No official source was checked for this rule.`,
        position: e.position,
      };
    },
  },
  {
    id: 'high-daily-late-fee',
    sources: [],
    lastVerified: '2026-12-04',
    evaluate: (f) => {
      const p = f.latePenaltyPerDay;
      if (!p) return null;
      const month = p.value * 30;
      const limit = f.monthlyRent
        ? f.monthlyRent.value * CONFIG.maxLatePenaltyShareOfRent
        : 0;
      if (f.monthlyRent && month <= limit) return null;
      return {
        severity: 'medium',
        title: `Late-payment fee of €${p.value} per day`,
        explanation:
          `A fee of €${p.value} per day adds up to about €${Math.round(month)} in a month. ` +
          `Courts can reduce contractual penalties that are clearly excessive (art. 6:94 BW). ` +
          `Treat this as negotiable. No official source was checked for this rule.`,
        position: p.position,
      };
    },
  },
];

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
export const severityRank = (s: string) => RANK[s as Severity] ?? 3;

export function evaluateRules(facts: Facts): Finding[] {
  const findings: Finding[] = [];
  for (const rule of RULES) {
    const outcome = rule.evaluate(facts);
    if (outcome) {
      findings.push({
        ruleId: rule.id,
        sources: rule.sources,
        lastVerified: rule.lastVerified,
        ...outcome,
      });
    }
  }
  return findings.sort(
    (a, b) => RANK[a.severity] - RANK[b.severity] || a.position - b.position,
  );
}
