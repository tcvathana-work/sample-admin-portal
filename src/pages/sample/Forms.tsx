import { useCallback, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useBeforeUnload, useBlocker } from "react-router";
import { useStore } from "../../data/store";
import { LABELS, PRIORITY_LABEL, TASK_STATUSES, type Priority, type TaskStatus, type User } from "../../data/types";
import { TaskMark } from "../../components/icons";
import {
  Avatar,
  Button,
  Checkbox,
  ConfirmDialog,
  DateInput,
  EmptyAvatar,
  EmptyState,
  ErrorBox,
  FormField,
  InlineText,
  Input,
  LabelChip,
  Page,
  PageHeader,
  PriorityBadge,
  RadioGroup,
  SaveState,
  Select,
  Switch,
  Textarea,
  cx,
} from "../../components/ui";
import { addDays, isoDate, shortDate, wait } from "../../lib/format";
import { useDocumentTitle, useSaveState } from "../../lib/hooks";
import { Contents, Specimen } from "./Specimen";

/* 1. A form with an explicit save */

interface Draft {
  name: string;
  description: string;
  ownerId: string;
  teamId: string;
  start: string;
  due: string;
  priority: Priority;
  labels: string[];
  visibility: "workspace" | "team" | "private";
  notify: boolean;
}

const emptyDraft = (): Draft => ({
  name: "",
  description: "",
  ownerId: "",
  teamId: "",
  start: isoDate(new Date()),
  due: "",
  priority: "normal",
  labels: [],
  visibility: "workspace",
  notify: true,
});

type Errors = Partial<Record<keyof Draft, string>>;

function validate(d: Draft): Errors {
  const errors: Errors = {};
  if (!d.name.trim()) errors.name = "Give the project a name";
  else if (d.name.trim().length > 60) errors.name = "Keep the name under 60 characters";
  if (!d.ownerId) errors.ownerId = "Pick someone to own it";
  if (!d.start) errors.start = "Pick a start date";
  if (d.due && d.start && d.due < d.start) errors.due = "The due date is before the start date";
  if (d.description.length > 280) errors.description = "Keep the description under 280 characters";
  return errors;
}

function ProjectForm() {
  const { state } = useStore();
  const [initial] = useState(emptyDraft);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  const f = (name: keyof Draft) => `${id}-${name}`;

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !busy && currentLocation.pathname !== nextLocation.pathname);
  useBeforeUnload(
    useCallback(
      (e: BeforeUnloadEvent) => {
        if (dirty) e.preventDefault();
      },
      [dirty],
    ),
  );

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    setCreated(null);
    // Once someone has tried to submit, errors update as they fix things.
    if (triedSubmit) setErrors(validate(next));
  };

  const describedBy = (name: keyof Draft) => ({
    id: f(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": `${f(name)}-note`,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTriedSubmit(true);
    const found = validate(draft);
    setErrors(found);
    const first = Object.keys(found)[0] as keyof Draft | undefined;
    if (first) {
      form.current?.querySelector<HTMLElement>(`#${CSS.escape(f(first))}`)?.focus();
      return;
    }
    setBusy(true);
    await wait(700);
    setCreated(draft.name.trim());
    setDraft(initial);
    setTriedSubmit(false);
    setBusy(false);
  };

  const errorCount = Object.keys(errors).length;
  const owner = state.users.find((u) => u.id === draft.ownerId);

  return (
    <form ref={form} onSubmit={submit} noValidate className="max-w-2xl space-y-5">
      {errorCount > 0 && <ErrorBox>{errorCount === 1 ? "Fix 1 thing before creating the project." : `Fix ${errorCount} things before creating the project.`}</ErrorBox>}
      {created && (
        <p role="status" className="rounded-md bg-paper px-3 py-2 text-sm">
          Created <span className="font-semibold">“{created}”</span>. The form is ready for the next one.
        </p>
      )}

      <FormField label="Project name" htmlFor={f("name")} error={errors.name} hint="Short and specific, like “Rotate billing keys”.">
        <Input {...describedBy("name")} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Name the project" />
      </FormField>

      <FormField label="Description" htmlFor={f("description")} optional error={errors.description} hint={`${draft.description.length}/280`}>
        <Textarea {...describedBy("description")} value={draft.description} onChange={(e) => set("description", e.target.value)} placeholder="What’s it for, and what does done look like?" />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Owner" htmlFor={f("ownerId")} error={errors.ownerId}>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2">{owner ? <Avatar name={owner.name} size={20} /> : <EmptyAvatar size={20} />}</span>
            <select
              {...describedBy("ownerId")}
              value={draft.ownerId}
              onChange={(e) => set("ownerId", e.target.value)}
              className={cx(
                "w-full cursor-pointer appearance-none rounded-md border bg-sheet py-1.5 pr-8 pl-9 text-sm transition-colors focus:border-ink focus:outline-none focus-visible:outline-none",
                errors.ownerId ? "border-redline" : "border-rule",
                draft.ownerId ? "text-ink" : "text-faint",
              )}
            >
              <option value="">Choose someone</option>
              {state.users
                .filter((u) => u.status === "active")
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
            </select>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-pencil">
              <path d="m3.5 4.75 2.5 2.5 2.5-2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </FormField>
        <FormField label="Team" htmlFor={f("teamId")} optional>
          <Select label="Team" value={draft.teamId} onChange={(v) => set("teamId", v)} options={[{ value: "", label: "No team" }, ...state.teams.map((t) => ({ value: t.id, label: t.name }))]} />
        </FormField>
        <FormField label="Start date" htmlFor={f("start")} error={errors.start}>
          <Input {...describedBy("start")} type="date" className="num" value={draft.start} onChange={(e) => set("start", e.target.value)} />
        </FormField>
        <FormField label="Due date" htmlFor={f("due")} optional error={errors.due}>
          <Input {...describedBy("due")} type="date" className="num" min={draft.start} value={draft.due} onChange={(e) => set("due", e.target.value)} />
        </FormField>
      </div>

      <RadioGroup
        legend="Priority"
        name={f("priority")}
        value={draft.priority}
        onChange={(v) => set("priority", v as Priority)}
        options={(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))}
      />

      <RadioGroup
        legend="Who can see it"
        name={f("visibility")}
        layout="cards"
        value={draft.visibility}
        onChange={(v) => set("visibility", v as Draft["visibility"])}
        options={[
          { value: "workspace", label: "Everyone", description: "Anyone in the workspace." },
          { value: "team", label: "The team", description: "Only people on its team." },
          { value: "private", label: "Just you", description: "Until you share it." },
        ]}
      />

      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          Labels <span className="font-normal text-pencil">(optional)</span>
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {LABELS.map((l) => (
            <Checkbox
              key={l.id}
              label={<LabelChip color={l.color}>{l.name}</LabelChip>}
              checked={draft.labels.includes(l.id)}
              onChange={(on) =>
                set(
                  "labels",
                  on ? [...draft.labels, l.id] : draft.labels.filter((x) => x !== l.id),
                )
              }
            />
          ))}
        </div>
      </fieldset>

      <div className="rounded-lg border border-rule px-4 py-3">
        <Switch label="Tell the team" description="Everyone on the team gets an email when the project is created." checked={draft.notify} onChange={(v) => set("notify", v)} />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-rule-soft pt-5">
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? "Creating…" : "Create project"}
        </Button>
        <Button disabled={!dirty || busy} onClick={() => setConfirmDiscard(true)}>
          Discard
        </Button>
        {dirty && !busy && <span className="text-xs text-pencil">Unsaved changes. Leaving this page will ask first.</span>}
      </div>

      {confirmDiscard && (
        <ConfirmDialog
          question="Discard this project?"
          detail="Everything you’ve typed into the form is cleared."
          action="Discard"
          onCancel={() => setConfirmDiscard(false)}
          onConfirm={async () => {
            setDraft(initial);
            setErrors({});
            setTriedSubmit(false);
            setConfirmDiscard(false);
          }}
        />
      )}
      {blocker.state === "blocked" && (
        <ConfirmDialog
          question="Leave without creating the project?"
          detail="What you’ve typed into the form will be lost."
          action="Leave"
          onCancel={() => blocker.reset()}
          onConfirm={async () => blocker.proceed()}
        />
      )}
    </form>
  );
}

/* 2. Quick add with shorthand */

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
type TokenKind = "owner" | "due" | "priority";

interface Parsed {
  title: string;
  owner?: User;
  due?: string;
  priority?: Priority;
}

function parseQuickAdd(text: string, users: User[], skip: Set<TokenKind>): Parsed {
  let title = text;
  const out: Parsed = { title };
  const today = new Date();

  if (!skip.has("owner")) {
    const m = title.match(/(^|\s)@(\p{L}+)/u);
    const user = m && users.find((u) => u.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").startsWith(m[2].toLowerCase()));
    if (m && user) {
      out.owner = user;
      title = title.replace(m[0], m[1]);
    }
  }
  if (!skip.has("due")) {
    const m = title.match(/(^|\s)(today|tomorrow|next week|mon(day)?|tue(sday)?|wed(nesday)?|thu(rsday)?|fri(day)?|sat(urday)?|sun(day)?)(?=\s|$)/i);
    if (m) {
      const word = m[2].toLowerCase();
      let date: Date;
      if (word === "today") date = today;
      else if (word === "tomorrow") date = addDays(today, 1);
      else if (word === "next week") date = addDays(today, 7);
      else {
        const target = WEEKDAYS.findIndex((d) => d.startsWith(word.slice(0, 3)));
        date = addDays(today, ((target - today.getDay() + 6) % 7) + 1);
      }
      out.due = isoDate(date);
      title = title.replace(m[0], m[1]);
    }
  }
  if (!skip.has("priority")) {
    const m = title.match(/(^|\s)!(urgent|high|low)(?=\s|$)/i);
    if (m) {
      out.priority = m[2].toLowerCase() as Priority;
      title = title.replace(m[0], m[1]);
    }
  }
  out.title = title.replace(/\s+/g, " ").trim();
  return out;
}

function ParsedChip({ label, onUndo, children }: { label: string; onUndo: () => void; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-paper py-0.5 pr-0.5 pl-1.5 text-xs">
      <span className="text-pencil">{label}</span>
      {children}
      <button type="button" onClick={onUndo} aria-label={`Don’t use this ${label.toLowerCase()}`} className="tap rounded-sm px-1 leading-none text-pencil hover:bg-paper-deep hover:text-ink">
        ×
      </button>
    </span>
  );
}

function QuickAdd() {
  const { state } = useStore();
  const [text, setText] = useState("");
  const [skip, setSkip] = useState<Set<TokenKind>>(new Set());
  const [items, setItems] = useState<(Parsed & { id: number })[]>([]);
  const inputId = useId();
  const parsed = useMemo(() => parseQuickAdd(text, state.users, skip), [text, state.users, skip]);
  const undo = (kind: TokenKind) => setSkip((s) => new Set(s).add(kind));

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!parsed.title) return;
          setItems((list) => [{ ...parsed, id: Date.now() }, ...list]);
          setText("");
          setSkip(new Set());
        }}
        className="space-y-2"
      >
        <label htmlFor={inputId} className="sr-only">
          Add a task
        </label>
        <Input id={inputId} value={text} onChange={(e) => setText(e.target.value)} placeholder="Try: Renew certificates @sam friday !high" autoComplete="off" />
        {(parsed.owner || parsed.due || parsed.priority) && (
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            {parsed.owner && (
              <ParsedChip label="Owner" onUndo={() => undo("owner")}>
                <Avatar name={parsed.owner.name} size={20} />
                <span className="font-medium">{parsed.owner.name}</span>
              </ParsedChip>
            )}
            {parsed.due && (
              <ParsedChip label="Due" onUndo={() => undo("due")}>
                <span className="num font-medium">{shortDate(parsed.due)}</span>
              </ParsedChip>
            )}
            {parsed.priority && (
              <ParsedChip label="Priority" onUndo={() => undo("priority")}>
                <span className="font-medium">{PRIORITY_LABEL[parsed.priority]}</span>
              </ParsedChip>
            )}
          </div>
        )}
        <p className="text-xs text-pencil">
          Press Enter to add. <span className="font-medium text-ink-soft">@name</span> sets the owner, <span className="font-medium text-ink-soft">today</span>, <span className="font-medium text-ink-soft">tomorrow</span> or a weekday sets the due date, and{" "}
          <span className="font-medium text-ink-soft">!urgent</span>, <span className="font-medium text-ink-soft">!high</span> or <span className="font-medium text-ink-soft">!low</span> sets the priority.
        </p>
      </form>

      {items.length === 0 ? (
        <EmptyState title="Nothing added yet">Tasks you add will show up here, with whatever the shorthand picked out.</EmptyState>
      ) : (
        <ul className="divide-y divide-rule-soft rounded-lg border border-rule">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <TaskMark status="todo" />
              <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
              {item.priority && <PriorityBadge priority={item.priority} />}
              {item.due && <span className="num text-xs text-pencil">{shortDate(item.due)}</span>}
              {item.owner ? <Avatar name={item.owner.name} size={20} /> : <EmptyAvatar size={20} />}
              <button type="button" aria-label={`Remove ${item.title}`} onClick={() => setItems((l) => l.filter((x) => x.id !== item.id))} className="tap rounded-md px-1.5 text-base leading-none text-pencil hover:bg-paper-deep hover:text-ink">
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* 3. Fields that edit in place */

function LongText({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  if (editing)
    return (
      <Textarea
        autoFocus
        aria-label="Notes"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          setEditing(false);
          if (draft.trim() !== value) onSave(draft.trim());
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
      />
    );
  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className="block w-full rounded-md border border-transparent px-3 py-2 text-left text-sm leading-relaxed whitespace-pre-wrap transition-colors hover:border-rule hover:bg-sheet"
    >
      {value || <span className="text-faint">Add notes…</span>}
    </button>
  );
}

function InlineEditing() {
  const save = useSaveState();
  const [record, setRecord] = useState({
    title: "Review who has admin access",
    status: "doing" as TaskStatus,
    due: isoDate(addDays(new Date(), 5)),
    notes: "Go through every admin and owner.\nAnyone who hasn’t signed in for 30 days moves to member.",
  });
  const update = (patch: Partial<typeof record>) =>
    save.run(async () => {
      await wait(450);
      setRecord((r) => ({ ...r, ...patch }));
    });

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-badge text-pencil font-stretch-semi-condensed">Engineering / Access review</p>
        <SaveState status={save.status} error={save.error} />
      </div>
      <InlineText ghost label="Title" value={record.title} validate={(v) => (v ? null : "Give it a title")} onSave={(title) => update({ title })} className="-ml-3 text-xl font-bold tracking-tight font-stretch-semi-expanded" />
      <dl className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 rounded-lg bg-paper/60 p-4 text-sm">
        <dt className="text-pencil">Status</dt>
        <dd>
          <Select
            ghost
            label="Status"
            value={record.status}
            onChange={(v) => update({ status: v as TaskStatus })}
            icon={<TaskMark status={record.status} />}
            options={TASK_STATUSES.map((s) => ({ value: s.id, label: s.label }))}
            className="-ml-3 max-w-56"
          />
        </dd>
        <dt className="text-pencil">Due</dt>
        <dd className="max-w-56">
          <DateInput label="Due date" value={record.due} onSave={(due) => update({ due })} />
        </dd>
      </dl>
      <div>
        <h3 className="mb-1 text-sm font-semibold">Notes</h3>
        <div className="-mx-3">
          <LongText value={record.notes} onSave={(notes) => update({ notes })} />
        </div>
      </div>
    </div>
  );
}

export default function Forms() {
  useDocumentTitle("Forms");
  return (
    <Page>
      <PageHeader title="Forms" description="Fields save themselves where that’s safe. Forms where a half-finished edit would do harm keep an explicit save." />
      <Contents
        items={[
          { id: "explicit", label: "Explicit save" },
          { id: "quick-add", label: "Quick add" },
          { id: "inline", label: "Edit in place" },
        ]}
      />
      <div className="mt-6 space-y-10">
        <Specimen
          id="explicit"
          title="A form with an explicit save"
          description="Validation waits until the first submit, then updates as you fix things. Focus jumps to the first problem. Leaving with unsaved changes asks first."
        >
          <ProjectForm />
        </Specimen>
        <Specimen id="quick-add" title="Quick add" description="Type and press Enter. Shorthand becomes fields, and each one shows with a × to undo it.">
          <QuickAdd />
        </Specimen>
        <Specimen id="inline" title="Fields that edit in place" description="Ghost fields look like text until hovered. Text saves on blur, selects on change, dates on blur or Enter. Long text becomes an editor on click.">
          <InlineEditing />
        </Specimen>
      </div>
    </Page>
  );
}
