import { readFileSync } from "fs";
import { join } from "path";

import { describe, expect, it } from "vitest";

import { buildImportPairedTransferKeys } from "@/lib/import/build-import-transfer-pairs";
import { processCsvImport } from "@/lib/import/process-csv-import";
import { TRANSFER_BETWEEN_ACCOUNTS_CATEGORY } from "@/lib/transactions/transfer-category";

const FIXTURE = join(process.cwd(), "tests/fixtures/mbank-sample.csv");

describe("processCsvImport", () => {
  it("parses and prepares new transactions", () => {
    const csv = readFileSync(FIXTURE, "utf-8");
    const result = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([["Żywność", "cat-food"]]),
    });
    expect(result.toInsert).toHaveLength(4);
    expect(result.skippedCount).toBe(0);
  });

  it("skips duplicate rows within one CSV", () => {
    const csv = readFileSync(FIXTURE, "utf-8");
    const lines = csv.split("\n");
    const firstTxLine = lines.find((line) => line.startsWith("2026-05-20;")) ?? "";
    const duplicateRow = `${csv.trim()}\n${firstTxLine}`;
    const result = processCsvImport({
      csvContent: duplicateRow,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([["Żywność", "cat-food"]]),
    });
    expect(result.toInsert).toHaveLength(4);
    expect(result.skippedCount).toBe(1);
  });

  it("skips duplicate hashes", () => {
    const csv = readFileSync(FIXTURE, "utf-8");
    const first = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([["Żywność", "cat-food"]]),
    });
    const hashes = new Set(first.toInsert.map((row) => row.dedupeHash));
    const second = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: hashes,
      rules: [],
      memories: [],
      categoriesByName: new Map([["Żywność", "cat-food"]]),
    });
    expect(second.toInsert).toHaveLength(0);
    expect(second.skippedCount).toBe(4);
  });

  it("assigns transfer category only for rows paired with other account", () => {
    const csv = readFileSync(FIXTURE, "utf-8");
    const bookedAt = new Date("2026-05-21");
    const rows = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([[TRANSFER_BETWEEN_ACCOUNTS_CATEGORY, "cat-transfer"]]),
    }).rows;
    const pairedKeys = buildImportPairedTransferKeys("acc_dom", rows, [
      {
        dedupeHash: "firma-out",
        accountId: "acc_firma",
        amount: "-1900.00",
        currency: "PLN",
        bookedAt,
      },
    ]);
    const result = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([[TRANSFER_BETWEEN_ACCOUNTS_CATEGORY, "cat-transfer"]]),
      pairedImportKeys: pairedKeys,
    });
    const transferRow = result.toInsert.find((row) => row.amount === "1900.00");
    expect(transferRow?.categoryId).toBe("cat-transfer");
    const shopRow = result.toInsert.find((row) => row.counterparty === "LIDL");
    expect(shopRow?.categoryId).not.toBe("cat-transfer");
  });

  it("maps mBank savings transfers to the transfer category", () => {
    const csv = `#Data operacji;#Opis operacji;#Rachunek;#Kategoria;#Kwota;
2026-01-28;"PRZELEW NA TWOJE CELE  ";"Główne mBank 0611 ..";"Regularne oszczędzanie";-1,00 PLN;;
2026-06-25;"PRZELEW NA CELE PRZELEW WŁASNY 22222222222222222222222222 ";"Konto";"Lokaty";-440,00 PLN;;
2026-06-01;"LIDL  ZAKUP PRZY UŻYCIU KARTY W KRAJU";"Konto";"Żywność i chemia domowa";-12,00 PLN;;`;
    const result = processCsvImport({
      csvContent: csv,
      accountId: "acc_dom",
      existingHashes: new Set(),
      rules: [],
      memories: [],
      categoriesByName: new Map([
        [TRANSFER_BETWEEN_ACCOUNTS_CATEGORY, "cat-transfer"],
        ["Żywność", "cat-food"],
        ["Inne", "cat-other"],
      ]),
    });
    expect(result.toInsert).toHaveLength(3);
    expect(
      result.toInsert
        .filter((row) => row.mbankCategory !== "Żywność i chemia domowa")
        .every((row) => row.categoryId === "cat-transfer"),
    ).toBe(true);
    expect(result.toInsert.find((row) => row.counterparty === "LIDL")?.categoryId).toBe(
      "cat-food",
    );
  });
});
