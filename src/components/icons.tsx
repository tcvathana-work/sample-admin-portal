import type { CatColor, Severity, TaskStatus, UserStatus } from "../data/types";
import { STATUS_COLOR, TASK_STATUSES } from "../data/types";

type IconProps = { className?: string };

const stroke = (size: 12 | 16) => ({
  width: size,
  height: size,
  viewBox: `0 0 ${size} ${size}`,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const IconOverview = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
    <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
    <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
    <path d="M9 11.25h4.5M11.25 9v4.5" />
  </svg>
);

export const IconUsers = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <circle cx="8" cy="5.5" r="2.5" />
    <path d="M3 13.5c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" />
  </svg>
);

export const IconTeams = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <circle cx="6" cy="6" r="2.2" />
    <circle cx="11.3" cy="6.6" r="1.7" />
    <path d="M1.8 13c.5-2.3 2.1-3.6 4.2-3.6s3.7 1.3 4.2 3.6M10.8 9.7c1.8 0 3 1 3.5 2.9" />
  </svg>
);

export const IconAudit = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <rect x="3" y="2" width="10" height="12" rx="1.5" />
    <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" />
  </svg>
);

export const IconSettings = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="M2.5 4.5h6.5M12 4.5h1.5M2.5 11.5h1.5M7 11.5h6.5" />
    <circle cx="10.5" cy="4.5" r="1.5" />
    <circle cx="5.5" cy="11.5" r="1.5" />
  </svg>
);

export const IconSearch = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <circle cx="7" cy="7" r="4" />
    <path d="m10 10 3.5 3.5" />
  </svg>
);

export const IconMenu = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
  </svg>
);

export const IconPrint = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="M4.5 6V2.5h7V6M4.5 11.5h-2V6h11v5.5h-2" />
    <path d="M4.5 9.5h7v4h-7z" />
  </svg>
);

export const IconShield = ({ className }: IconProps) => (
  <svg {...stroke(12)} className={className}>
    <path d="M6 1.5 2.5 3v2.8c0 2.2 1.5 3.8 3.5 4.7 2-.9 3.5-2.5 3.5-4.7V3z" />
  </svg>
);

export const IconChevron = ({ className }: IconProps) => (
  <svg {...stroke(12)} className={className}>
    <path d="m3.5 4.75 2.5 2.5 2.5-2.5" />
  </svg>
);

export const IconSort = ({ className, dir }: IconProps & { dir: "asc" | "desc" | null }) => (
  <svg {...stroke(12)} className={className}>
    {dir === null ? (
      <path d="m4 4.5 2-2 2 2M4 7.5l2 2 2-2" opacity="0.5" />
    ) : dir === "asc" ? (
      <path d="M6 9.5v-7M3.5 5 6 2.5 8.5 5" />
    ) : (
      <path d="M6 2.5v7M3.5 7 6 9.5 8.5 7" />
    )}
  </svg>
);

export function Logo({ className }: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="var(--color-ink)" />
      <rect x="7" y="15" width="18" height="7" rx="2" fill="var(--color-mark)" />
      <path d="M8 10.5h16M8 18.5h16M8 24h10" stroke="var(--color-sheet)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Account status as a progress mark: filled with a check, half filled, or struck through. */
export function StatusMark({ status, className }: { status: UserStatus; className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={className} style={{ color: `var(--color-cat-${STATUS_COLOR[status]})` }}>
      {status === "active" && (
        <>
          <circle cx="6" cy="6" r="5" fill="currentColor" />
          <path d="m3.7 6.1 1.5 1.5 3.1-3.2" fill="none" stroke="var(--color-sheet)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {status === "invited" && (
        <>
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M6 1.4a4.6 4.6 0 0 1 0 9.2z" fill="currentColor" />
        </>
      )}
      {status === "suspended" && (
        <>
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="m2.9 9.1 6.2-6.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Teams are groups, so they get a filled tile in their colour. */
export function TeamTile({ color, size = 12 }: { color: CatColor; size?: 12 | 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="10" height="10" rx="2.5" fill={`var(--color-cat-${color})`} />
    </svg>
  );
}

export function SeverityGlyph({ severity }: { severity: Severity }) {
  if (severity === "critical")
    return (
      <svg {...stroke(12)} strokeWidth={1.6}>
        <path d="M6 3v3.5M6 8.75v.01" />
      </svg>
    );
  return (
    <svg {...stroke(12)}>
      <path d="M6 1.8 10.6 10H1.4z" />
    </svg>
  );
}

export const IconSwatch = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="M8 2.5a5.5 5.5 0 1 0 0 11c.9 0 1.3-.6 1.1-1.3-.3-.9.2-1.7 1.2-1.7h1.4c1 0 1.8-.8 1.8-1.8C13.5 5 11 2.5 8 2.5" />
    <circle cx="5.4" cy="7.2" r=".6" fill="currentColor" />
    <circle cx="7.8" cy="5.3" r=".6" fill="currentColor" />
    <circle cx="10.4" cy="6.3" r=".6" fill="currentColor" />
  </svg>
);

export const IconComponents = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="m8 1.8 2.4 2.4L8 6.6 5.6 4.2zM8 9.4l2.4 2.4L8 14.2l-2.4-2.4zM4.2 5.6l2.4 2.4-2.4 2.4L1.8 8zM11.8 5.6 14.2 8l-2.4 2.4L9.4 8z" />
  </svg>
);

export const IconForm = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <rect x="2.5" y="2.5" width="11" height="3.5" rx="1" />
    <rect x="2.5" y="8.5" width="3" height="3" rx=".8" />
    <path d="m3.2 10 .7.7 1.1-1.2M7.5 10h6" />
  </svg>
);

export const IconBoard = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <rect x="2" y="2.5" width="3.5" height="11" rx="1" />
    <rect x="6.25" y="2.5" width="3.5" height="7.5" rx="1" />
    <rect x="10.5" y="2.5" width="3.5" height="9" rx="1" />
  </svg>
);

export const IconTimeline = ({ className }: IconProps) => (
  <svg {...stroke(16)} className={className}>
    <path d="M2 3.5h6M5 8h7M8 12.5h6" strokeWidth="2" />
  </svg>
);

/** Work progress: empty, half, three-quarters, then filled with a check. */
export function TaskMark({ status, className }: { status: TaskStatus; className?: string }) {
  const color = TASK_STATUSES.find((s) => s.id === status)!.color;
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={className} style={{ color: `var(--color-cat-${color})` }}>
      {status === "done" ? (
        <>
          <circle cx="6" cy="6" r="5" fill="currentColor" />
          <path d="m3.7 6.1 1.5 1.5 3.1-3.2" fill="none" stroke="var(--color-sheet)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
          {status === "doing" && <path d="M6 1.4a4.6 4.6 0 0 1 0 9.2z" fill="currentColor" />}
          {status === "review" && <path d="M6 6V1.4a4.6 4.6 0 1 1-4.6 4.6z" fill="currentColor" />}
        </>
      )}
    </svg>
  );
}
