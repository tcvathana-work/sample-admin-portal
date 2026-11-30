import type { AuditEvent, Role, Severity, State, Team, User, UserStatus } from "./types";

export const CURRENT_USER_ID = "u1";
export const DOMAIN = "fernhill.example";

const MIN = 60_000;
const H = 60 * MIN;
const D = 24 * H;

export function seed(now = Date.now()): State {
  const ago = (ms: number) => new Date(now - ms).toISOString();

  const teams: Team[] = [
    { id: "t-eng", name: "Engineering", description: "Builds and runs the product.", color: "blue" },
    { id: "t-design", name: "Design", description: "Product design, brand and research.", color: "violet" },
    { id: "t-support", name: "Support", description: "Helps customers every day.", color: "teal" },
    { id: "t-sales", name: "Sales", description: "New customers and renewals.", color: "amber" },
    { id: "t-finance", name: "Finance", description: "Billing, payroll and reporting.", color: "pink" },
  ];

  const user = (
    id: string,
    name: string,
    role: Role,
    status: UserStatus,
    teamId: string | null,
    lastActive: number | null,
    joined: number,
    twoFactor: boolean,
  ): User => ({
    id,
    name,
    email: `${name.split(" ")[0].normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()}@${DOMAIN}`,
    role,
    status,
    teamId,
    lastActiveAt: lastActive === null ? null : ago(lastActive),
    joinedAt: ago(joined),
    invitedAt: status === "invited" ? ago(joined) : null,
    twoFactor,
  });

  const users: User[] = [
    user("u1", "Dana Okafor", "owner", "active", "t-eng", 5 * MIN, 400 * D, true),
    user("u2", "Sam Whitfield", "admin", "active", "t-eng", 2 * H, 320 * D, false),
    user("u3", "Priya Raman", "admin", "active", "t-design", 26 * H, 290 * D, true),
    user("u4", "Mateo Alvarez", "member", "active", "t-eng", 3 * H, 210 * D, true),
    user("u5", "Hana Sato", "member", "active", "t-design", 4 * D, 180 * D, true),
    user("u6", "Leo Brandt", "member", "active", "t-support", 30 * MIN, 160 * D, false),
    user("u7", "Amara Nwosu", "admin", "active", "t-support", 6 * H, 150 * D, false),
    user("u8", "Jonas Lindqvist", "member", "suspended", "t-sales", 41 * D, 140 * D, false),
    user("u9", "Chloé Martin", "member", "active", "t-sales", 2 * D, 120 * D, true),
    user("u10", "Ravi Menon", "viewer", "active", "t-finance", 9 * D, 100 * D, true),
    user("u11", "Inês Duarte", "member", "active", "t-finance", 20 * H, 90 * D, true),
    user("u12", "Tomás Herrera", "member", "active", "t-eng", 12 * D, 70 * D, false),
    user("u13", "Yuki Tanaka", "member", "invited", "t-design", null, 12 * D, false),
    user("u14", "Grace Liu", "member", "active", "t-support", 50 * H, 45 * D, true),
    user("u15", "Omar Haddad", "viewer", "invited", "t-sales", null, 9 * D, false),
    user("u16", "Nina Petrova", "member", "active", null, 5 * D, 30 * D, true),
    user("u17", "Felix Wagner", "member", "invited", "t-eng", null, 2 * D, false),
    user("u18", "Zara Ahmed", "member", "active", "t-eng", 1 * H, 14 * D, true),
  ];

  let n = 0;
  const ev = (at: number, actorId: string, action: string, targetId: string | null = null, severity: Severity = "info"): AuditEvent => ({
    id: `e${++n}`,
    at: ago(at),
    actorId,
    action,
    targetId,
    severity,
  });

  const events: AuditEvent[] = [
    ev(5 * MIN, "u1", "signed in"),
    ev(2 * H, "u2", "changed Leo Brandt’s role to member", "u6"),
    ev(3 * H, "u7", "exported the member list", null, "warning"),
    ev(20 * H, "u3", "moved Hana Sato to Design", "u5"),
    ev(26 * H, "u2", "turned off two-factor for their own account", "u2", "critical"),
    ev(2 * D, "u1", "invited Felix Wagner as a member", "u17"),
    ev(2 * D + 3 * H, "u7", "reset Grace Liu’s password", "u14", "warning"),
    ev(4 * D, "u3", "created the Design team"),
    ev(6 * D, "u1", "changed the session length to 24 hours", null, "warning"),
    ev(9 * D, "u2", "invited Omar Haddad as a viewer", "u15"),
    ev(12 * D, "u3", "invited Yuki Tanaka as a member", "u13"),
    ev(14 * D, "u1", "invited Zara Ahmed as a member", "u18"),
    ev(15 * D, "u1", "suspended Jonas Lindqvist", "u8", "warning"),
    ev(15 * D + 2 * H, "u8", "had 6 failed sign-in attempts", "u8", "critical"),
    ev(20 * D, "u7", "changed Amara Nwosu’s email", "u7"),
    ev(30 * D, "u1", "made Amara Nwosu an admin", "u7", "warning"),
  ];

  return {
    users,
    teams,
    events,
    settings: { workspaceName: "Fernhill", workspaceSlug: "fernhill", require2fa: "admins", sessionLength: "24h" },
    signedIn: false,
  };
}
