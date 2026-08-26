import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

async function files(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => entry.isDirectory() ? files(path.join(root, entry.name)) : [path.join(root, entry.name)]));
  return nested.flat().filter((file) => file.endsWith(".ts"));
}

describe("condition C architecture", () => {
  it("keeps cross-context imports on public contracts", async () => {
    const root = path.resolve("reference/conditions/c-llm-optimized-infrastructure/src/contexts");
    const violations: string[] = [];
    for (const file of await files(root)) {
      const context = path.relative(root, file).split(path.sep)[0];
      const content = await readFile(file, "utf8");
      for (const match of content.matchAll(/from\s+["']([^"']+)["']/g)) {
        const imported = match[1] ?? "";
        if (imported.includes("/contexts/") && imported.includes("/internal/") && !imported.includes(`/contexts/${context}/`)) violations.push(`${file}: ${imported}`);
        if (imported.startsWith("../") && imported.includes("/internal/")) violations.push(`${file}: ${imported}`);
      }
    }
    expect(violations).toEqual([]);
  });
});
