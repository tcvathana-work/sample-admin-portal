import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useStore } from "../data/store";
import { CURRENT_USER_ID } from "../data/seed";
import { ROLE_LABEL, STATUS_LABEL, type Role, type User, type UserStatus } from "../data/types";
import { IconSearch, IconShield, IconSort, StatusMark, TeamTile } from "../components/icons";
import { Avatar, Button, EmptyState, Input, LabelChip, Loading, Page, PageHeader, PrintLine, Select, Tabs, cx } from "../components/ui";
import { daysSince, relativeTime } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";
import { InviteDialog } from "./InviteDialog";
import { UserDrawer } from "./UserDrawer";

type SortKey = "name" | "role" | "team" | "status" | "lastActive";

const ROLE_ORDER: Record<Role, number> = { owner: 0, admin: 1, member: 2, viewer: 3 };
const STATUS_ORDER: Record<UserStatus, number> = { active: 0, invited: 1, suspended: 2 };

function SortHeader({ id, label, sort, dir, onSort, className }: { id: SortKey; label: string; sort: SortKey; dir: "asc" | "desc"; onSort: (id: SortKey) => void; className?: string }) {
  const active = sort === id;
  return (
    <th scope="col" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined} className={cx("px-4 py-2 font-normal", className)}>
      <button type="button" onClick={() => onSort(id)} className={cx("tap inline-flex items-center gap-1 hover:text-ink", active && "font-semibold text-ink")}>
        {label}
        <IconSort dir={active ? dir : null} />
      </button>
    </th>
  );
}

export default function Users() {
  const { state, ready } = useStore();
  const [params, setParams] = useSearchParams();
  const [inviting, setInviting] = useState(false);
  useDocumentTitle("Users");

  const view = (params.get("view") ?? "all") as UserStatus | "all";
  const q = params.get("q") ?? "";
  const role = params.get("role") ?? "";
  const teamFilter = params.get("team") ?? "";
  const sort = (params.get("sort") ?? "name") as SortKey;
  const dir = params.get("dir") === "desc" ? "desc" : "asc";
  const openId = params.get("item");

  /** Filters replace the history entry; opening a person pushes one, so Back closes the drawer. */
  const setParam = (updates: Record<string, string | null>, push = false) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(updates)) v ? next.set(k, v) : next.delete(k);
        return next;
      },
      { replace: !push },
    );

  const teamById = useMemo(() => new Map(state.teams.map((t) => [t.id, t])), [state.teams]);
  const team = teamById.get(teamFilter);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return state.users.filter(
      (u) =>
        (!needle || u.name.toLowerCase().includes(needle) || u.email.includes(needle)) &&
        (!role || u.role === role) &&
        (!teamFilter || u.teamId === teamFilter),
    );
  }, [state.users, q, role, teamFilter]);

  const counts = useMemo(() => {
    const c = { all: filtered.length, active: 0, invited: 0, suspended: 0 };
    for (const u of filtered) c[u.status]++;
    return c;
  }, [filtered]);

  const rows = useMemo(() => {
    const list = view === "all" ? filtered : filtered.filter((u) => u.status === view);
    const key = (u: User): string | number => {
      switch (sort) {
        case "role":
          return ROLE_ORDER[u.role];
        case "team":
          return teamById.get(u.teamId ?? "")?.name ?? "￿";
        case "status":
          return STATUS_ORDER[u.status];
        case "lastActive":
          return u.lastActiveAt ? -new Date(u.lastActiveAt).getTime() : Infinity;
        default:
          return u.name;
      }
    };
    const sorted = [...list].sort((a, b) => {
      const ka = key(a);
      const kb = key(b);
      const c = typeof ka === "string" ? ka.localeCompare(kb as string) : ka - (kb as number);
      return c || a.name.localeCompare(b.name);
    });
    return dir === "desc" ? sorted.reverse() : sorted;
  }, [filtered, view, sort, dir, teamById]);

  const onSort = (id: SortKey) => setParam({ sort: id, dir: sort === id && dir === "asc" ? "desc" : null });
  const open = (id: string) => setParam({ item: id }, true);
  const hasFilters = Boolean(q || role || teamFilter);

  return (
    <Page>
      <PrintLine title="Users" context={state.settings.workspaceName} />
      <PageHeader
        title={team ? `${team.name} team` : "Users"}
        description={team ? team.description || "Everyone on this team." : "Everyone who can sign in to this workspace."}
        actions={
          <Button variant="primary" onClick={() => setInviting(true)}>
            + Invite
          </Button>
        }
      />

      <div className="mt-5 flex flex-col gap-3 border-b border-rule lg:flex-row lg:items-end lg:justify-between print:hidden">
        <Tabs
          label="Filter by status"
          value={view}
          onChange={(id) => setParam({ view: id === "all" ? null : id })}
          tabs={[
            { id: "all", label: "All", count: counts.all },
            { id: "active", label: "Active", count: counts.active },
            { id: "invited", label: "Invited", count: counts.invited },
            { id: "suspended", label: "Suspended", count: counts.suspended },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2 pb-3 lg:pb-2">
          <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
            <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-pencil" />
            <Input type="search" aria-label="Search by name or email" placeholder="Name or email" value={q} onChange={(e) => setParam({ q: e.target.value || null })} className="pl-8" />
          </div>
          <Select
            label="Role"
            value={role}
            onChange={(v) => setParam({ role: v || null })}
            options={[{ value: "", label: "Any role" }, ...(Object.keys(ROLE_LABEL) as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }))]}
            className="w-32"
          />
          <Select
            label="Team"
            value={teamFilter}
            onChange={(v) => setParam({ team: v || null })}
            icon={team ? <TeamTile color={team.color} /> : undefined}
            options={[{ value: "", label: "Any team" }, ...state.teams.map((t) => ({ value: t.id, label: t.name }))]}
            className="w-36"
          />
        </div>
      </div>

      <div className="mt-4">
        {!ready ? (
          <Loading />
        ) : rows.length === 0 ? (
          hasFilters ? (
            <EmptyState title={q ? `No one matches “${q}”` : "No one matches these filters"} action={<Button onClick={() => setParam({ q: null, role: null, team: null })}>Clear filters</Button>}>
              Try a different name, or widen the role and team filters.
            </EmptyState>
          ) : (
            <EmptyState title={`No ${view === "all" ? "" : STATUS_LABEL[view as UserStatus].toLowerCase() + " "}users`} action={<Button onClick={() => setInviting(true)}>+ Invite someone</Button>}>
              People you invite will show up here once they’re added.
            </EmptyState>
          )
        ) : (
          <div className="overflow-hidden rounded-lg border border-rule bg-sheet">
            <table className="hidden w-full text-sm sm:table">
              <thead>
                <tr className="border-b border-rule text-left text-xs text-pencil">
                  <SortHeader id="name" label="Name" sort={sort} dir={dir} onSort={onSort} />
                  <SortHeader id="role" label="Role" sort={sort} dir={dir} onSort={onSort} />
                  <SortHeader id="team" label="Team" sort={sort} dir={dir} onSort={onSort} className="hidden lg:table-cell" />
                  <SortHeader id="status" label="Status" sort={sort} dir={dir} onSort={onSort} />
                  <SortHeader id="lastActive" label="Last active" sort={sort} dir={dir} onSort={onSort} className="hidden text-right md:table-cell" />
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => {
                  const t = teamById.get(u.teamId ?? "");
                  return (
                    <tr key={u.id} onClick={() => open(u.id)} className={cx("cursor-pointer border-b border-rule-soft transition-colors last:border-0 hover:bg-paper/50", openId === u.id && "bg-paper/50")}>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={u.name} />
                          <div className="min-w-0">
                            <button type="button" onClick={(e) => (e.stopPropagation(), open(u.id))} className="block max-w-full truncate text-left font-medium hover:underline">
                              {u.name}
                              {u.id === CURRENT_USER_ID && <span className="ml-1.5 text-xs font-normal text-pencil">(you)</span>}
                            </button>
                            <span className="block truncate text-xs text-pencil">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1">
                          {(u.role === "owner" || u.role === "admin") && <IconShield className={u.twoFactor ? "text-pencil" : "text-redline"} />}
                          {ROLE_LABEL[u.role]}
                        </span>
                      </td>
                      <td className="hidden px-4 py-2.5 lg:table-cell">{t ? <LabelChip color={t.color}>{t.name}</LabelChip> : <span className="text-pencil">No team</span>}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <StatusMark status={u.status} />
                          {STATUS_LABEL[u.status]}
                          {u.status === "invited" && u.invitedAt && daysSince(u.invitedAt) > 7 && <span className="text-xs font-semibold text-redline">Overdue</span>}
                        </span>
                      </td>
                      <td className="num hidden px-4 py-2.5 text-right text-pencil md:table-cell">{u.status === "invited" ? "Not yet" : relativeTime(u.lastActiveAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <ul className="divide-y divide-rule-soft sm:hidden">
              {rows.map((u) => (
                <li key={u.id}>
                  <button type="button" onClick={() => open(u.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                    <Avatar name={u.name} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{u.name}</span>
                      <span className="block truncate text-xs text-pencil">
                        {ROLE_LABEL[u.role]} · {teamById.get(u.teamId ?? "")?.name ?? "No team"}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-pencil">
                      <StatusMark status={u.status} />
                      {STATUS_LABEL[u.status]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {openId && <UserDrawer key={openId} userId={openId} onClose={() => setParam({ item: null })} />}
      {inviting && (
        <InviteDialog
          defaultTeam={teamFilter || null}
          onClose={() => setInviting(false)}
          onInvited={(id) => {
            setInviting(false);
            open(id);
          }}
        />
      )}
    </Page>
  );
}
