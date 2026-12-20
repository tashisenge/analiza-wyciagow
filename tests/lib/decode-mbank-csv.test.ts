import { describe, expect, it } from "vitest";

import { decodeMbankCsvBytes } from "@/lib/mbank/decode-mbank-csv";

describe("decodeMbankCsvBytes", () => {
  it("keeps valid UTF-8 Polish text", () => {
    const bytes = new TextEncoder().encode("Żywność Łódź");
    expect(decodeMbankCsvBytes(bytes)).toBe("Żywność Łódź");
  });

  it("falls back to Windows-1250 when the bytes are not valid UTF-8", () => {
    const cp1250 = Uint8Array.from([
      0xaf, 0x79, 0x77, 0x6e, 0x6f, 0x9c, 0xe6, 0x20, 0xa3, 0xf3, 0x64, 0x9f,
    ]);
    expect(decodeMbankCsvBytes(cp1250)).toBe("Żywność Łódź");
  });
});
