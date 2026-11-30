import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import type { CatColor, Priority, Severity } from "../data/types";
import type { SaveStatus } from "../lib/hooks";
import { IconChevron, SeverityGlyph } from "./icons";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/* Buttons */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-sheet hover:bg-ink-soft",
  secondary: "border border-rule bg-sheet text-ink hover:bg-paper",
  ghost: "text-pencil hover:bg-paper-deep hover:text-ink",
  danger: "text-redline hover:bg-redline-soft",
};

export function Button({ variant = "secondary", className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type={type}
      className={cx(
        "tap inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

/* Form controls */

const inputBase = "w-full rounded-md border px-3 py-1.5 text-sm text-ink placeholder:text-faint transition-colors focus:border-ink focus:outline-none focus-visible:outline-none";
const boxed = "border-rule bg-sheet";
const ghost = "border-transparent bg-transparent hover:border-rule hover:bg-sheet focus:bg-sheet";

export function Input({ className, ghost: isGhost, ...props }: InputHTMLAttributes<HTMLInputElement> & { ghost?: boolean }) {
  return <input className={cx(inputBase, isGhost ? ghost : boxed, "aria-invalid:border-redline", className)} {...props} />;
}

export interface Option {
  value: string;
  label: string;
}

export function Select({
  value,
  onChange,
  options,
  label,
  disabled,
  icon,
  ghost: isGhost,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  ghost?: boolean;
  className?: string;
}) {
  if (disabled) {
    return <span className={cx("block py-1.5 text-sm text-ink", className)}>{options.find((o) => o.value === value)?.label}</span>;
  }
  return (
    <div className={cx("relative", className)}>
      {icon && <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-pencil">{icon}</span>}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cx(inputBase, isGhost ? ghost : boxed, "cursor-pointer appearance-none pr-8", icon ? "pl-8" : "pl-3")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <IconChevron className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-pencil" />
    </div>
  );
}

/**
 * A text field that saves itself on blur or Enter. Escape puts the saved value back.
 * Shows an inline error when `validate` returns one, and doesn't save until it's fixed.
 */
export function InlineText({
  value,
  onSave,
  label,
  validate,
  ghost: isGhost,
  className,
  placeholder,
  type,
}: {
  value: string;
  onSave: (value: string) => void;
  label: string;
  validate?: (value: string) => string | null;
  ghost?: boolean;
  className?: string;
  placeholder?: string;
  type?: string;
}) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  useEffect(() => setDraft(value), [value]);

  const commit = () => {
    const next = draft.trim();
    if (next === value) return setError(null);
    const problem = validate?.(next) ?? null;
    setError(problem);
    if (!problem) onSave(next);
  };

  return (
    <div>
      <Input
        type={type}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        ghost={isGhost}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape" && draft !== value) {
            e.stopPropagation();
            setDraft(value);
            setError(null);
          }
        }}
        className={className}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-redline">
          {error}
        </p>
      )}
    </div>
  );
}

/* Badges and chips */

export function SeverityBadge({ severity, showInfo = false }: { severity: Severity; showInfo?: boolean }) {
  if (severity === "critical")
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-redline px-1.5 py-0.5 text-badge font-semibold text-sheet">
        <SeverityGlyph severity="critical" />
        Critical
      </span>
    );
  if (severity === "warning")
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-redline-soft px-1.5 py-0.5 text-badge font-semibold text-redline">
        <SeverityGlyph severity="warning" />
        Warning
      </span>
    );
  return showInfo ? <span className="rounded-sm bg-paper px-1.5 py-0.5 text-badge font-semibold text-pencil">Info</span> : null;
}

export function LabelChip({ color, children }: { color: CatColor; children: ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm bg-paper px-1.5 py-0.5 text-badge font-semibold text-ink-soft">
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: `var(--color-cat-${color})` }} aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  );
}

export function NumChip({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <span aria-label={label} className="num inline-flex min-w-5 items-center justify-center rounded-sm border border-rule px-1 text-badge font-semibold text-pencil">
      {children}
    </span>
  );
}

const AVATAR_COLORS: CatColor[] = ["blue", "violet", "pink", "red", "amber", "green", "teal", "gray"];

function hash(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, size = 24, className }: { name: string; size?: 20 | 24 | 32; className?: string }) {
  const color = AVATAR_COLORS[hash(name) % AVATAR_COLORS.length];
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-sheet ring-2 ring-sheet select-none",
        size === 32 ? "size-8 text-xs" : size === 24 ? "size-6 text-badge" : "size-5 text-[9px]",
        className,
      )}
      style={{ background: `color-mix(in oklab, var(--color-cat-${color}) 82%, var(--color-sheet))` }}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  if (names.length === 0) return <span className="size-6 rounded-full border border-dashed border-faint" aria-hidden="true" />;
  return (
    <span className="flex items-center -space-x-1.5" aria-label={names.join(", ")}>
      {shown.map((n) => (
        <Avatar key={n} name={n} size={24} />
      ))}
      {extra > 0 && <span className="num ml-2.5 text-xs text-pencil">+{extra}</span>}
    </span>
  );
}

/* Feedback */

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-faint/60 px-6 py-12 text-center">
      <p className="font-semibold font-stretch-semi-expanded">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-pencil">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-md bg-redline-soft px-3 py-2 text-sm font-medium text-redline">
      {children}
    </div>
  );
}

export function SaveState({ status, error }: { status: SaveStatus; error?: string | null }) {
  return (
    <span role="status" className={cx("text-xs", status === "error" ? "font-medium text-redline" : "text-pencil")}>
      {status === "saving" && "Saving…"}
      {status === "saved" && "Saved"}
      {status === "error" && (error || "Couldn’t save. Try again.")}
    </span>
  );
}

export function Loading({ children = "Loading…" }: { children?: ReactNode }) {
  return <p className="px-4 py-10 text-center text-sm text-pencil">{children}</p>;
}

/* Page structure */

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("px-4 py-5 md:px-8 md:py-7", className)}>{children}</div>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-2xl leading-tight font-bold tracking-tight font-stretch-semi-expanded">{title}</h1>
        {description && <p className="mt-1 text-sm text-pencil">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 print:hidden">{actions}</div>}
    </header>
  );
}

export function SectionHeading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-semibold font-stretch-semi-expanded">{children}</h2>
      {aside}
    </div>
  );
}

/** Printed in place of the navigation: what this is, where it's from and when. */
export function PrintLine({ title, context }: { title: string; context: string }) {
  return (
    <p className="mb-4 hidden text-xs text-pencil print:block">
      {title} · {context} · Printed {new Date().toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}
    </p>
  );
}

/* Tabs and segmented controls */

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

function arrowNav(e: KeyboardEvent<HTMLElement>, ids: string[], current: string, select: (id: string) => void) {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  e.preventDefault();
  const i = ids.indexOf(current);
  const next = ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length];
  select(next);
  e.currentTarget.querySelector<HTMLElement>(`[data-id="${next}"]`)?.focus();
}

export function Tabs({ tabs, value, onChange, label }: { tabs: TabItem[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="no-scrollbar -mb-px flex gap-5 overflow-x-auto"
      onKeyDown={(e) =>
        arrowNav(
          e,
          tabs.map((t) => t.id),
          value,
          onChange,
        )
      }
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            data-id={t.id}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cx(
              "tap shrink-0 border-b-2 py-2.5 text-sm transition-colors",
              active ? "border-ink font-semibold text-ink" : "border-transparent text-pencil hover:text-ink",
            )}
          >
            <span className={cx("px-0.5", active && "mark-under")}>{t.label}</span>
            {t.count !== undefined && <span className="num ml-1 text-xs font-normal text-pencil">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }: { options: Option[]; value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-md border border-rule bg-sheet p-0.5"
      onKeyDown={(e) =>
        arrowNav(
          e,
          options.map((o) => o.value),
          value,
          onChange,
        )
      }
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            data-id={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cx("tap rounded-sm px-2.5 py-1 text-xs font-medium transition-colors", active ? "bg-ink text-sheet" : "text-pencil hover:text-ink")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* Menus */

export interface MenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export function Menu({ label, items, placement = "bottom", trigger }: { label: string; items: MenuItem[]; placement?: "bottom" | "top"; trigger?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    root.current?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const rows = Array.from(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? []);
      const i = rows.indexOf(document.activeElement as HTMLElement);
      rows[(i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]?.focus();
    }
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={cx("tap rounded-md text-pencil transition-colors hover:bg-paper-deep hover:text-ink", trigger ? "" : "px-2 py-1 text-base leading-none")}
      >
        {trigger ?? "⋯"}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className={cx(
            "absolute right-0 z-30 min-w-48 overflow-hidden rounded-md border border-rule bg-sheet py-1 shadow-menu",
            placement === "bottom" ? "top-full mt-1" : "bottom-full mb-1",
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                item.onSelect();
              }}
              className={cx(
                "block w-full px-4 py-2.5 text-left text-sm transition-colors focus:outline-none disabled:opacity-50",
                item.danger ? "text-redline hover:bg-redline-soft focus:bg-redline-soft" : "text-ink hover:bg-paper focus:bg-paper",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* Overlays */

/** Locks page scroll, moves focus in, and puts it back where it was on close. */
function useOverlay(panel: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [panel]);
}

export function Drawer({ onClose, labelledBy, children, side = "right", className }: { onClose: () => void; labelledBy: string; children: ReactNode; side?: "right" | "left"; className?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  useOverlay(panel);
  return createPortal(
    <div
      className="fixed inset-0 z-40 print:hidden"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      {/* Click rather than mousedown, so a focused field blurs and saves before the drawer closes. */}
      <div className="fade-in absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cx("drawer-in absolute inset-y-0 flex w-full flex-col overflow-y-auto bg-sheet shadow-sheet focus:outline-none", side === "right" ? "right-0 max-w-2xl" : "left-0", className)}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Modal({ onClose, labelledBy, children, className }: { onClose: () => void; labelledBy: string; children: ReactNode; className?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  useOverlay(panel);
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="fade-in absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cx("drawer-in relative w-full max-w-sm rounded-lg border border-rule bg-sheet p-5 shadow-menu focus:outline-none", className)}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  question,
  detail,
  action,
  busyAction = "Working…",
  onConfirm,
  onCancel,
}: {
  question: string;
  detail?: string;
  /** The verb on the danger button, e.g. "Remove". */
  action: string;
  busyAction?: string;
  onConfirm: () => Promise<unknown>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  return (
    <Modal onClose={busy ? () => {} : onCancel} labelledBy={titleId}>
      <h2 id={titleId} className="font-semibold">
        {question}
      </h2>
      {detail && <p className="mt-1 text-sm text-pencil">{detail}</p>}
      {error && (
        <div className="mt-3">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <Button autoFocus onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await onConfirm();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Something went wrong");
              setBusy(false);
            }
          }}
        >
          {busy ? busyAction : action}
        </Button>
      </div>
    </Modal>
  );
}

/* More form controls */

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(inputBase, boxed, "min-h-24 resize-y leading-relaxed aria-invalid:border-redline", className)} {...props} />;
}

/** Label, control, then either the error or a hint. Pass the control's id as `htmlFor`; it gets `${htmlFor}-note` for aria-describedby. */
export function FormField({ label, htmlFor, hint, error, optional, children }: { label: string; htmlFor: string; hint?: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
        {optional && <span className="ml-1 font-normal text-pencil">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-note`} className="text-sm text-redline">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-note`} className="text-xs text-pencil">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function Checkbox({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (checked: boolean) => void; label: ReactNode; description?: string; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start gap-2.5">
      <span className="relative mt-0.5 inline-flex size-4 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-describedby={description ? `${id}-d` : undefined}
          onChange={(e) => onChange(e.target.checked)}
          className="peer tap size-4 cursor-pointer appearance-none rounded-sm border border-rule bg-sheet transition-colors checked:border-ink checked:bg-ink hover:border-pencil disabled:cursor-default disabled:opacity-50"
        />
        <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden text-sheet peer-checked:block">
          <path d="m4.5 8.2 2.3 2.3 4.7-4.9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <label htmlFor={id} className="cursor-pointer text-sm">
        {label}
        {description && (
          <span id={`${id}-d`} className="block text-xs text-pencil">
            {description}
          </span>
        )}
      </label>
    </div>
  );
}

export interface RadioOption extends Option {
  description?: string;
  adornment?: ReactNode;
}

/** Native radios styled as pills, or as cards when the options need a sentence each. */
export function RadioGroup({ legend, name, options, value, onChange, layout = "pills" }: { legend: string; name: string; options: RadioOption[]; value: string; onChange: (value: string) => void; layout?: "pills" | "cards" }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className={layout === "cards" ? "grid gap-2 sm:grid-cols-3" : "flex flex-wrap gap-2"}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <label
              key={o.value}
              className={cx(
                "tap cursor-pointer rounded-md border bg-sheet text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink",
                layout === "cards" ? "block px-3 py-2.5" : "inline-flex items-center gap-1.5 px-3 py-1.5",
                active ? "border-ink font-medium text-ink" : "border-rule text-ink-soft hover:border-pencil",
              )}
            >
              <input type="radio" name={name} value={o.value} checked={active} onChange={() => onChange(o.value)} className="sr-only" />
              {o.adornment}
              {layout === "cards" ? (
                <>
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={cx("size-2 rounded-full border", active ? "border-ink bg-ink" : "border-faint")} />
                    {o.label}
                  </span>
                  {o.description && <span className="mt-0.5 block text-xs font-normal text-pencil">{o.description}</span>}
                </>
              ) : (
                o.label
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (checked: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer text-sm">
        <span className="font-medium">{label}</span>
        {description && (
          <span id={`${id}-d`} className="block text-xs text-pencil">
            {description}
          </span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-d` : undefined}
        onClick={() => onChange(!checked)}
        className={cx("tap relative inline-flex h-5 w-9 shrink-0 rounded-md border transition-colors", checked ? "border-ink bg-ink" : "border-rule bg-paper-deep")}
      >
        <span aria-hidden="true" className={cx("absolute top-0.5 left-0.5 size-3.5 rounded-sm bg-sheet transition-transform motion-reduce:transition-none", checked && "translate-x-4")} />
      </button>
    </div>
  );
}

/** Saves on blur or Enter, never on each keystroke, so typing a year can pass through invalid dates. */
export function DateInput({ value, onSave, label, min }: { value: string; onSave: (value: string) => void; label: string; min?: string }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value && (draft === "" || !Number.isNaN(Date.parse(draft)))) onSave(draft);
  };
  return (
    <Input
      type="date"
      aria-label={label}
      value={draft}
      min={min}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className="num"
    />
  );
}

export function PriorityBadge({ priority, showNormal = false }: { priority: Priority; showNormal?: boolean }) {
  if (priority === "urgent") return <span className="rounded-sm bg-redline px-1.5 py-0.5 text-badge font-semibold text-sheet">Urgent</span>;
  if (priority === "high") return <span className="rounded-sm bg-redline-soft px-1.5 py-0.5 text-badge font-semibold text-redline">High</span>;
  if (priority === "low") return <span className="text-badge font-semibold text-faint">Low</span>;
  return showNormal ? <span className="rounded-sm bg-paper px-1.5 py-0.5 text-badge font-semibold text-pencil">Normal</span> : null;
}

export function EmptyAvatar({ size = 24 }: { size?: 20 | 24 | 32 }) {
  return <span aria-hidden="true" className={cx("inline-block shrink-0 rounded-full border border-dashed border-faint", size === 32 ? "size-8" : size === 24 ? "size-6" : "size-5")} />;
}

export function Banner({ children, onDismiss }: { children: ReactNode; onDismiss?: () => void }) {
  return (
    <div className="flex items-center gap-3 border-b border-rule bg-paper px-4 py-2 text-sm md:px-8">
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button type="button" aria-label="Dismiss" onClick={onDismiss} className="tap rounded-md px-1.5 text-base leading-none text-pencil hover:bg-paper-deep hover:text-ink">
          ×
        </button>
      )}
    </div>
  );
}

export const linkClass = "font-medium text-ink underline decoration-rule underline-offset-2 hover:decoration-ink";
