import { useId, useState } from "react";
import { IconPrint, StatusMark, TeamTile } from "../../components/icons";
import {
  Avatar,
  AvatarStack,
  Banner,
  Button,
  ConfirmDialog,
  Drawer,
  EmptyAvatar,
  EmptyState,
  ErrorBox,
  LabelChip,
  Loading,
  Menu,
  Modal,
  NumChip,
  Page,
  PageHeader,
  PriorityBadge,
  SaveState,
  Segmented,
  Select,
  SeverityBadge,
  Tabs,
  linkClass,
} from "../../components/ui";
import { useDocumentTitle, useSaveState } from "../../lib/hooks";
import { wait } from "../../lib/format";
import { Contents, Specimen, SpecimenLabel } from "./Specimen";

function SaveDemo() {
  const save = useSaveState();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => save.run(() => wait(700))}>Save something</Button>
      <Button
        variant="ghost"
        onClick={() =>
          save.run(async () => {
            await wait(700);
            throw new Error("Couldn’t save. Check your connection and try again.");
          })
        }
      >
        Make it fail
      </Button>
      <SaveState status={save.status} error={save.error} />
    </div>
  );
}

function DrawerDemo({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const [team, setTeam] = useState("eng");
  return (
    <Drawer onClose={onClose} labelledBy={titleId}>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-rule-soft bg-sheet/85 px-6 py-3 backdrop-blur">
        <p className="min-w-0 flex-1 truncate text-xs text-pencil">
          Components / <span className="text-ink">Drawer</span>
        </p>
        <Menu label="Drawer actions" items={[{ label: "Copy link", onSelect: () => {} }, { label: "Delete", danger: true, onSelect: () => {} }]} />
        <Button variant="ghost" aria-label="Close" onClick={onClose} className="px-2 text-base leading-none">
          ×
        </Button>
      </header>
      <div className="space-y-6 px-6 py-5">
        <h2 id={titleId} className="text-2xl font-bold tracking-tight font-stretch-semi-expanded">
          A detail view
        </h2>
        <dl className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 rounded-lg bg-paper/60 p-4 text-sm">
          <dt className="text-pencil">Status</dt>
          <dd className="flex items-center gap-1.5">
            <StatusMark status="active" /> Active
          </dd>
          <dt className="text-pencil">Team</dt>
          <dd>
            <Select
              label="Team"
              value={team}
              onChange={setTeam}
              className="max-w-56"
              options={[
                { value: "eng", label: "Engineering" },
                { value: "design", label: "Design" },
              ]}
            />
          </dd>
          <dt className="text-pencil">Owner</dt>
          <dd className="flex items-center gap-2">
            <Avatar name="Priya Raman" size={20} /> Priya Raman
          </dd>
        </dl>
        <p className="text-sm text-ink-soft">
          Drawers open from the right over a dimmed page. Escape or a click on the backdrop closes them, and their open state belongs in the URL so they can be linked to.
        </p>
      </div>
    </Drawer>
  );
}

export default function Components() {
  useDocumentTitle("Components");
  const [tab, setTab] = useState("board");
  const [zoom, setZoom] = useState("month");
  const [overlay, setOverlay] = useState<"modal" | "confirm" | "drawer" | null>(null);
  const [banner, setBanner] = useState(true);
  const [menuChoice, setMenuChoice] = useState<string | null>(null);
  const modalTitle = useId();

  return (
    <Page>
      <PageHeader title="Components" description="The core set every screen reuses before writing new markup." />
      <Contents
        items={[
          { id: "buttons", label: "Buttons" },
          { id: "badges", label: "Badges and chips" },
          { id: "avatars", label: "Avatars" },
          { id: "navigation", label: "Tabs and segments" },
          { id: "menus", label: "Menus" },
          { id: "feedback", label: "Feedback" },
          { id: "overlays", label: "Overlays" },
          { id: "empty", label: "Empty and loading" },
        ]}
      />

      <div className="mt-6 space-y-10">
        <Specimen id="buttons" title="Buttons" description="One primary per form or header. Danger buttons aren’t filled red, and they ask before acting.">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary">Primary</Button>
              <Button>Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" disabled>
                Disabled
              </Button>
              <Button disabled>Saving…</Button>
              <Button variant="ghost">
                <IconPrint /> With an icon
              </Button>
              <Button>+ Add</Button>
              <Button variant="ghost" aria-label="Close" className="px-2 text-base leading-none">
                ×
              </Button>
            </div>
          </div>
        </Specimen>

        <Specimen id="badges" title="Badges and chips" description="Severity and priority use the red pencil, strongest first. User-chosen colours appear as a dot on a neutral chip.">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <SpecimenLabel>Priority</SpecimenLabel>
              <div className="flex flex-wrap items-center gap-2">
                <PriorityBadge priority="urgent" />
                <PriorityBadge priority="high" />
                <PriorityBadge priority="normal" showNormal />
                <PriorityBadge priority="low" />
              </div>
            </div>
            <div>
              <SpecimenLabel>Severity</SpecimenLabel>
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity="critical" />
                <SeverityBadge severity="warning" />
                <SeverityBadge severity="info" showInfo />
              </div>
            </div>
            <div>
              <SpecimenLabel>Label chips</SpecimenLabel>
              <div className="flex flex-wrap items-center gap-2">
                <LabelChip color="red">Security</LabelChip>
                <LabelChip color="teal">Onboarding</LabelChip>
                <LabelChip color="amber">Billing</LabelChip>
              </div>
            </div>
            <div>
              <SpecimenLabel>Numeric chips and marks</SpecimenLabel>
              <div className="flex flex-wrap items-center gap-2">
                <NumChip>4</NumChip>
                <NumChip>128</NumChip>
                <span className="mark num px-1.5 text-badge font-semibold">3</span>
                <TeamTile color="violet" />
                <StatusMark status="invited" />
              </div>
            </div>
          </div>
        </Specimen>

        <Specimen id="avatars" title="Avatars" description="Initials on a muted colour picked from the name, with a sheet ring so stacks separate. An empty assignee is a dashed circle.">
          <div className="flex flex-wrap items-center gap-6">
            <span className="flex items-center gap-2">
              <Avatar name="Dana Okafor" size={20} />
              <Avatar name="Sam Whitfield" size={24} />
              <Avatar name="Priya Raman" size={32} />
            </span>
            <AvatarStack names={["Dana Okafor", "Sam Whitfield", "Priya Raman", "Leo Brandt", "Grace Liu", "Zara Ahmed"]} />
            <span className="flex items-center gap-2 text-sm text-pencil">
              <EmptyAvatar /> No one assigned
            </span>
          </div>
        </Specimen>

        <Specimen id="navigation" title="Tabs and segmented controls" description="Tabs switch views; the active one gets an ink underline and a highlighter swipe. Segmented controls pick a setting, with the active segment in ink.">
          <div className="space-y-6">
            <div className="border-b border-rule">
              <Tabs
                label="Views"
                value={tab}
                onChange={setTab}
                tabs={[
                  { id: "board", label: "Board", count: 12 },
                  { id: "table", label: "Table" },
                  { id: "timeline", label: "Timeline" },
                  { id: "summary", label: "Summary" },
                ]}
              />
            </div>
            <Segmented
              label="Zoom"
              value={zoom}
              onChange={setZoom}
              options={[
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
                { value: "quarter", label: "Quarter" },
              ]}
            />
          </div>
        </Specimen>

        <Specimen id="menus" title="Menus" description="A sheet surface with a hairline border and a soft shadow. Closes on Escape or a click outside; arrow keys move between rows.">
          <div className="flex items-center gap-4">
            <Menu
              label="More actions"
              items={[
                { label: "Rename", onSelect: () => setMenuChoice("Rename") },
                { label: "Duplicate", onSelect: () => setMenuChoice("Duplicate") },
                { label: "Archive", disabled: true, onSelect: () => {} },
                { label: "Delete", danger: true, onSelect: () => setMenuChoice("Delete") },
              ]}
            />
            <span role="status" className="text-sm text-pencil">
              {menuChoice ? `You picked “${menuChoice}”.` : "Open the ⋯ menu."}
            </span>
          </div>
        </Specimen>

        <Specimen id="feedback" title="Feedback" description="Show feedback where the change happened. No toasts." className="space-y-5 p-0">
          <div className="overflow-hidden rounded-t-lg">
            {banner ? (
              <Banner onDismiss={() => setBanner(false)}>
                Your trial ends in 6 days.{" "}
                <a href="#feedback" className={linkClass}>
                  Choose a plan
                </a>
              </Banner>
            ) : (
              <div className="border-b border-rule px-4 py-2 text-sm text-pencil md:px-8">
                Banner dismissed.{" "}
                <button type="button" className={linkClass} onClick={() => setBanner(true)}>
                  Show it again
                </button>
              </div>
            )}
          </div>
          <div className="grid gap-6 px-5 pb-5 sm:grid-cols-2">
            <div className="space-y-2">
              <SpecimenLabel>Error box</SpecimenLabel>
              <ErrorBox>Couldn’t send the invite. The address bounced.</ErrorBox>
              <SpecimenLabel>Inline error</SpecimenLabel>
              <p className="text-sm text-redline">That doesn’t look like an email address</p>
            </div>
            <div>
              <SpecimenLabel>Save state</SpecimenLabel>
              <SaveDemo />
            </div>
          </div>
        </Specimen>

        <Specimen id="overlays" title="Overlays" description="Modals and confirm dialogs sit on the drawer’s overlay. A confirm names the thing and says what will happen.">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setOverlay("drawer")}>Open a drawer</Button>
            <Button onClick={() => setOverlay("modal")}>Open a modal</Button>
            <Button variant="danger" onClick={() => setOverlay("confirm")}>
              Remove Sam…
            </Button>
          </div>
        </Specimen>

        <Specimen id="empty" title="Empty and loading states" description="Say what will appear here and how to start.">
          <div className="grid gap-4 sm:grid-cols-2">
            <EmptyState title="Nothing here yet" action={<Button>+ Add the first one</Button>}>
              Items you add will show up here.
            </EmptyState>
            <div className="rounded-lg border border-rule">
              <Loading />
            </div>
          </div>
        </Specimen>
      </div>

      {overlay === "drawer" && <DrawerDemo onClose={() => setOverlay(null)} />}
      {overlay === "modal" && (
        <Modal onClose={() => setOverlay(null)} labelledBy={modalTitle}>
          <h2 id={modalTitle} className="font-semibold">
            A small modal
          </h2>
          <p className="mt-1 text-sm text-pencil">For short, focused tasks. Escape or a click outside closes it.</p>
          <div className="mt-5 flex justify-end">
            <Button variant="primary" autoFocus onClick={() => setOverlay(null)}>
              Got it
            </Button>
          </div>
        </Modal>
      )}
      {overlay === "confirm" && (
        <ConfirmDialog
          question="Remove Sam Whitfield?"
          detail="Their items become unassigned. This is only a demo, so nothing changes."
          action="Remove"
          busyAction="Removing…"
          onCancel={() => setOverlay(null)}
          onConfirm={async () => {
            await wait(600);
            setOverlay(null);
          }}
        />
      )}
    </Page>
  );
}
