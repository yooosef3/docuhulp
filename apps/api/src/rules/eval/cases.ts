// Fictional contracts only. Never put real personal data in this file.
// "facts" and "alerts" are what a careful human reader would extract and flag.

export type ExpectedFacts = {
  rent?: number;
  depositAmount?: number;
  depositMonths?: number;
  termMonths?: number;
  noticeMonths?: number;
  earlyFeeMonths?: number;
  latePenaltyPerDay?: number;
  uncappedIncrease?: boolean;
};

export type EvalCase = {
  id: string;
  note: string;
  text: string;
  facts: ExpectedFacts;
  alerts: string[];
};

const lines = (...l: string[]) => l.join('\n');

export const CASES: EvalCase[] = [
  {
    id: 'risky-basic',
    note: 'The fictional contract from our mockup: all five alerts',
    text: lines(
      'Huurovereenkomst woonruimte',
      'Artikel 3 - Duur',
      'De overeenkomst wordt aangegaan voor de duur van twaalf maanden.',
      'Artikel 4 - Huurprijs en indexering',
      'De huurprijs bedraagt € 1.450,00 per maand. De verhuurder is gerechtigd de huurprijs ieder jaar met een percentage van zijn keuze te verhogen, ongeacht het wettelijk toegestane maximum.',
      'Artikel 6 - Waarborgsom',
      'Huurder voldoet bij aanvang een waarborgsom van drie maanden huur (€ 4.350,00).',
      'Artikel 9 - Tussentijdse opzegging',
      'Bij opzegging in het eerste jaar is huurder een vergoeding van twee maanden huur verschuldigd.',
      'Artikel 10 - Boete bij te late betaling',
      'Bij te late betaling is huurder een boete verschuldigd van € 50,00 per dag.',
    ),
    facts: {
      rent: 1450,
      depositAmount: 4350,
      depositMonths: 3,
      termMonths: 12,
      earlyFeeMonths: 2,
      latePenaltyPerDay: 50,
      uncappedIncrease: true,
    },
    alerts: [
      'unlimited-rent-increase',
      'deposit-over-two-months',
      'fixed-term-contract',
      'early-exit-fee',
      'high-daily-late-fee',
    ],
  },
  {
    id: 'clean-two-months',
    note: 'Compliant contract: deposit of exactly two months, no red flags',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.200,00 per maand. De huurprijs wordt jaarlijks per 1 juli aangepast met het wettelijk toegestane percentage.',
      'Artikel 2 - Waarborgsom',
      'Huurder voldoet een waarborgsom van twee maanden kale huur (€ 2.400,00).',
      'Artikel 3 - Duur',
      'De overeenkomst wordt aangegaan voor onbepaalde tijd.',
      'Artikel 4 - Opzegging',
      'Huurder kan opzeggen met een opzegtermijn van één maand.',
    ),
    facts: {
      rent: 1200,
      depositAmount: 2400,
      depositMonths: 2,
      noticeMonths: 1,
    },
    alerts: [],
  },
  {
    id: 'deposit-3-months-digits',
    note: 'Deposit written with a digit and "kale huur"',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De kale huur bedraagt € 1.200,00 per maand.',
      'Artikel 2 - Waarborgsom',
      'Bij aanvang betaalt huurder een waarborgsom van 3 maanden kale huur, zijnde € 3.600,00.',
    ),
    facts: { rent: 1200, depositAmount: 3600, depositMonths: 3 },
    alerts: ['deposit-over-two-months'],
  },
  {
    id: 'deposit-amount-only',
    note: 'Deposit given only as an amount (2.5 months)',
    text: lines(
      'Artikel 1 - Huur',
      'De huurprijs is € 2.000,00 per maand.',
      'Artikel 2 - Borg',
      'De waarborgsom bedraagt € 5.000,00.',
    ),
    facts: { rent: 2000, depositAmount: 5000 },
    alerts: ['deposit-over-two-months'],
  },
  {
    id: 'deposit-one-month-word',
    note: 'One month, written with an accented word',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 900,00 per maand.',
      'Artikel 2 - Waarborgsom',
      'De waarborgsom is ter hoogte van één maand huur.',
    ),
    facts: { rent: 900, depositMonths: 1 },
    alerts: [],
  },
  {
    id: 'increase-eigen-inzicht',
    note: 'Unlimited increase, different wording',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.300,00 per maand.',
      'Artikel 2 - Indexering',
      'De verhuurder mag de huurprijs ieder jaar naar eigen inzicht verhogen.',
    ),
    facts: { rent: 1300, uncappedIncrease: true },
    alerts: ['unlimited-rent-increase'],
  },
  {
    id: 'increase-wording-not-covered',
    note: 'Hard case: unlimited change without the word "verhogen"',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.300,00 per maand.',
      'Artikel 2 - Wijziging',
      'De huurprijs kan door de verhuurder te allen tijde worden aangepast, zonder enige beperking.',
    ),
    facts: { rent: 1300, uncappedIncrease: true },
    alerts: ['unlimited-rent-increase'],
  },
  {
    id: 'increase-legit',
    note: 'Increase limited to the legal percentage: no alert',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.100,00 per maand.',
      'Artikel 2 - Indexering',
      'De huurprijs wordt jaarlijks per 1 juli verhoogd met het wettelijk toegestane percentage.',
    ),
    facts: { rent: 1100 },
    alerts: [],
  },
  {
    id: 'service-costs-trap',
    note: 'Trap: "naar eigen inzicht" about service-cost advances, not rent',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.100,00 per maand.',
      'Artikel 2 - Servicekosten',
      'De verhuurder kan het voorschot voor servicekosten naar eigen inzicht verhogen, met jaarlijkse afrekening.',
    ),
    facts: { rent: 1100 },
    alerts: [],
  },
  {
    id: 'late-fee-small',
    note: 'Small daily late fee: should not be flagged',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.000,00 per maand.',
      'Artikel 2 - Te late betaling',
      'Bij te late betaling is huurder een boete verschuldigd van € 5,00 per dag.',
    ),
    facts: { rent: 1000, latePenaltyPerDay: 5 },
    alerts: [],
  },
  {
    id: 'term-24-months-notice',
    note: 'Fixed term in months plus a notice period',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.500,00 per maand.',
      'Artikel 2 - Duur',
      'De huurovereenkomst heeft een looptijd van 24 maanden.',
      'Artikel 3 - Opzegging',
      'Huurder kan opzeggen met een opzegtermijn van 3 maanden.',
    ),
    facts: { rent: 1500, termMonths: 24, noticeMonths: 3 },
    alerts: ['fixed-term-contract'],
  },
  {
    id: 'term-one-year-wording',
    note: 'Hard case: term written as "één jaar"',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.500,00 per maand.',
      'Artikel 2 - Duur',
      'De overeenkomst wordt aangegaan voor de duur van één jaar.',
    ),
    facts: { rent: 1500, termMonths: 12 },
    alerts: ['fixed-term-contract'],
  },
  {
    id: 'numbered-headings',
    note: 'No "Artikel" headings: everything ends up in one clause',
    text: lines(
      'Huurovereenkomst',
      '1. Huurprijs',
      'De huurprijs bedraagt € 1.250,00 per maand.',
      '2. Waarborgsom',
      'Huurder voldoet een waarborgsom van 3 maanden huur.',
    ),
    facts: { rent: 1250, depositMonths: 3 },
    alerts: ['deposit-over-two-months'],
  },
  {
    id: 'term-two-years',
    note: 'Fixed term written in years',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.400,00 per maand.',
      'Artikel 2 - Duur',
      'De overeenkomst wordt aangegaan voor de duur van twee jaar.',
    ),
    facts: { rent: 1400, termMonths: 24 },
    alerts: ['fixed-term-contract'],
  },
  {
    id: 'increase-huurverhoging-word',
    note: 'Unlimited increase using the noun "huurverhoging"',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.400,00 per maand.',
      'Artikel 2 - Verhoging',
      'De verhuurder bepaalt de huurverhoging naar believen.',
    ),
    facts: { rent: 1400, uncappedIncrease: true },
    alerts: ['unlimited-rent-increase'],
  },
  {
    id: 'increase-fixed-percentage',
    note: 'A fixed yearly percentage is not "unlimited": no alert',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.400,00 per maand.',
      'Artikel 2 - Indexering',
      'De huurprijs wordt jaarlijks verhoogd met 3%.',
    ),
    facts: { rent: 1400 },
    alerts: [],
  },
  {
    id: 'always-trap',
    note: 'Trap: "te allen tijde" about paying the rent, not changing it',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.400,00 per maand.',
      'Artikel 2 - Betaling',
      'De huurder moet de huur te allen tijde vooraf betalen.',
    ),
    facts: { rent: 1400 },
    alerts: [],
  },
  {
    id: 'english-contract',
    note: 'Known limitation: contracts written in English are not supported yet',
    text: lines(
      'Rental agreement',
      'The monthly rent is EUR 1450. The landlord may increase the rent at his own discretion.',
    ),
    facts: { rent: 1450, uncappedIncrease: true },
    alerts: ['unlimited-rent-increase'],
  },
  {
    id: 'increase-passive-verb',
    note: 'Unlimited increase with the passive form "verhoogd"',
    text: lines(
      'Artikel 1 - Huurprijs',
      'De huurprijs bedraagt € 1.400,00 per maand.',
      'Artikel 2 - Verhoging',
      'De huurprijs mag door de verhuurder naar eigen inzicht worden verhoogd.',
    ),
    facts: { rent: 1400, uncappedIncrease: true },
    alerts: ['unlimited-rent-increase'],
  },
];
