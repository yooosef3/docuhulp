import { detectDocType, splitIntoClauses } from './text';

describe('splitIntoClauses', () => {
  it('splits on Artikel headings', () => {
    const text =
      'Artikel 1 - Partijen\nVerhuurder en huurder.\nArtikel 2 - Duur\nTwaalf maanden.';
    const result = splitIntoClauses(text);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      heading: 'Artikel 1 - Partijen',
      content: 'Verhuurder en huurder.',
    });
    expect(result[1].heading).toBe('Artikel 2 - Duur');
  });

  it('keeps text before the first heading', () => {
    const result = splitIntoClauses(
      'Huurovereenkomst\nArtikel 1 - Test\nTekst.',
    );
    expect(result[0].heading).toBeNull();
    expect(result[0].content).toBe('Huurovereenkomst');
  });

  it('splits very long clauses', () => {
    const long = 'Dit is een zin. '.repeat(200);
    const result = splitIntoClauses('Artikel 1 - Test\n' + long);
    expect(result.length).toBeGreaterThan(1);
    expect(result.every((c) => c.content.length <= 1200)).toBe(true);
  });
});

describe('detectDocType', () => {
  it('detects rental contracts', () => {
    expect(detectDocType('Huurovereenkomst woonruimte')).toBe(
      'rental_contract',
    );
  });
  it('falls back to unknown', () => {
    expect(detectDocType('hello')).toBe('unknown');
  });
});
