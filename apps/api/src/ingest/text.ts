export type Clause = { heading: string | null; content: string };

const HEADING = /^(artikel|art\.)\s*\d+[a-z]?\b/i;
const MAX_LEN = 1200;

function splitLong(text: string): string[] {
  if (text.length <= MAX_LEN) return [text];
  const sentences = text.split(/(?<=[.!?])\s+/);
  const parts: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (current && (current + ' ' + sentence).length > MAX_LEN) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? current + ' ' + sentence : sentence;
    }
  }
  if (current) parts.push(current);
  return parts;
}

export function splitIntoClauses(raw: string): Clause[] {
  const lines = raw
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim());
  const clauses: Clause[] = [];
  let heading: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    const content = buffer.join(' ').replace(/\s+/g, ' ').trim();
    if (content) {
      for (const part of splitLong(content))
        clauses.push({ heading, content: part });
    }
    buffer = [];
  };

  for (const line of lines) {
    if (!line) continue;
    if (line.length <= 100 && HEADING.test(line)) {
      flush();
      heading = line;
    } else {
      buffer.push(line);
    }
  }
  flush();
  return clauses;
}

export function detectDocType(text: string): string {
  const t = text.toLowerCase();
  if (
    t.includes('huurovereenkomst') ||
    (t.includes('huurder') && t.includes('verhuurder'))
  ) {
    return 'rental_contract';
  }
  if (t.includes('belastingdienst')) return 'tax_letter';
  return 'unknown';
}
