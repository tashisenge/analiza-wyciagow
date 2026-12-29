/**
 * Kategorie mBank, które nie są wydatkami konsumpcyjnymi.
 * mBank oznacza je jako nieistotne / oszczędności, żeby nie dublować zakupów
 * kartą ani nie liczyć przelewów na własne cele jako wydatków.
 */
export const NON_EXPENSE_MBANK_CATEGORY_NAMES = [
  "Regularne oszczędzanie",
  "Lokaty",
  "Spłata karty",
] as const;

const NON_EXPENSE_MBANK_CATEGORIES = new Set(
  NON_EXPENSE_MBANK_CATEGORY_NAMES.map((name) => name.toLowerCase()),
);

export function isNonExpenseMbankCategory(raw: string | null | undefined): boolean {
  if (!raw) {
    return false;
  }
  return NON_EXPENSE_MBANK_CATEGORIES.has(raw.trim().toLowerCase());
}
