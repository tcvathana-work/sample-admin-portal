export type CatColor = "gray" | "blue" | "violet" | "pink" | "red" | "amber" | "green" | "teal";

export type Role = "owner" | "admin" | "member" | "viewer";
export type UserStatus = "active" | "invited" | "suspended";
export type Severity = "info" | "warning" | "critical";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  teamId: string | null;
  lastActiveAt: string | null;
  joinedAt: string;
  invitedAt: string | null;
  twoFactor: boolean;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  color: CatColor;
}

export interface AuditEvent {
  id: string;
  at: string;
  actorId: string;
  /** Lower-case verb phrase that follows the actor's name, e.g. "suspended Sam Whitfield". */
  action: string;
  targetId: string | null;
  severity: Severity;
}

export interface Settings {
  workspaceName: string;
  workspaceSlug: string;
  require2fa: "off" | "admins" | "everyone";
  sessionLength: "8h" | "24h" | "7d" | "30d";
}

export interface State {
  users: User[];
  teams: Team[];
  events: AuditEvent[];
  settings: Settings;
  signedIn: boolean;
}

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export const STATUS_LABEL: Record<UserStatus, string> = {
  active: "Active",
  invited: "Invited",
  suspended: "Suspended",
};

export const STATUS_COLOR: Record<UserStatus, CatColor> = {
  active: "green",
  invited: "blue",
  suspended: "gray",
};

/** Fixed order for new categories, so neighbouring teams never share a colour. */
export const TEAM_COLORS: CatColor[] = ["blue", "violet", "teal", "amber", "pink", "green", "red", "gray"];

/* Sample work items, used by the board, timeline and form demos. */

export type TaskStatus = "todo" | "doing" | "review" | "done";
export type Priority = "urgent" | "high" | "normal" | "low";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  teamId: string | null;
  assigneeId: string | null;
  /** Local calendar dates, YYYY-MM-DD. */
  start: string;
  due: string;
  labels: string[];
}

export const TASK_STATUSES: { id: TaskStatus; label: string; color: CatColor }[] = [
  { id: "todo", label: "Not started", color: "gray" },
  { id: "doing", label: "In progress", color: "blue" },
  { id: "review", label: "In review", color: "violet" },
  { id: "done", label: "Done", color: "green" },
];

export const PRIORITY_LABEL: Record<Priority, string> = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low",
};

export const LABELS: { id: string; name: string; color: CatColor }[] = [
  { id: "security", name: "Security", color: "red" },
  { id: "access", name: "Access", color: "blue" },
  { id: "billing", name: "Billing", color: "amber" },
  { id: "onboarding", name: "Onboarding", color: "teal" },
  { id: "compliance", name: "Compliance", color: "violet" },
];
