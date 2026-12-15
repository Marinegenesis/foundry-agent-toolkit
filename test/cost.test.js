import test from "node:test";
import assert from "node:assert/strict";
import { estimateTokenCost } from "../dist/cost.js";

const rates = { inputPerMillion: 0.95, outputPerMillion: 4 };

test("estimates mixed input/output cost", () => {
  const cost = estimateTokenCost({ inputTokens: 100_000, outputTokens: 20_000 }, rates);
  assert.ok(Math.abs(cost - 0.175) < 1e-12);
});

test("accepts zero usage", () => {
  assert.equal(estimateTokenCost({ inputTokens: 0, outputTokens: 0 }, rates), 0);
});

test("rejects negative or non-finite usage", () => {
  assert.throws(() => estimateTokenCost({ inputTokens: -1, outputTokens: 0 }, rates), RangeError);
  assert.throws(() => estimateTokenCost({ inputTokens: NaN, outputTokens: 0 }, rates), RangeError);
});
