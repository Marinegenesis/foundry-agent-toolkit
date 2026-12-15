import test from "node:test";
import assert from "node:assert/strict";
import { getDueSchedules, isDailyCapReached, shouldSendDailyBriefing } from "../dist/scheduling.js";

test("returns only enabled, overdue schedules, oldest first", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  const schedules = [
    { id: "later", isEnabled: true, nextRunAt: new Date("2026-12-15T11:00:00Z") },
    { id: "future", isEnabled: true, nextRunAt: new Date("2026-12-15T13:00:00Z") },
    { id: "off", isEnabled: false, nextRunAt: new Date("2026-12-15T10:00:00Z") },
    { id: "older", isEnabled: true, nextRunAt: new Date("2026-12-15T10:00:00Z") },
    { id: "none", isEnabled: true, nextRunAt: null },
  ];
  assert.deepEqual(getDueSchedules(schedules, now).map((s) => s.id), ["older", "later"]);
});

test("daily cap uses the UTC day", () => {
  const now = new Date("2026-12-15T00:30:00Z");
  const dates = [new Date("2026-12-15T00:01:00Z"), new Date("2026-12-14T23:59:00Z")];
  assert.equal(isDailyCapReached(dates, 1, now), true);
  assert.equal(isDailyCapReached(dates, 2, now), false);
});

test("briefing sends once at the configured UTC minute", () => {
  const base = { enabled: true, recipient: "owner@example.com", timeUtc: "00:00" };
  assert.equal(shouldSendDailyBriefing({ ...base, now: new Date("2026-12-15T00:00:20Z") }), true);
  assert.equal(shouldSendDailyBriefing({ ...base, lastSentAt: new Date("2026-12-15T00:00:10Z"), now: new Date("2026-12-15T00:00:20Z") }), false);
  assert.equal(shouldSendDailyBriefing({ ...base, now: new Date("2026-12-15T08:00:00Z") }), false);
});
