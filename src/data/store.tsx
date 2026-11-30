import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CURRENT_USER_ID, seed } from "./seed";
import { ROLE_LABEL, TEAM_COLORS, type AuditEvent, type Role, type Settings, type Severity, type State, type Team, type User } from "./types";

const STORAGE_KEY = "fernhill-admin:v1";
/** Pretend network latency, so save states and busy buttons behave like they would against a real API. */
const LATENCY = 350;

function load(): State | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as State) : null;
  } catch {
    return null;
  }
}

function persist(state: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked or full; the app keeps working in memory.
  }
}

const wait = (ms = LATENCY) => new Promise((resolve) => setTimeout(resolve, ms));
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function event(action: string, targetId: string | null = null, severity: Severity = "info"): AuditEvent {
  return { id: uid("e"), at: new Date().toISOString(), actorId: CURRENT_USER_ID, action, targetId, severity };
}

function describeUserChange(user: User, patch: Partial<User>, teams: Team[]): [string, Severity] {
  if (patch.status === "suspended") return [`suspended ${user.name}`, "warning"];
  if (patch.status === "active") return [`reactivated ${user.name}`, "info"];
  if (patch.role) return [`changed ${user.name}’s role to ${ROLE_LABEL[patch.role].toLowerCase()}`, patch.role === "admin" ? "warning" : "info"];
  if ("teamId" in patch) {
    const team = teams.find((t) => t.id === patch.teamId);
    return [team ? `moved ${user.name} to ${team.name}` : `removed ${user.name} from their team`, "info"];
  }
  if (patch.email) return [`changed ${user.name}’s email to ${patch.email}`, "warning"];
  if (patch.name) return [`renamed ${user.name} to ${patch.name}`, "info"];
  return [`updated ${user.name}`, "info"];
}

function describeSettingsChange(patch: Partial<Settings>): [string, Severity] {
  if (patch.require2fa) {
    const who = { off: "nobody", admins: "admins", everyone: "everyone" }[patch.require2fa];
    return [`required two-factor for ${who}`, "warning"];
  }
  if (patch.sessionLength) return [`changed the session length to ${patch.sessionLength}`, "warning"];
  if (patch.workspaceName) return [`renamed the workspace to ${patch.workspaceName}`, "info"];
  if (patch.workspaceSlug) return [`changed the workspace address to ${patch.workspaceSlug}`, "warning"];
  return ["updated workspace settings", "info"];
}

export interface InviteInput {
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
}

function useStoreValue() {
  const [state, setState] = useState<State>(() => load() ?? seed());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => persist(state), [state]);

  const commit = useCallback(async (update: (s: State) => State) => {
    await wait();
    setState(update);
  }, []);

  const actions = useMemo(
    () => ({
      signIn: () => commit((s) => ({ ...s, signedIn: true, events: [event("signed in"), ...s.events] })),
      signOut: () => setState((s) => ({ ...s, signedIn: false })),

      updateUser: (id: string, patch: Partial<User>) =>
        commit((s) => {
          const user = s.users.find((u) => u.id === id);
          if (!user) return s;
          const [action, severity] = describeUserChange(user, patch, s.teams);
          return {
            ...s,
            users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
            events: [event(action, id, severity), ...s.events],
          };
        }),

      inviteUser: async (input: InviteInput) => {
        const id = uid("u");
        const now = new Date().toISOString();
        const name = input.name.trim() || input.email.split("@")[0];
        await commit((s) => ({
          ...s,
          users: [
            ...s.users,
            { id, name, email: input.email, role: input.role, teamId: input.teamId, status: "invited", lastActiveAt: null, joinedAt: now, invitedAt: now, twoFactor: false },
          ],
          events: [event(`invited ${name} as ${input.role === "admin" ? "an" : "a"} ${ROLE_LABEL[input.role].toLowerCase()}`, id, input.role === "admin" ? "warning" : "info"), ...s.events],
        }));
        return id;
      },

      resendInvite: (id: string) =>
        commit((s) => {
          const user = s.users.find((u) => u.id === id);
          return {
            ...s,
            users: s.users.map((u) => (u.id === id ? { ...u, invitedAt: new Date().toISOString() } : u)),
            events: [event(`resent the invite to ${user?.name ?? "a user"}`, id), ...s.events],
          };
        }),

      removeUser: (id: string) =>
        commit((s) => {
          const user = s.users.find((u) => u.id === id);
          return {
            ...s,
            users: s.users.filter((u) => u.id !== id),
            events: [event(`removed ${user?.name ?? "a user"} from the workspace`, null, "critical"), ...s.events],
          };
        }),

      addTeam: async (name: string) => {
        const id = uid("t");
        await commit((s) => {
          const used = new Set(s.teams.map((t) => t.color));
          const color = TEAM_COLORS.find((c) => !used.has(c)) ?? TEAM_COLORS[s.teams.length % TEAM_COLORS.length];
          return { ...s, teams: [...s.teams, { id, name, description: "", color }], events: [event(`created the ${name} team`), ...s.events] };
        });
        return id;
      },

      updateTeam: (id: string, patch: Partial<Team>) =>
        commit((s) => {
          const team = s.teams.find((t) => t.id === id);
          const action = patch.name ? `renamed ${team?.name} to ${patch.name}` : `updated the ${team?.name} team`;
          return { ...s, teams: s.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)), events: [event(action), ...s.events] };
        }),

      removeTeam: (id: string) =>
        commit((s) => {
          const team = s.teams.find((t) => t.id === id);
          return {
            ...s,
            teams: s.teams.filter((t) => t.id !== id),
            users: s.users.map((u) => (u.teamId === id ? { ...u, teamId: null } : u)),
            events: [event(`deleted the ${team?.name ?? ""} team`, null, "warning"), ...s.events],
          };
        }),

      updateSettings: (patch: Partial<Settings>) =>
        commit((s) => {
          const [action, severity] = describeSettingsChange(patch);
          return { ...s, settings: { ...s.settings, ...patch }, events: [event(action, null, severity), ...s.events] };
        }),

      reset: () => commit(() => ({ ...seed(), signedIn: true })),
    }),
    [commit],
  );

  return { state, ready, actions, me: state.users.find((u) => u.id === CURRENT_USER_ID) };
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

/** Things that need an admin's attention, shared by the overview and the nav count. */
export function useNeedsYou() {
  const { state } = useStore();
  return useMemo(() => {
    const staleInvites = state.users.filter((u) => u.status === "invited" && u.invitedAt && Date.now() - new Date(u.invitedAt).getTime() > 7 * 86_400_000);
    const needs2fa =
      state.settings.require2fa === "off"
        ? []
        : state.users.filter((u) => u.status === "active" && !u.twoFactor && (state.settings.require2fa === "everyone" || u.role === "admin" || u.role === "owner"));
    return { staleInvites, needs2fa, count: staleInvites.length + needs2fa.length };
  }, [state.users, state.settings.require2fa]);
}
