import { Fragment, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useStore } from "../data/store";
import type { AuditEvent } from "../data/types";
import { IconPrint, IconSearch } from "../components/icons";
import { Avatar, Button, EmptyState, Input, Loading, Page, PageHeader, PrintLine, Segmented, SeverityBadge } from "../components/ui";
import { dayKey, dayLabel, formatTime, plural } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";

const LEVELS = [
  { value: "all", label: "All" },
  { value: "warning", label: "Warnings and up" },
  { value: "critical", label: "Critical" },
];

export default function AuditLog() {
  const { state, ready } = useStore();
  const [params, setParams] = useSearchParams();
  useDocumentTitle("Audit log");

  const level = params.get("level") ?? "all";
  const q = params.get("q") ?? "";
  const set = (k: string, v: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        v ? next.set(k, v) : next.delete(k);
        return next;
      },
      { replace: true },
    );

  const nameOf = useMemo(() => {
    const names = new Map(state.users.map((u) => [u.id, u.name]));
    return (id: string) => names.get(id) ?? "Former member";
  }, [state.users]);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = state.events.filter(
      (e) =>
        (level === "all" || e.severity === "critical" || (level === "warning" && e.severity === "warning")) &&
        (!needle || e.action.toLowerCase().includes(needle) || nameOf(e.actorId).toLowerCase().includes(needle)),
    );
    const byDay = new Map<string, AuditEvent[]>();
    for (const e of list) {
      const key = dayKey(e.at);
      byDay.set(key, [...(byDay.get(key) ?? []), e]);
    }
    return [...byDay.values()];
  }, [state.events, level, q, nameOf]);

  return (
    <Page>
      <PrintLine title="Audit log" context={state.settings.workspaceName} />
      <PageHeader
        title="Audit log"
        description="Every change to people, teams and settings, newest first."
        actions={
          <Button variant="ghost" onClick={() => window.print()}>
            <IconPrint />
            Print
          </Button>
        }
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Segmented label="Severity" options={LEVELS} value={level} onChange={(v) => set("level", v === "all" ? null : v)} />
        <div className="relative w-full sm:w-64">
          <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-pencil" />
          <Input type="search" aria-label="Search events" placeholder="Search events" value={q} onChange={(e) => set("q", e.target.value || null)} className="pl-8" />
        </div>
      </div>

      <div className="mt-4">
        {!ready ? (
          <Loading />
        ) : groups.length === 0 ? (
          <EmptyState title={q || level !== "all" ? "No events match" : "Nothing logged yet"}>
            {q || level !== "all" ? "Try a wider severity or a different search." : "Changes people make will be recorded here."}
          </EmptyState>
        ) : (
          <div className="no-scrollbar overflow-x-auto rounded-lg border border-rule bg-sheet">
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Event</th>
                  <th scope="col">Severity</th>
                </tr>
              </thead>
              {groups.map((events) => (
                <Fragment key={events[0].id}>
                  <tbody>
                    <tr className="border-b border-rule bg-paper/50">
                      <th colSpan={3} scope="colgroup" className="px-4 py-1.5 text-left text-xs font-semibold text-pencil">
                        {dayLabel(events[0].at)} <span className="num font-normal">· {plural(events.length, "event")}</span>
                      </th>
                    </tr>
                    {events.map((e) => (
                      <tr key={e.id} className="border-b border-rule-soft">
                        <td className="num w-24 px-4 py-2.5 align-top whitespace-nowrap text-pencil">{formatTime(e.at)}</td>
                        <td className="py-2.5 pr-4">
                          <span className="flex items-start gap-2">
                            <Avatar name={nameOf(e.actorId)} size={20} />
                            <span>
                              <span className="font-medium">{nameOf(e.actorId)}</span> <span className="text-ink-soft">{e.action}</span>
                              {e.targetId && state.users.some((u) => u.id === e.targetId) && (
                                <>
                                  {" "}
                                  <Link to={`/users?item=${e.targetId}`} className="text-xs font-medium text-pencil underline decoration-rule underline-offset-2 hover:text-ink hover:decoration-ink print:hidden">
                                    View
                                  </Link>
                                </>
                              )}
                            </span>
                          </span>
                        </td>
                        <td className="w-28 px-4 py-2.5 text-right align-top">
                          <SeverityBadge severity={e.severity} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Fragment>
              ))}
            </table>
          </div>
        )}
      </div>
    </Page>
  );
}
