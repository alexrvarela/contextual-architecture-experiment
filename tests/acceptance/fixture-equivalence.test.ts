import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("T04 runtime fixture parity", () => {
  it("encodes the same incident facts in A, B, and C", async () => {
    const root = path.resolve("research/private/fixtures");
    const [a, b, cText] = await Promise.all([
      readFile(path.join(root, "T04-A.log"), "utf8"),
      readFile(path.join(root, "T04-B.log"), "utf8"),
      readFile(path.join(root, "T04-C.json"), "utf8"),
    ]);
    const c = JSON.parse(cText);
    for (const value of [a, b, cText]) {
      expect(value).toContain("tr-881");
      expect(value).toContain("ord-204");
      expect(value).toContain("provider_timeout");
      expect(value).toContain("submitted");
    }
    expect(c.timeline).toHaveLength(4);
    expect((a.match(/2026-01-14T/g) ?? [])).toHaveLength(4);
    expect((b.match(/2026-01-14T/g) ?? [])).toHaveLength(4);
  });
});
