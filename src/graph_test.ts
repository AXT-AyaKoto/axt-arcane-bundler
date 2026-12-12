import assert from "node:assert/strict";
import { test } from "node:test";
import { localDepsFromSource } from "./graph.ts";

test("localDepsFromSource resolves ./ imports in v2.4.0 layout", () => {
  const source = `import { ExtendedMath } from "./ExtendedMath.ts";`;
  assert.deepEqual(localDepsFromSource(source, "/src/ModOps.ts"), [
    "/src/ExtendedMath.ts",
  ]);
});

test("localDepsFromSource resolves ../ and import type in v2.5.0 layout", () => {
  const source = [
    `import { ExtendedMath } from "../ExtendedMath/mod.ts";`,
    `import type { CompareFn } from "../CompareFn/mod.ts";`,
  ].join("\n");
  assert.deepEqual(localDepsFromSource(source, "/src/ModOps/mod.ts"), [
    "/src/ExtendedMath/mod.ts",
    "/src/CompareFn/mod.ts",
  ]);
});
