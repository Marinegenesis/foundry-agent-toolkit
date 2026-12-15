import {
  assertTaskTransition,
  estimateTokenCost,
  getDueSchedules,
  isDailyCapReached,
  shouldSendDailyBriefing,
} from "../dist/index.js";

const now = new Date();
const schedules = [
  { id: 1, isEnabled: true, nextRunAt: new Date(now.getTime() - 60_000) },
  { id: 2, isEnabled: false, nextRunAt: new Date(now.getTime() - 60_000) },
];

console.log("Due schedules:", getDueSchedules(schedules, now).map((s) => s.id));
console.log("Daily cap reached:", isDailyCapReached([now], 3, now));
assertTaskTransition("queued", "in_progress");
console.log("Run cost (USD):", estimateTokenCost(
  { inputTokens: 12_000, outputTokens: 3_000 },
  { inputPerMillion: 0.95, outputPerMillion: 4 },
));
console.log("Send briefing:", shouldSendDailyBriefing({
  enabled: true,
  recipient: "owner@example.com",
  timeUtc: "00:00",
  now: new Date("2026-12-15T00:00:15Z"),
}));
