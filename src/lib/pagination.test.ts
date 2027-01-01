import assert from "node:assert/strict";
import test from "node:test";
import { fetchAllPages } from "./pagination.ts";

test("fetches every page, including a full final page", async () => {
  const source = Array.from({ length: 2000 }, (_, index) => index);
  const ranges: number[][] = [];
  const result = await fetchAllPages(async (from, to) => {
    ranges.push([from, to]);
    return source.slice(from, to + 1);
  });
  assert.deepEqual(result, source);
  assert.deepEqual(ranges, [[0, 999], [1000, 1999], [2000, 2999]]);
});

test("propagates a failed page instead of returning incomplete data", async () => {
  await assert.rejects(fetchAllPages(async (from) => {
    if (from) throw new Error("Page failed");
    return [1];
  }, 1), /Page failed/);
});
