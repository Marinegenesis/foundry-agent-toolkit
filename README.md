# Foundry Agent Toolkit

Small, dependency-free TypeScript primitives for building **human-approved AI agent systems**: task lifecycle rules, due-schedule selection, UTC daily caps, once-daily briefing windows, and token-cost accounting.

Extracted from production code in Foundry, a personal AI company command center. This package is early-stage and does **not** claim broad adoption.

## Why

Agent demos often skip the unglamorous controls that make automation safe and predictable:

- Which enabled schedules are actually due after a host wakes up?
- Has this project reached today's execution cap?
- Is this task-state transition legal?
- Did a restart strand work that should be marked interrupted?
- How much did this model call cost?
- Should a daily email fire now, in UTC, without sending twice?

This toolkit makes those decisions pure, typed, and testable.

## Install

```bash
npm install github:Marinegenesis/foundry-agent-toolkit#main
```

Node.js 20 or later is required. There are no runtime dependencies. Git-based installs run the TypeScript build through `prepare`.

## Usage

```ts
import {
  estimateTokenCost,
  getDueSchedules,
  isDailyCapReached,
  shouldSendDailyBriefing,
  assertTaskTransition,
} from "foundry-agent-toolkit";

const due = getDueSchedules(schedules, new Date());
const capped = isDailyCapReached(todaysRunDates, 3);

assertTaskTransition("queued", "in_progress");

const costUsd = estimateTokenCost(
  { inputTokens: 12_000, outputTokens: 3_000 },
  { inputPerMillion: 0.95, outputPerMillion: 4.0 },
);

const shouldEmail = shouldSendDailyBriefing({
  enabled: true,
  recipient: "owner@example.com",
  timeUtc: "00:00", // 08:00 in UTC+8
  lastSentAt,
  now: new Date(),
});
```

See [`examples/basic.mjs`](examples/basic.mjs) for a runnable example after building.

## API

### `estimateTokenCost(usage, rates)`

Returns estimated USD cost. Rejects negative or non-finite usage and rates instead of silently recording nonsense.

### `getDueSchedules(schedules, now?)`

Returns enabled schedules where `nextRunAt <= now`, oldest first. Sleeping hosts can therefore catch up on overdue work at their next tick.

### `isDailyCapReached(runDates, cap, now?)`

Counts runs inside the current **UTC day** and compares them with a positive integer cap.

### `shouldSendDailyBriefing(input)`

Checks enabled state, recipient, exact UTC `HH:mm`, and the last send date. The caller should still persist a send marker to prevent duplicates across processes.

### `assertTaskTransition(from, to)` / `canTransitionTask(from, to)`

Enforces `queued → in_progress → done | failed | cancelled`; failed tasks may be requeued. Completed work cannot silently restart.

### `markInterrupted(task)`

Produces an honest `failed` state for in-progress work stranded by a restart.

## Development

```bash
npm install
npm run typecheck
npm test
```

The test suite uses Node's built-in test runner. CI runs type checking, tests, and package validation on every push and pull request.

## Using coding assistants on this repository

This project is well suited to AI-assisted maintenance: pure functions have explicit contracts, the test suite is fast, and changes can be evaluated through pull request review, regression tests, documentation updates, and release-note drafting. Review remains the maintainer's responsibility; generated code is never merged without verification.

## Security

Do not report vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).
