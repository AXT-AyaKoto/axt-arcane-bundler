import assert from "node:assert/strict";
import { test } from "node:test";
import { buildExportsByPath, parseModExports } from "./exports.ts";
import { resolveEntryPath } from "./version.ts";

test("resolveEntryPath resolves v2.4.0, v2.5.0, and fallback entrypoints", () => {
  assert.equal(resolveEntryPath({ exports: { ".": "./mod.ts" } }), "/mod.ts");
  assert.equal(
    resolveEntryPath({ exports: { ".": "./src/mod.ts" } }),
    "/src/mod.ts",
  );
  assert.equal(resolveEntryPath({}), "/mod.ts");
});

test("parseModExports and buildExportsByPath support v2.4.0 layout", () => {
  const modSource = `
export { BinaryHeap, BinaryHeapLite } from "./src/BinaryHeap.ts";
export { Combination } from "./src/Combination.ts";
`;
  const entries = parseModExports(modSource, "/mod.ts");
  assert.deepEqual(entries, [
    { name: "BinaryHeap", modulePath: "/src/BinaryHeap.ts" },
    { name: "BinaryHeapLite", modulePath: "/src/BinaryHeap.ts" },
    { name: "Combination", modulePath: "/src/Combination.ts" },
  ]);

  const byPath = buildExportsByPath(entries);
  assert.deepEqual(byPath.get("/src/BinaryHeap.ts"), [
    "BinaryHeap",
    "BinaryHeapLite",
  ]);
  assert.deepEqual(byPath.get("/src/Combination.ts"), ["Combination"]);
});

test("parseModExports and buildExportsByPath support v2.5.0 layout", () => {
  const modSource = `
export { BinaryHeap, BinaryHeapLite } from "./BinaryHeap/mod.ts";
export { Combination } from "./Combination/mod.ts";
`;
  const entries = parseModExports(modSource, "/src/mod.ts");
  assert.deepEqual(entries, [
    { name: "BinaryHeap", modulePath: "/src/BinaryHeap/mod.ts" },
    { name: "BinaryHeapLite", modulePath: "/src/BinaryHeap/mod.ts" },
    { name: "Combination", modulePath: "/src/Combination/mod.ts" },
  ]);

  const byPath = buildExportsByPath(entries, "/src/mod.ts");
  assert.deepEqual(byPath.get("/src/BinaryHeap/mod.ts"), [
    "BinaryHeap",
    "BinaryHeapLite",
  ]);
  assert.deepEqual(byPath.get("/src/Combination/mod.ts"), ["Combination"]);
});
