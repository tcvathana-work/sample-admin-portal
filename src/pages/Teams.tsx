import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useStore } from "../data/store";
import type { Team } from "../data/types";
import { TeamTile } from "../components/icons";
import { AvatarStack, ConfirmDialog, EmptyState, ErrorBox, Input, Loading, Menu, NumChip, Page, PageHeader } from "../components/ui";
import { plural } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";

function AddTeam() {
  const { state, actions } = useStore();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const value = name.trim();
        if (!value) return;
        if (state.teams.some((t) => t.name.toLowerCase() === value.toLowerCase())) return setError(`There’s already a team called “${value}”.`);
        setBusy(true);
        setError(null);
        try {
          await actions.addTeam(value);
          setName("");
        } catch {
          setError("Something went wrong");
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-2"
    >
      <Input ghost aria-label="New team name" placeholder={busy ? "Adding…" : "+ Add team"} value={name} disabled={busy} onChange={(e) => setName(e.target.value)} />
      {error && <ErrorBox>{error}</ErrorBox>}
    </form>
  );
}

export default function Teams() {
  const { state, ready, actions } = useStore();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<Team | null>(null);
  useDocumentTitle("Teams");

  const members = (id: string) => state.users.filter((u) => u.teamId === id);
  const deletingCount = deleting ? members(deleting.id).length : 0;

  return (
    <Page>
      <PageHeader title="Teams" description="Group people so it’s easy to see who works on what." />

      <div className="mt-6 rounded-xl bg-paper p-3">
        {!ready ? (
          <Loading />
        ) : (
          <>
            {state.teams.length === 0 && (
              <div className="mb-3 bg-sheet">
                <EmptyState title="No teams yet">Teams you add will show up here. Type a name below and press Enter.</EmptyState>
              </div>
            )}
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {state.teams.map((t) => {
                const list = members(t.id);
                const admins = list.filter((u) => u.role === "admin" || u.role === "owner").length;
                return (
                  <li
                    key={t.id}
                    className="relative space-y-2 rounded-md border border-rule-soft bg-sheet p-3 transition-colors hover:border-rule"
                    style={{ boxShadow: `inset 3px 0 0 var(--color-cat-${t.color})` }}
                  >
                    <div className="flex items-start gap-2 pl-1">
                      <span className="pt-0.5">
                        <TeamTile color={t.color} size={16} />
                      </span>
                      <h2 className="min-w-0 flex-1 text-sm font-semibold">
                        <Link to={`/users?team=${t.id}`} className="after:absolute after:inset-0 after:rounded-md">
                          {t.name}
                        </Link>
                      </h2>
                      <div className="relative z-10 -my-1">
                        <Menu
                          label={`Actions for ${t.name}`}
                          items={[
                            { label: "View members", onSelect: () => navigate(`/users?team=${t.id}`) },
                            { label: "Delete team", danger: true, onSelect: () => setDeleting(t) },
                          ]}
                        />
                      </div>
                    </div>
                    <p className="pl-1 text-sm text-pencil">{t.description || "No description yet."}</p>
                    <div className="flex items-center justify-between pl-1 pt-1">
                      <span className="flex items-center gap-2 text-xs text-pencil">
                        <NumChip label={plural(list.length, "person", "people")}>{list.length}</NumChip>
                        {admins > 0 ? plural(admins, "admin") : "No admins"}
                      </span>
                      <AvatarStack names={list.map((u) => u.name)} />
                    </div>
                  </li>
                );
              })}
              <li className="sm:col-span-1">
                <AddTeam />
              </li>
            </ul>
          </>
        )}
      </div>

      {deleting && (
        <ConfirmDialog
          question={`Delete ${deleting.name}?`}
          detail={deletingCount ? `Its ${plural(deletingCount, "member")} won’t be on a team any more. Nobody loses access.` : "Nobody is on this team, so nothing else changes."}
          action="Delete"
          busyAction="Deleting…"
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await actions.removeTeam(deleting.id);
            setDeleting(null);
          }}
        />
      )}
    </Page>
  );
}
