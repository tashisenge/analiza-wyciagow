import { describe, expect, it } from "vitest";

import {
  buildTransactionDedupeHash,
  collectExistingDedupeHashes,
} from "@/lib/transaction-hash";

describe("buildTransactionDedupeHash", () => {
  it("returns stable hash for same inputs", () => {
    const input = {
      bookedAt: new Date("2025-03-01"),
      amount: "-49.99",
      description: "Zakup BLIK",
      accountId: "acc_1",
    };
    expect(buildTransactionDedupeHash(input)).toBe(buildTransactionDedupeHash(input));
  });

  it("differs when amount changes", () => {
    const base = {
      bookedAt: new Date("2025-03-01"),
      amount: "-49.99",
      description: "Zakup BLIK",
      accountId: "acc_1",
    };
    expect(buildTransactionDedupeHash(base)).not.toBe(
      buildTransactionDedupeHash({ ...base, amount: "-50.00" }),
    );
  });

  it("treats pending and settled mBank descriptions as the same transaction", () => {
    const base = {
      bookedAt: new Date("2026-10-10"),
      amount: "-8.40",
      accountId: "acc_1",
    };
    expect(
      buildTransactionDedupeHash({
        ...base,
        description:
          "Example Kawiarnia Kraków  ZAKUP PRZY UŻYCIU KARTY W KRAJU                                transakcja nierozliczona",
      }),
    ).toBe(
      buildTransactionDedupeHash({
        ...base,
        description:
          "Example Kawiarnia Kraków  ZAKUP PRZY UŻYCIU KARTY W KRAJU                                                     ",
      }),
    );
  });

  it("matches a settled import against a pending row stored with the legacy hash", () => {
    const bookedAt = new Date("2026-10-10");
    const pendingDescription =
      "Example Kawiarnia Kraków  ZAKUP PRZY UŻYCIU KARTY W KRAJU                                transakcja nierozliczona";
    const hashes = collectExistingDedupeHashes([
      {
        dedupeHash: "legacy-pending-hash",
        bookedAt,
        amount: "-8.40",
        description: pendingDescription,
        accountId: "acc_1",
      },
    ]);
    expect(hashes.has("legacy-pending-hash")).toBe(true);
    expect(
      hashes.has(
        buildTransactionDedupeHash({
          bookedAt,
          amount: "-8.40",
          description:
            "Example Kawiarnia Kraków  ZAKUP PRZY UŻYCIU KARTY W KRAJU                                                     ",
          accountId: "acc_1",
        }),
      ),
    ).toBe(true);
  });
});
