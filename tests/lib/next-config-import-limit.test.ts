import { describe, expect, it } from "vitest";

import nextConfig from "../../next.config";

describe("nextConfig import upload limit", () => {
  it("allows mBank CSV server action uploads above the 1 MB default", () => {
    expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe("10mb");
  });
});
