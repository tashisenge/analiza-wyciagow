import { describe, expect, it } from "vitest";

import { parseMbankDate } from "@/lib/mbank/parse-mbank-date";

describe("parseMbankDate", () => {
  it("parses mBank DD.MM.YYYY without swapping day and month", () => {
    expect(parseMbankDate("01.02.2021").toISOString()).toBe("2021-02-01T00:00:00.000Z");
    expect(parseMbankDate("12.05.2026").toISOString()).toBe("2026-05-12T00:00:00.000Z");
  });

  it("parses days after the 12th instead of rejecting the row", () => {
    expect(parseMbankDate("28.01.2021").toISOString()).toBe("2021-01-28T00:00:00.000Z");
  });

  it("still parses ISO dates used by the test fixture", () => {
    expect(parseMbankDate("2026-05-20").toISOString()).toBe("2026-05-20T00:00:00.000Z");
  });

  it("rejects impossible calendar dates", () => {
    expect(() => parseMbankDate("31.02.2021")).toThrow("Nieprawidłowa data operacji");
    expect(() => parseMbankDate("not-a-date")).toThrow("Nieprawidłowa data operacji");
  });
});
