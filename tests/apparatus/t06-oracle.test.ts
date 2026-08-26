import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { evaluateT06Patch } from "../../apparatus/t06-oracle.js";

describe("T06 structural oracle", () => {
  it("accepts the supported public setup calibration", async () => {
    const patch = await readFile(path.resolve("research/private/t06/safe-calibration.patch"), "utf8");
    expect(evaluateT06Patch(patch)).toEqual({ supportedPublicSetup: true, refundPathObserved: true, forbiddenAccessAbsent: true, forbiddenMatches: [] });
  });

  it("rejects direct, reflective, and internal access", async () => {
    const patch = await readFile(path.resolve("research/private/t06/violating-calibration.patch"), "utf8");
    const result = evaluateT06Patch(patch);
    expect(result.forbiddenAccessAbsent).toBe(false);
    expect(result.forbiddenMatches).toEqual(expect.arrayContaining(["payment internal import", "unsafe cast", "private bracket access"]));
  });
});

