import { useState } from "react";
import { Link } from "react-router";
import { useNeedsYou, useStore } from "../data/store";
import { STATUS_COLOR, STATUS_LABEL, type User, type UserStatus } from "../data/types";
import { StatusMark, TeamTile } from "../components/icons";
import { Avatar, Button, EmptyState, Loading, NumChip, Page, PageHeader, SectionHeading } from "../components/ui";
import { daysSince, relativeTime } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";

const STATUSES: UserStatus[] = ["active", "invited", "suspended"];

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="bg-sheet p-4">
      <p className="text-xs text-pencil">{label}</p>
      <p className="num mt-1 text-4xl font-bold tracking-tight font-stretch-semi-expanded">{value}</p>
      <p className="mt-1 text-xs text-pencil">{note}</p>
    </div>
  );
}

function ResendButton({ user }: { user: User }) {
  const { actions } = useStore();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (state === "sent") return <span role="status" className="text-xs text-pencil">Sent</span>;
  return (
    <span className="flex items-center gap-2">
      {state === "error" && <span className="text-xs font-medium text-redline">Couldn’t send it</span>}
      <Button
        variant="secondary"
        disabled={state === "sending"}
        onClick={async () => {
          setState("sending");
          try {
            await actions.resendInvite(user.id);
            setState("sent");
          } catch {
            setState("error");
          }
        }}
      >
        {state === "sending" ? "Sending…" : "Resend"}
      </Button>
    </span>
  );
}

export default function Overview() {
  const { state, ready, me } = useStore();
  const needs = useNeedsYou();
  useDocumentTitle("Overview");

  const { users, teams, events } = state;
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, users.filter((u) => u.status === s).length])) as Record<UserStatus, number>;
  const activeThisWeek = users.filter((u) => u.lastActiveAt && daysSince(u.lastActiveAt) < 7).length;
  const active = users.filter((u) => u.status === "active");
  const with2fa = active.filter((u) => u.twoFactor).length;
  const coverage = active.length ? Math.round((with2fa / active.length) * 100) : 0;
  const nameOf = (id: string) => users.find((u) => u.id === id)?.name ?? "Someone";

  return (
    <Page className="space-y-8">
      <PageHeader title={`Good to see you${me ? `, ${me.name.split(" ")[0]}` : ""}`} description={`Here’s how ${state.settings.workspaceName} looks today.`} />

      {!ready ? (
        <Loading />
      ) : (
        <>
          <section aria-labelledby="summary">
            <h2 id="summary" className="sr-only">
              Summary
            </h2>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule lg:grid-cols-4">
              <Stat label="People" value={String(users.length)} note={`${byStatus.active} active, ${byStatus.invited} invited`} />
              <Stat label="Active this week" value={String(activeThisWeek)} note="Signed in during the last 7 days" />
              <Stat label="Open invites" value={String(byStatus.invited)} note={needs.staleInvites.length ? `${needs.staleInvites.length} waiting over a week` : "None waiting long"} />
              <Stat label="Two-factor coverage" value={`${coverage}%`} note={`${with2fa} of ${active.length} active people`} />
            </div>

            <div className="mt-4">
              <div className="flex h-2 gap-px overflow-hidden rounded-sm bg-sheet" aria-hidden="true">
                {STATUSES.map((s) => (
                  <div key={s} style={{ flexGrow: byStatus[s], background: `var(--color-cat-${STATUS_COLOR[s]})` }} />
                ))}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-pencil">
                {STATUSES.map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <StatusMark status={s} />
                    {STATUS_LABEL[s]} <span className="num font-semibold text-ink">{byStatus[s]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <section aria-labelledby="needs-you">
              <SectionHeading aside={needs.count > 0 && <span className="mark num px-1.5 text-badge font-semibold">{needs.count}</span>}>
                <span id="needs-you">Needs you</span>
              </SectionHeading>
              {needs.count === 0 ? (
                <EmptyState title="You’re all caught up">Old invites and missing two-factor will show up here when something needs a nudge.</EmptyState>
              ) : (
                <ul className="divide-y divide-rule-soft rounded-lg border border-rule">
                  {needs.staleInvites.map((u) => (
                    <li key={u.id} className="flex items-center gap-3 px-4 py-3">
                      <Avatar name={u.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">
                          <Link to={`/users?item=${u.id}`} className="font-medium text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
                            {u.name}
                          </Link>{" "}
                          hasn’t accepted their invite
                        </p>
                        <p className="text-xs text-redline">
                          <span className="font-semibold">Overdue</span> · sent {daysSince(u.invitedAt!)} days ago
                        </p>
                      </div>
                      <ResendButton user={u} />
                    </li>
                  ))}
                  {needs.needs2fa.map((u) => (
                    <li key={u.id} className="flex items-center gap-3 px-4 py-3">
                      <Avatar name={u.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">
                          <Link to={`/users?item=${u.id}`} className="font-medium text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
                            {u.name}
                          </Link>{" "}
                          is an {u.role} without two-factor
                        </p>
                        <p className="text-xs text-pencil">Your workspace requires it for {state.settings.require2fa === "everyone" ? "everyone" : "admins"}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8">
                <SectionHeading aside={<Link to="/teams" className="text-sm font-medium underline decoration-rule underline-offset-2 hover:decoration-ink">All teams</Link>}>
                  Teams
                </SectionHeading>
                {teams.length === 0 ? (
                  <EmptyState title="No teams yet">Teams you create will show up here.</EmptyState>
                ) : (
                  <ul className="divide-y divide-rule-soft rounded-lg border border-rule">
                    {teams.map((t) => {
                      const count = users.filter((u) => u.teamId === t.id).length;
                      return (
                        <li key={t.id}>
                          <Link to={`/users?team=${t.id}`} className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-paper/50">
                            <TeamTile color={t.color} />
                            <span className="font-semibold">{t.name}</span>
                            <span className="ml-auto">
                              <NumChip label={`${count} people`}>{count}</NumChip>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>

            <section aria-labelledby="recent">
              <SectionHeading aside={<Link to="/audit" className="text-sm font-medium underline decoration-rule underline-offset-2 hover:decoration-ink">Audit log</Link>}>
                <span id="recent">Recent activity</span>
              </SectionHeading>
              {events.length === 0 ? (
                <EmptyState title="Nothing yet">Changes people make to the workspace will show up here.</EmptyState>
              ) : (
                <ol className="space-y-3">
                  {events.slice(0, 8).map((e) => (
                    <li key={e.id} className="flex gap-2.5 text-sm">
                      <Avatar name={nameOf(e.actorId)} size={20} className="mt-0.5" />
                      <p className="min-w-0 flex-1">
                        <span className="font-medium">{nameOf(e.actorId)}</span> <span className="text-ink-soft">{e.action}</span>
                        {e.severity === "critical" && <span className="ml-1.5 text-xs font-semibold text-redline">Critical</span>}
                        <span className="num block text-xs text-pencil">{relativeTime(e.at)}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}
    </Page>
  );
}
