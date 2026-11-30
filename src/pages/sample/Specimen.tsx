import type { ReactNode } from "react";
import { cx } from "../../components/ui";

/** One block on a sample UI page: a heading, a sentence on when to use it, then the live example. */
export function Specimen({ title, description, children, className, id }: { title: string; description?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-3">
      <div>
        <h2 className="text-lg font-semibold font-stretch-semi-expanded">{title}</h2>
        {description && <p className="mt-0.5 max-w-2xl text-sm text-pencil">{description}</p>}
      </div>
      <div className={cx("rounded-lg border border-rule p-5", className)}>{children}</div>
    </section>
  );
}

export function SpecimenLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-xs text-pencil">{children}</p>;
}

/** A page-local table of contents, so long sample pages are easy to jump around. */
export function Contents({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="no-scrollbar -mx-4 mt-5 flex gap-1 overflow-x-auto px-4 print:hidden">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className="tap shrink-0 rounded-md px-2.5 py-1 text-sm text-pencil transition-colors hover:bg-paper-deep hover:text-ink">
          {i.label}
        </a>
      ))}
    </nav>
  );
}
