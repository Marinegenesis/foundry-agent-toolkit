export const TASK_STATUSES = ["queued", "in_progress", "done", "failed", "cancelled"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

const ALLOWED: Readonly<Record<TaskStatus, readonly TaskStatus[]>> = {
  queued: ["in_progress", "cancelled"],
  in_progress: ["done", "failed", "cancelled"],
  done: [],
  failed: ["queued", "cancelled"],
  cancelled: [],
};

export function canTransitionTask(from: TaskStatus, to: TaskStatus): boolean {
  return ALLOWED[from].includes(to);
}

export function assertTaskTransition(from: TaskStatus, to: TaskStatus): void {
  if (!canTransitionTask(from, to)) {
    throw new Error(`Invalid task transition: ${from} -> ${to}`);
  }
}

export interface InterruptedTask {
  status: TaskStatus;
  resultSummary: string | null;
}

/** Produce a truthful terminal state for work stranded by a process restart. */
export function markInterrupted(task: { status: TaskStatus }): InterruptedTask {
  if (task.status !== "in_progress") {
    throw new Error("Only in_progress tasks can be marked interrupted");
  }
  return {
    status: "failed",
    resultSummary: "Interrupted by a server restart — safe to re-run.",
  };
}
