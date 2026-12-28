import { createHash } from "crypto";

export interface DedupeInput {
  bookedAt: Date;
  amount: string;
  description: string;
  accountId: string;
}

export interface ExistingDedupeRow {
  dedupeHash: string;
  bookedAt: Date;
  amount: string | { toFixed(digits: number): string };
  description: string;
  accountId: string;
}

const PENDING_MBANK_MARKER = /\s*transakcja nierozliczona\s*/gi;

export function normalizeDescriptionForDedupe(description: string): string {
  return description.replace(PENDING_MBANK_MARKER, " ").trim();
}

function amountForDedupe(amount: ExistingDedupeRow["amount"]): string {
  return typeof amount === "string" ? amount : amount.toFixed(2);
}

export function buildTransactionDedupeHash(input: DedupeInput): string {
  const day = input.bookedAt.toISOString().slice(0, 10);
  const payload = [
    day,
    input.amount,
    normalizeDescriptionForDedupe(input.description),
    input.accountId,
  ].join("|");
  return createHash("sha256").update(payload).digest("hex");
}

export function collectExistingDedupeHashes(rows: ExistingDedupeRow[]): Set<string> {
  const hashes = new Set<string>();
  for (const row of rows) {
    hashes.add(row.dedupeHash);
    hashes.add(
      buildTransactionDedupeHash({
        bookedAt: row.bookedAt,
        amount: amountForDedupe(row.amount),
        description: row.description,
        accountId: row.accountId,
      }),
    );
  }
  return hashes;
}
