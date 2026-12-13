export type ClauseInput = { position: number; content: string };
export type Fact<T> = { value: T; position: number };

export type Facts = {
  monthlyRent?: Fact<number>;
  deposit?: Fact<{ amount?: number; monthsStated?: number }>;
  termMonths?: Fact<number>;
  noticeMonths?: Fact<number>;
  earlyExitFeeMonths?: Fact<number>;
  latePenaltyPerDay?: Fact<number>;
  uncappedRentIncrease?: Fact<true>;
};

const NUMBER_WORDS: Record<string, number> = {
  een: 1,
  één: 1,
  twee: 2,
  drie: 3,
  vier: 4,
  vijf: 5,
  zes: 6,
  zeven: 7,
  acht: 8,
  negen: 9,
  tien: 10,
  elf: 11,
  twaalf: 12,
};

export function toNumber(token: string): number | undefined {
  const t = token.toLowerCase();
  if (/^\d+$/.test(t)) return Number(t);
  return NUMBER_WORDS[t];
}

// Dutch format "1.450,00" -> 1450. Also accepts "1450.00" and "1450".
export function parseEuro(raw: string): number | undefined {
  let s = raw.trim();
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (!/^\d+\.\d{2}$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

const AMOUNT = String.raw`(?:€|eur(?:o)?)\s*(\d+(?:[.,]\d+)*)`;
const WORD = String.raw`([\p{L}\d]+)`;

const RE = {
  rent: [
    new RegExp(String.raw`huurprijs\s+(?:bedraagt|is)\s+${AMOUNT}`, 'iu'),
    new RegExp(String.raw`kale\s+huur[^€]{0,60}?${AMOUNT}`, 'iu'),
  ],
  depositAmount: new RegExp(String.raw`waarborgsom[^€]{0,160}?${AMOUNT}`, 'iu'),
  depositMonths: new RegExp(
    String.raw`waarborgsom[^.]{0,80}?${WORD}\s+maand(?:en)?\s+(?:kale\s+)?huur`,
    'iu',
  ),
  term: new RegExp(
    String.raw`(?:duur|looptijd)\s+van\s+${WORD}\s+(maanden|jaren|jaar)`,
    'iu',
  ),
  notice: new RegExp(
    String.raw`opzegtermijn\s+van\s+${WORD}\s+maand(?:en)?`,
    'iu',
  ),
  earlyFee: new RegExp(
    String.raw`vergoeding\s+van\s+${WORD}\s+maand(?:en)?\s+huur`,
    'iu',
  ),
  penalty: new RegExp(String.raw`boete[^€]{0,100}?${AMOUNT}\s*per\s+dag`, 'iu'),
};

// "huur" as its own word: matches huur, huurprijs, huurverhoging but not "verhuurder"
const RENT_WORD = /\bhuur(?:prijs|verhoging)?\b/i;
const CHANGE_WORD = /verhoog|verhog|aanpas|aangepast|wijzig|verander/i;
const UNRESTRICTED = [
  /ongeacht\s+(?:het\s+)?wettelijk/i,
  /percentage\s+van\s+zijn\s+keuze/i,
  /naar\s+eigen\s+inzicht/i,
  /naar\s+believen/i,
  /zonder\s+(?:enige\s+)?beperking/i,
  /te\s+allen\s+tijde/i,
];

// One sentence must talk about changing the rent AND say that nothing limits it
function isUncappedIncrease(text: string): boolean {
  return text
    .split(/(?<=[.!?])\s+/)
    .some(
      (sentence) =>
        RENT_WORD.test(sentence) &&
        CHANGE_WORD.test(sentence) &&
        UNRESTRICTED.some((re) => re.test(sentence)),
    );
}

export function extractFacts(clauses: ClauseInput[]): Facts {
  const facts: Facts = {};

  for (const { position, content: text } of clauses) {
    if (!facts.monthlyRent) {
      for (const re of RE.rent) {
        const m = re.exec(text);
        const value = m ? parseEuro(m[1]) : undefined;
        if (value !== undefined) {
          facts.monthlyRent = { value, position };
          break;
        }
      }
    }

    if (!facts.deposit) {
      const a = RE.depositAmount.exec(text);
      const m = RE.depositMonths.exec(text);
      const amount = a ? parseEuro(a[1]) : undefined;
      const monthsStated = m ? toNumber(m[1]) : undefined;
      if (amount !== undefined || monthsStated !== undefined) {
        facts.deposit = { value: { amount, monthsStated }, position };
      }
    }

    if (!facts.termMonths) {
      const m = RE.term.exec(text);
      const n = m ? toNumber(m[1]) : undefined;
      if (m && n !== undefined) {
        const value = m[2].toLowerCase() === 'maanden' ? n : n * 12;
        facts.termMonths = { value, position };
      }
    }

    if (!facts.noticeMonths) {
      const m = RE.notice.exec(text);
      const value = m ? toNumber(m[1]) : undefined;
      if (value !== undefined) facts.noticeMonths = { value, position };
    }

    if (!facts.earlyExitFeeMonths) {
      const m = RE.earlyFee.exec(text);
      const value = m ? toNumber(m[1]) : undefined;
      if (value !== undefined) facts.earlyExitFeeMonths = { value, position };
    }

    if (!facts.latePenaltyPerDay) {
      const m = RE.penalty.exec(text);
      const value = m ? parseEuro(m[1]) : undefined;
      if (value !== undefined) facts.latePenaltyPerDay = { value, position };
    }

    if (!facts.uncappedRentIncrease && isUncappedIncrease(text)) {
      facts.uncappedRentIncrease = { value: true, position };
    }
  }
  return facts;
}
