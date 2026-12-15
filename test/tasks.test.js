import test from "node:test";
import assert from "node:assert/strict";
import { assertTaskTransition, canTransitionTask, markInterrupted } from "../dist/tasks.js";

test("enforces task lifecycle", () => {
  assert.equal(canTransitionTask("queued", "in_progress"), true);
  assert.equal(canTransitionTask("done", "in_progress"), false);
  assert.throws(() => assertTaskTransition("done", "queued"), /Invalid task transition/);
});

test("marks interrupted work honestly", () => {
  assert.deepEqual(markInterrupted({ status: "in_progress" }), {
    status: "failed",
    resultSummary: "Interrupted by a server restart — safe to re-run.",
  });
  assert.throws(() => markInterrupted({ status: "done" }));
});
