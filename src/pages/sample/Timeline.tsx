import { useState } from "react";
import { useSearchParams } from "react-router";
import { useStore } from "../../data/store";
import { sampleTasks } from "../../data/tasks";
import { TASK_STATUSES } from "../../data/types";
import { IconPrint, TaskMark } from "../../components/icons";
import { Avatar, Button, Page, PageHeader, PrintLine, Segmented, cx } from "../../components/ui";
import { addDays, daysBetween, fromIsoDate, isoDate } from "../../lib/format";
import { useDocumentTitle } from "../../lib/hooks";

const ZOOMS = {
  week: { label: "Weeks", dayWidth: 44, weeks: 8 },
  month: { label: "Months", dayWidth: 22, weeks: 12 },
  quarter: { label: "Quarter", dayWidth: 9, weeks: 20 },
} as const;
type Zoom = keyof typeof ZOOMS;

export default function Timeline() {
  const { state } = useStore();
  const [params, setParams] = useSearchParams();
  const [tasks] = useState(sampleTasks);
  useDocumentTitle("Timeline");

  const zoom: Zoom = (params.get("zoom") as Zoom) in ZOOMS ? (params.get("zoom") as Zoom) : "month";
  const { dayWidth, weeks } = ZOOMS[zoom];

  const today = new Date();
  // Start on the Monday two weeks back, so weekends always fall on columns 5 and 6 of each week.
  const start = addDays(today, -((today.getDay() + 6) % 7) - 14);
  const totalDays = weeks * 7;
  const width = totalDays * dayWidth;
  const todayIndex = daysBetween(start, today);

  const months: { label: string; days: number }[] = [];
  for (let i = 0; i < totalDays; i++) {
    const label = addDays(start, i).toLocaleDateString("en", { month: "long", year: "numeric" });
    if (months.at(-1)?.label === label) months.at(-1)!.days++;
    else months.push({ label, days: 1 });
  }

  // Weekends shaded paper/60 by a repeating background instead of one element per day.
  const weekendShade = {
    backgroundImage: `repeating-linear-gradient(90deg, transparent 0 ${5 * dayWidth}px, color-mix(in oklab, var(--color-paper) 60%, transparent) ${5 * dayWidth}px ${7 * dayWidth}px)`,
  };

  const rows = [...tasks].sort((a, b) => a.start.localeCompare(b.start));
  const todayLine = todayIndex >= 0 && todayIndex < totalDays && (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-mark" style={{ left: todayIndex * dayWidth + dayWidth / 2 - 1 }} />
  );

  return (
    <Page>
      <PrintLine title="Timeline" context={state.settings.workspaceName} />
      <PageHeader
        title="Timeline"
        description="Work laid out by date. Late items get a red ring."
        actions={
          <Button variant="ghost" onClick={() => window.print()}>
            <IconPrint /> Print
          </Button>
        }
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Segmented
          label="Zoom"
          value={zoom}
          onChange={(z) =>
            setParams(
              (p) => {
                const next = new URLSearchParams(p);
                z === "month" ? next.delete("zoom") : next.set("zoom", z);
                return next;
              },
              { replace: true },
            )
          }
          options={(Object.keys(ZOOMS) as Zoom[]).map((z) => ({ value: z, label: ZOOMS[z].label }))}
        />
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-pencil">
          {TASK_STATUSES.map((s) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <TaskMark status={s.id} />
              {s.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-4 rounded-sm ring-2 ring-redline" />
            Late
          </li>
        </ul>
      </div>

      <div className="no-scrollbar mt-4 overflow-x-auto rounded-lg border border-rule bg-sheet print:overflow-visible">
        <div style={{ width: `calc(${width}px + var(--label-w))` }} className="[--label-w:10rem] sm:[--label-w:16rem]">
          {/* Header: months, then days (or week starts when zoomed out) */}
          <div className="flex border-b border-rule text-xs text-pencil">
            <div className="sticky left-0 z-20 w-(--label-w) shrink-0 border-r border-rule bg-sheet px-3 py-2 font-semibold">Work</div>
            <div className="relative" style={{ width }}>
              <div className="flex border-b border-rule-soft">
                {months.map((m) => (
                  <div key={m.label} className="truncate border-l border-rule-soft px-2 py-1 font-semibold first:border-l-0" style={{ width: m.days * dayWidth }}>
                    {m.label}
                  </div>
                ))}
              </div>
              <div className="relative flex h-7 items-center" style={weekendShade}>
                {zoom === "quarter"
                  ? Array.from({ length: weeks }, (_, w) => (
                      <div key={w} className="num shrink-0 truncate border-l border-rule-soft px-1 first:border-l-0" style={{ width: 7 * dayWidth }}>
                        {addDays(start, w * 7).getDate()}
                      </div>
                    ))
                  : Array.from({ length: totalDays }, (_, i) => (
                      <div key={i} className={cx("num shrink-0 text-center", i === todayIndex && "font-semibold text-ink")} style={{ width: dayWidth }}>
                        {addDays(start, i).getDate()}
                      </div>
                    ))}
                {todayIndex >= 0 && todayIndex < totalDays && (
                  <span className="mark absolute -top-px z-10 -translate-x-1/2 px-1 text-badge font-semibold text-ink" style={{ left: todayIndex * dayWidth + dayWidth / 2 }}>
                    Today
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Rows */}
          <ul>
            {rows.map((t) => {
              const s = Math.max(0, daysBetween(start, fromIsoDate(t.start)));
              const e = Math.min(totalDays - 1, daysBetween(start, fromIsoDate(t.due)));
              const visible = e >= 0 && s < totalDays;
              const done = t.status === "done";
              const late = !done && fromIsoDate(t.due) < fromIsoDate(isoDate(today));
              const color = TASK_STATUSES.find((x) => x.id === t.status)!.color;
              const owner = state.users.find((u) => u.id === t.assigneeId);
              const barWidth = (e - s + 1) * dayWidth;
              return (
                <li key={t.id} className="flex border-b border-rule-soft last:border-0">
                  <div className="sticky left-0 z-20 flex w-(--label-w) shrink-0 items-center gap-2 border-r border-rule bg-sheet px-3 py-2">
                    <TaskMark status={t.status} className="shrink-0" />
                    <span className={cx("min-w-0 flex-1 truncate text-sm font-medium", done && "text-faint line-through")}>{t.title}</span>
                    {owner && <Avatar name={owner.name} size={20} className="hidden sm:inline-flex" />}
                  </div>
                  <div className="relative h-10" style={{ width, ...weekendShade }}>
                    {todayLine}
                    {visible && (
                      <div
                        className={cx("absolute top-2 flex h-6 items-center overflow-hidden rounded-md px-2 text-badge font-semibold whitespace-nowrap text-sheet", late && "ring-2 ring-redline ring-offset-1 ring-offset-sheet", done && "opacity-60")}
                        style={{ left: s * dayWidth + 1, width: barWidth - 2, background: `var(--color-cat-${color})` }}
                        title={`${t.title}: ${t.start} to ${t.due}`}
                      >
                        {barWidth > 70 && <span className="truncate">{late ? `Late · ${t.title}` : t.title}</span>}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Page>
  );
}
