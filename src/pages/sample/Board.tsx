import { useState, type DragEvent, type ReactNode } from "react";
import { useStore } from "../../data/store";
import { sampleTasks } from "../../data/tasks";
import { LABELS, TASK_STATUSES, type Task, type TaskStatus } from "../../data/types";
import { TaskMark } from "../../components/icons";
import { Avatar, EmptyAvatar, Input, LabelChip, Menu, NumChip, Page, PageHeader, PriorityBadge, cx } from "../../components/ui";
import { addDays, fromIsoDate, isoDate, shortDate } from "../../lib/format";
import { useDocumentTitle } from "../../lib/hooks";

interface DragState {
  id: string;
  height: number;
  column: TaskStatus;
  index: number;
}

/** Moves a task into `column`, before whichever card is at `index` there (cards counted without the moving one). */
function moveTask(tasks: Task[], id: string, column: TaskStatus, index: number) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return tasks;
  const rest = tasks.filter((t) => t.id !== id);
  const inColumn = rest.filter((t) => t.status === column);
  const moved = { ...task, status: column };
  const before = inColumn[index];
  const at = before ? rest.indexOf(before) : inColumn.length ? rest.indexOf(inColumn[inColumn.length - 1]) + 1 : rest.length;
  rest.splice(at, 0, moved);
  return rest;
}

function AddCard({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title.trim());
        setTitle("");
      }}
    >
      <Input ghost aria-label="Add a card" placeholder="+ Add" value={title} onChange={(e) => setTitle(e.target.value)} />
    </form>
  );
}

export default function Board() {
  const { state } = useStore();
  const [tasks, setTasks] = useState(sampleTasks);
  const [drag, setDrag] = useState<DragState | null>(null);
  useDocumentTitle("Board");

  const today = isoDate(new Date());
  const user = (id: string | null) => state.users.find((u) => u.id === id);
  const team = (id: string | null) => state.teams.find((t) => t.id === id);

  const onDragStart = (e: DragEvent<HTMLLIElement>, task: Task, index: number) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", task.id);
    // Lift the card for the drag image, then leave a placeholder in its place.
    el.classList.add("shadow-lift", "rotate-[1.5deg]");
    e.dataTransfer.setDragImage(el, e.clientX - rect.left, e.clientY - rect.top);
    requestAnimationFrame(() => {
      el.classList.remove("shadow-lift", "rotate-[1.5deg]");
      setDrag({ id: task.id, height: rect.height, column: task.status, index });
    });
  };

  const overCard = (e: DragEvent<HTMLElement>, column: TaskStatus, index: number) => {
    if (!drag) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const next = index + (e.clientY > rect.top + rect.height / 2 ? 1 : 0);
    if (drag.column !== column || drag.index !== next) setDrag({ ...drag, column, index: next });
  };

  const overColumn = (e: DragEvent<HTMLElement>, column: TaskStatus, count: number) => {
    if (!drag) return;
    e.preventDefault();
    if (drag.column !== column) setDrag({ ...drag, column, index: count });
  };

  const drop = (e: DragEvent<HTMLElement>) => {
    if (!drag) return;
    e.preventDefault();
    setTasks((list) => moveTask(list, drag.id, drag.column, drag.index));
    setDrag(null);
  };

  const placeholder = drag && <li aria-hidden="true" className="rounded-md border-2 border-dashed border-faint/60 bg-mark-soft/60" style={{ height: drag.height }} onDragOver={(e) => e.preventDefault()} />;

  return (
    <Page>
      <PageHeader title="Board" description="Drag cards between columns. On a touch screen, use ⋯ → Move to." />

      <div className="no-scrollbar -mx-4 mt-6 overflow-x-auto px-4 md:-mx-8 md:px-8">
        <div className="flex items-start gap-3 pb-2">
          {TASK_STATUSES.map((col) => {
            const cards = tasks.filter((t) => t.status === col.id && t.id !== drag?.id);
            const count = tasks.filter((t) => t.status === col.id).length;
            return (
              <section
                key={col.id}
                aria-labelledby={`col-${col.id}`}
                onDragOver={(e) => overColumn(e, col.id, cards.length)}
                onDrop={drop}
                className="w-[min(18rem,100vw-3.5rem)] shrink-0 rounded-xl bg-paper p-2"
              >
                <h2 id={`col-${col.id}`} className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-sm font-semibold">
                  <TaskMark status={col.id} />
                  {col.label}
                  <span className="ml-auto">
                    <NumChip label={`${count} cards`}>{count}</NumChip>
                  </span>
                </h2>
                <ul className="space-y-2">
                  {cards.map((t, i) => {
                    const owner = user(t.assigneeId);
                    const done = t.status === "done";
                    const late = !done && t.due < today;
                    return (
                      <FragmentWithPlaceholder key={t.id} show={drag?.column === col.id && drag.index === i} placeholder={placeholder}>
                        <li
                          draggable
                          onDragStart={(e) => onDragStart(e, t, i)}
                          onDragOver={(e) => overCard(e, col.id, i)}
                          onDragEnd={() => setDrag(null)}
                          className="cursor-grab space-y-2 rounded-md border border-rule-soft bg-sheet p-3 transition-colors hover:border-rule active:cursor-grabbing"
                        >
                          <p className="text-badge text-pencil font-stretch-semi-condensed">{team(t.teamId)?.name ?? "No team"}</p>
                          <div className="flex items-start gap-2">
                            <TaskMark status={t.status} className="mt-1 shrink-0" />
                            <p className={cx("min-w-0 flex-1 text-sm font-medium", done && "text-faint line-through")}>{t.title}</p>
                            <div className="-mt-1 -mr-1.5">
                              <Menu
                                label={`Actions for ${t.title}`}
                                items={TASK_STATUSES.filter((s) => s.id !== t.status).map((s) => ({
                                  label: `Move to ${s.label}`,
                                  onSelect: () => setTasks((list) => moveTask(list, t.id, s.id, Infinity)),
                                }))}
                              />
                            </div>
                          </div>
                          {(t.priority !== "normal" || t.labels.length > 0) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <PriorityBadge priority={t.priority} />
                              {t.labels.map((id) => {
                                const label = LABELS.find((l) => l.id === id)!;
                                return (
                                  <LabelChip key={id} color={label.color}>
                                    {label.name}
                                  </LabelChip>
                                );
                              })}
                            </div>
                          )}
                          <div className="flex items-center justify-between pt-0.5">
                            <span className={cx("num text-xs", late ? "font-medium text-redline" : "text-pencil")}>
                              {late ? `Late · ${shortDate(t.due)}` : `Due ${shortDate(t.due)}`}
                            </span>
                            {owner ? <Avatar name={owner.name} size={20} /> : <EmptyAvatar size={20} />}
                          </div>
                        </li>
                      </FragmentWithPlaceholder>
                    );
                  })}
                  {drag?.column === col.id && drag.index >= cards.length && placeholder}
                </ul>
                <div className="mt-2">
                  <AddCard
                    onAdd={(title) =>
                      setTasks((list) => [
                        ...list,
                        { id: `k${Date.now()}`, title, status: col.id, priority: "normal", teamId: null, assigneeId: null, start: today, due: isoDate(addDays(fromIsoDate(today), 7)), labels: [] },
                      ])
                    }
                  />
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </Page>
  );
}

function FragmentWithPlaceholder({ show, placeholder, children }: { show: boolean; placeholder: ReactNode; children: ReactNode }) {
  return (
    <>
      {show && placeholder}
      {children}
    </>
  );
}
