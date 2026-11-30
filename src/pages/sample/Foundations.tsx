import { useState, type ComponentType } from "react";
import type { CatColor } from "../../data/types";
import {
  IconAudit,
  IconBoard,
  IconComponents,
  IconForm,
  IconMenu,
  IconOverview,
  IconPrint,
  IconSearch,
  IconSettings,
  IconShield,
  IconSwatch,
  IconTeams,
  IconTimeline,
  IconUsers,
  StatusMark,
  TaskMark,
  TeamTile,
} from "../../components/icons";
import { Button, LabelChip, Page, PageHeader } from "../../components/ui";
import { useDocumentTitle } from "../../lib/hooks";
import { Contents, Specimen, SpecimenLabel } from "./Specimen";

const CORE: [token: string, hex: string, use: string][] = [
  ["paper", "#ECEEE9", "App background, sidebar, columns"],
  ["paper-deep", "#E1E4DD", "Hover and pressed states on paper"],
  ["sheet", "#FBFBF8", "Content surfaces, text on ink"],
  ["ink", "#1D2125", "Primary text and buttons, focus"],
  ["ink-soft", "#3A4046", "Primary hover, softer body text"],
  ["pencil", "#5E666D", "Labels, metadata, counts"],
  ["faint", "#8A9198", "Placeholders and receding text only"],
  ["rule", "#D4D8D0", "Borders and dividers"],
  ["rule-soft", "#E6E9E3", "Row dividers, resting card borders"],
  ["mark", "#F3D63A", "The highlighter"],
  ["mark-soft", "#FAEEA6", "Softer highlight, e.g. a drop target"],
  ["redline", "#C23A22", "Late, wrong or destructive"],
  ["redline-soft", "#F7E3DD", "Error boxes and danger hover"],
];

const SEMANTIC: [CatColor, string][] = [
  ["gray", "#6B737A"],
  ["blue", "#2F6FB3"],
  ["violet", "#6A52B8"],
  ["pink", "#B0457C"],
  ["red", "#B8402C"],
  ["amber", "#A8740C"],
  ["green", "#2F8150"],
  ["teal", "#23797A"],
];

const TYPE: [role: string, className: string, sample: string][] = [
  ["Wordmark", "text-[15px] font-extrabold tracking-tight font-stretch-expanded", "Fernhill"],
  ["Page title", "text-2xl font-bold leading-tight tracking-tight font-stretch-semi-expanded", "Everyone in the workspace"],
  ["Section heading", "text-lg font-semibold font-stretch-semi-expanded", "Recent activity"],
  ["Sub-heading", "text-sm font-semibold", "Two-factor"],
  ["Body / UI", "text-sm", "Changes save as you go, and a quiet note confirms it."],
  ["Metadata", "text-xs text-pencil", "Last active 2h ago · Engineering"],
  ["Badge", "text-badge font-semibold", "CRITICAL · 12"],
  ["Context line", "text-badge text-pencil font-stretch-semi-condensed", "Fernhill / Engineering"],
  ["Big number", "text-5xl font-bold tracking-tight font-stretch-semi-expanded num", "1,284"],
];

const RADII: [string, string][] = [
  ["rounded-sm", "Badges, chips, stat grids"],
  ["rounded-md", "Buttons, inputs, cards, menus"],
  ["rounded-lg", "Tables, lists, popovers"],
  ["rounded-xl", "Main sheet, board columns"],
  ["rounded-full", "Avatars and colour dots"],
];

const SHADOWS: [string, string][] = [
  ["shadow-menu", "Dropdowns and menus"],
  ["shadow-lift", "A dragged item"],
  ["shadow-showcase", "Illustrations"],
  ["shadow-sheet", "Drawers over the page"],
];

const ICONS: [string, ComponentType<{ className?: string }>][] = [
  ["Overview", IconOverview],
  ["Users", IconUsers],
  ["Teams", IconTeams],
  ["Audit", IconAudit],
  ["Settings", IconSettings],
  ["Search", IconSearch],
  ["Menu", IconMenu],
  ["Print", IconPrint],
  ["Shield", IconShield],
  ["Swatch", IconSwatch],
  ["Components", IconComponents],
  ["Form", IconForm],
  ["Board", IconBoard],
  ["Timeline", IconTimeline],
];

export default function Foundations() {
  useDocumentTitle("Foundations");
  const [replay, setReplay] = useState(0);

  return (
    <Page>
      <PageHeader title="Foundations" description="The materials every screen is made of: paper, sheet, graphite, highlighter and red pencil." />
      <Contents
        items={[
          { id: "colour", label: "Colour" },
          { id: "semantic", label: "Semantic set" },
          { id: "type", label: "Typography" },
          { id: "shape", label: "Shape and depth" },
          { id: "marks", label: "Highlighter" },
          { id: "icons", label: "Icons" },
        ]}
      />

      <div className="mt-6 space-y-10">
        <Specimen id="colour" title="Core palette" description="Mostly monochrome. Colour shows up only where it means something.">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {CORE.map(([token, hex, use]) => (
              <li key={token}>
                <div className="h-14 rounded-md border border-rule-soft" style={{ background: `var(--color-${token})` }} />
                <p className="mt-2 text-sm font-medium">{token}</p>
                <p className="num text-xs text-pencil">{hex}</p>
                <p className="text-xs text-pencil">{use}</p>
              </li>
            ))}
          </ul>
        </Specimen>

        <Specimen id="semantic" title="Semantic colour set" description="Eight fixed colours for anything people categorise. Show them as dots or swatches on neutral chips, never as big fills.">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {SEMANTIC.map(([name, hex]) => (
              <li key={name} className="space-y-2">
                <div className="flex h-12 items-center justify-center rounded-md" style={{ background: `var(--color-cat-${name})` }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-sheet">
                    <path d="m4.5 8.2 2.3 2.3 4.7-4.9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <LabelChip color={name}>{name}</LabelChip>
                  <span className="num text-xs text-pencil">{hex}</span>
                </div>
              </li>
            ))}
          </ul>
        </Specimen>

        <Specimen id="type" title="Typography" description="Archivo, with headings set slightly expanded like a drafting title block. text-sm is the body size.">
          <dl className="divide-y divide-rule-soft">
            {TYPE.map(([role, className, sample]) => (
              <div key={role} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-xs text-pencil">{role}</dt>
                <dd className={`min-w-0 truncate ${className}`}>{sample}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-3 border-t border-rule-soft pt-4 text-sm sm:grid-cols-3">
            <p>
              <span className="font-semibold">Group item</span> and <span className="font-medium">leaf item</span>
            </p>
            <p className="text-faint line-through">A done item recedes</p>
            <p>
              An <a href="#type" className="font-medium text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">inline link</a> in a sentence
            </p>
          </div>
        </Specimen>

        <Specimen id="shape" title="Shape and depth" description="Small radii, one per job. Only things that float get a shadow, tinted with ink.">
          <SpecimenLabel>Radius</SpecimenLabel>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {RADII.map(([token, use]) => (
              <li key={token}>
                <div className={`h-14 border border-rule bg-paper ${token === "rounded-full" ? "mx-auto w-14" : ""} ${token}`} />
                <p className="mt-2 text-sm font-medium">{token}</p>
                <p className="text-xs text-pencil">{use}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <SpecimenLabel>Elevation</SpecimenLabel>
            <ul className="grid grid-cols-2 gap-6 rounded-lg bg-paper p-6 sm:grid-cols-4">
              {SHADOWS.map(([token, use]) => (
                <li key={token} className={`rounded-md bg-sheet p-4 ${token} ${token === "shadow-lift" ? "rotate-[1.5deg]" : ""}`}>
                  <p className="text-sm font-medium">{token}</p>
                  <p className="text-xs text-pencil">{use}</p>
                </li>
              ))}
            </ul>
          </div>
        </Specimen>

        <Specimen id="marks" title="Highlighter marks" description="Yellow marks where you are and what needs you. A few times per screen, never as decoration.">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <SpecimenLabel>.mark — active nav, counts, today</SpecimenLabel>
              <p className="text-sm font-semibold">
                <span className="mark px-1">Users</span> <span className="mark num ml-2 px-1.5 text-badge">3</span>
              </p>
            </div>
            <div>
              <SpecimenLabel>.mark-under — the active tab</SpecimenLabel>
              <p className="inline-block border-b-2 border-ink pb-1.5 text-sm font-semibold">
                <span className="mark-under px-0.5">Invited</span>
              </p>
            </div>
            <div>
              <SpecimenLabel>.mark-draw — once per product</SpecimenLabel>
              <p className="text-sm">
                <span key={replay} className="mark-draw px-0.5 font-semibold">
                  2 invites need a nudge
                </span>
              </p>
              <Button variant="ghost" className="mt-2 -ml-3" onClick={() => setReplay((n) => n + 1)}>
                Replay
              </Button>
            </div>
          </div>
        </Specimen>

        <Specimen id="icons" title="Icons" description="Hand-drawn inline SVGs on a 12 or 16px grid. They take the colour of the text around them.">
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
            {ICONS.map(([name, Icon]) => (
              <li key={name} className="flex flex-col items-center gap-2 rounded-md border border-rule-soft px-2 py-3 text-ink-soft">
                <Icon />
                <span className="text-xs text-pencil">{name}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <SpecimenLabel>Account status</SpecimenLabel>
              <ul className="space-y-1.5 text-sm">
                {(["active", "invited", "suspended"] as const).map((s) => (
                  <li key={s} className="flex items-center gap-2 capitalize">
                    <StatusMark status={s} />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SpecimenLabel>Work progress</SpecimenLabel>
              <ul className="space-y-1.5 text-sm">
                {(
                  [
                    ["todo", "Not started"],
                    ["doing", "In progress"],
                    ["review", "In review"],
                    ["done", "Done"],
                  ] as const
                ).map(([s, label]) => (
                  <li key={s} className="flex items-center gap-2">
                    <TaskMark status={s} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SpecimenLabel>Groups get filled tiles</SpecimenLabel>
              <ul className="space-y-1.5 text-sm">
                {(["blue", "violet", "teal"] as const).map((c) => (
                  <li key={c} className="flex items-center gap-2 font-semibold">
                    <TeamTile color={c} />
                    {c === "blue" ? "Engineering" : c === "violet" ? "Design" : "Support"}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Specimen>
      </div>
    </Page>
  );
}
