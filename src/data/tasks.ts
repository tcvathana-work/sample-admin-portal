import type { Task } from "./types";
import { addDays, isoDate } from "../lib/format";

export function sampleTasks(today = new Date()): Task[] {
  const d = (n: number) => isoDate(addDays(today, n));
  let n = 0;
  const task = (title: string, status: Task["status"], priority: Task["priority"], teamId: string | null, assigneeId: string | null, start: number, due: number, labels: string[] = []): Task => ({
    id: `k${++n}`,
    title,
    status,
    priority,
    teamId,
    assigneeId,
    start: d(start),
    due: d(due),
    labels,
  });

  return [
    task("Review who has admin access", "doing", "high", "t-eng", "u2", -6, -1, ["access", "security"]),
    task("Turn on two-factor for Support", "todo", "urgent", "t-support", "u7", -2, 3, ["security"]),
    task("Clean up invites older than a week", "todo", "normal", null, "u1", 0, 4, ["access"]),
    task("Rotate billing API keys", "review", "high", "t-finance", "u11", -9, -2, ["billing", "security"]),
    task("Onboard January hires", "todo", "normal", "t-design", "u3", 5, 19, ["onboarding"]),
    task("Write the offboarding checklist", "doing", "normal", "t-support", "u14", -3, 8, ["onboarding"]),
    task("Collect SOC 2 evidence", "doing", "high", "t-finance", "u10", -12, 16, ["compliance"]),
    task("Set up a sandbox workspace", "todo", "low", "t-eng", null, 10, 24, []),
    task("Shorten session length for admins", "review", "normal", "t-eng", "u4", -4, 2, ["security"]),
    task("Archive the old Sales team", "done", "low", "t-sales", "u9", -18, -8, []),
    task("Export last quarter’s audit log", "done", "normal", "t-finance", "u11", -20, -14, ["compliance"]),
    task("Single sign-on for Design", "todo", "high", "t-design", "u5", 14, 34, ["access"]),
  ];
}
