import { splitIntoClauses } from '../ingest/text';
import { extractFacts, parseEuro, toNumber } from './facts';
import { evaluateRules } from './rules';

const inputs = (text: string) =>
  splitIntoClauses(text).map((c, i) => ({ position: i, content: c.content }));

const RISKY = [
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
].join('\n');

const CLEAN = [
  'Artikel 4 - Huurprijs',
  'De huurprijs bedraagt € 1.000,00 per maand. De huur wordt jaarlijks geïndexeerd.',
  'Artikel 6 - Waarborgsom',
  'Huurder voldoet een waarborgsom van € 2.000,00.',
].join('\n');

describe('parseEuro and toNumber', () => {
  it('parses Dutch and plain amounts', () => {
    expect(parseEuro('1.450,00')).toBe(1450);
    expect(parseEuro('4.350,00')).toBe(4350);
    expect(parseEuro('50,00')).toBe(50);
    expect(parseEuro('1450.00')).toBe(1450);
  });

  it('parses number words and digits', () => {
    expect(toNumber('drie')).toBe(3);
    expect(toNumber('Twaalf')).toBe(12);
    expect(toNumber('7')).toBe(7);
    expect(toNumber('onbekend')).toBeUndefined();
  });
});

describe('extractFacts', () => {
  it('finds the key facts in a risky contract', () => {
    const facts = extractFacts(inputs(RISKY));
    expect(facts.monthlyRent?.value).toBe(1450);
    expect(facts.deposit?.value).toEqual({ amount: 4350, monthsStated: 3 });
    expect(facts.termMonths?.value).toBe(12);
    expect(facts.earlyExitFeeMonths?.value).toBe(2);
    expect(facts.latePenaltyPerDay?.value).toBe(50);
    expect(facts.uncappedRentIncrease?.value).toBe(true);
  });
});

describe('evaluateRules', () => {
  it('flags the risky clauses, high severity first', () => {
    const findings = evaluateRules(extractFacts(inputs(RISKY)));
    expect(findings.map((f) => f.ruleId)).toEqual([
      'unlimited-rent-increase',
      'deposit-over-two-months',
      'fixed-term-contract',
      'early-exit-fee',
      'high-daily-late-fee',
    ]);
  });

  it('does not flag a deposit of exactly two months', () => {
    expect(evaluateRules(extractFacts(inputs(CLEAN)))).toHaveLength(0);
  });

  it('returns nothing when no facts were found', () => {
    expect(evaluateRules({})).toHaveLength(0);
  });
});
