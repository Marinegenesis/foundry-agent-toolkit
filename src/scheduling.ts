export interface Schedulable {
  id: number | string;
  isEnabled: boolean;
  nextRunAt: Date | null;
}

/** Return enabled schedules whose due date has passed, oldest first. */
export function getDueSchedules<T extends Schedulable>(schedules: readonly T[], now = new Date()): T[] {
  if (Number.isNaN(now.getTime())) throw new RangeError("now must be a valid Date");
  return schedules
    .filter((s) => s.isEnabled && s.nextRunAt !== null && s.nextRunAt.getTime() <= now.getTime())
    .sort((a, b) => (a.nextRunAt?.getTime() ?? 0) - (b.nextRunAt?.getTime() ?? 0));
}

export function utcDayStart(date = new Date()): Date {
  if (Number.isNaN(date.getTime())) throw new RangeError("date must be a valid Date");
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Count runs created in the current UTC day and compare with a daily cap. */
export function isDailyCapReached(runDates: readonly Date[], cap: number, now = new Date()): boolean {
  if (!Number.isInteger(cap) || cap < 1) throw new RangeError("cap must be a positive integer");
  const start = utcDayStart(now).getTime();
  const nextDay = start + 86_400_000;
  const count = runDates.filter((d) => d.getTime() >= start && d.getTime() < nextDay).length;
  return count >= cap;
}

export interface BriefingWindowInput {
  enabled: boolean;
  recipient: string | null;
  /** UTC wall-clock time in HH:mm, 24-hour format. */
  timeUtc: string;
  /** Date of the last successful or attempted send; prevents same-day duplicates. */
  lastSentAt?: Date | null;
  now?: Date;
}

/** Decide whether a once-daily UTC briefing should be attempted in this scheduler tick. */
export function shouldSendDailyBriefing(input: BriefingWindowInput): boolean {
  const now = input.now ?? new Date();
  if (!input.enabled || !input.recipient?.trim()) return false;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.timeUtc)) {
    throw new RangeError("timeUtc must use HH:mm format");
  }
  const hhmm = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`;
  if (hhmm !== input.timeUtc) return false;
  if (!input.lastSentAt) return true;
  return utcDayStart(input.lastSentAt).getTime() !== utcDayStart(now).getTime();
}
