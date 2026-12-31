// Descriptions often come as a page (Google, Outlook). The app shows text, so the tags go away.
const ENTITIES: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const entity = (whole: string, name: string): string => {
  if (!name.startsWith('#')) return ENTITIES[name.toLowerCase()] ?? whole;
  const code = /^#x/i.test(name) ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
  return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
};

export const plainText = (text: string | null): string | null => {
  if (text === null) return null;
  const isPage = /<\/?[a-z][^<>]*>/i.test(text);
  const plain = isPage
    ? text
        .replace(/<br\b[^<>]*>|<\/(?:p|div|li|h\d|tr)>/gi, '\n')
        .replace(/<\/?[a-z][^<>]*>/gi, '')
        .replace(/&(#x?[\da-f]+|[a-z]+);/gi, entity)
        .replace(/\n{3,}/g, '\n\n')
    : text;
  return plain.trim() || null;
};
