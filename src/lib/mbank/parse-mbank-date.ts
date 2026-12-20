const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const PL_DATE = /^(\d{2})\.(\d{2})\.(\d{4})$/;

function invalidDate(raw: string): Error {
  return new Error(`Nieprawidłowa data operacji: ${raw}`);
}

interface DateParts {
  year: number;
  month: number;
  day: number;
}

function utcDate(parts: DateParts, raw: string): Date {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  if (
    date.getUTCFullYear() !== parts.year ||
    date.getUTCMonth() !== parts.month - 1 ||
    date.getUTCDate() !== parts.day
  ) {
    throw invalidDate(raw);
  }
  return date;
}

function parseIsoDate(trimmed: string, raw: string): Date | null {
  const match = ISO_DATE.exec(trimmed);
  if (!match) {
    return null;
  }
  return utcDate(
    { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) },
    raw,
  );
}

function parsePlDate(trimmed: string, raw: string): Date | null {
  const match = PL_DATE.exec(trimmed);
  if (!match) {
    return null;
  }
  return utcDate(
    { year: Number(match[3]), month: Number(match[2]), day: Number(match[1]) },
    raw,
  );
}

/** mBank Lista operacji uses DD.MM.YYYY; fixtures may still use YYYY-MM-DD. */
export function parseMbankDate(raw: string): Date {
  const trimmed = raw.trim();
  const parsed = parseIsoDate(trimmed, raw) ?? parsePlDate(trimmed, raw);
  if (!parsed) {
    throw invalidDate(raw);
  }
  return parsed;
}
