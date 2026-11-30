import { useId, useState, type ReactNode } from "react";
import { useStore } from "../data/store";
import { CURRENT_USER_ID } from "../data/seed";
import { ROLE_LABEL, STATUS_LABEL, type Role, type User } from "../data/types";
import { IconShield, StatusMark, TeamTile } from "../components/icons";
import { Avatar, Button, ConfirmDialog, Drawer, EmptyState, InlineText, Menu, SaveState, Select, SeverityBadge, type MenuItem } from "../components/ui";
import { daysSince, formatDate, formatTime, isEmail, relativeTime } from "../lib/format";
import { useSaveState } from "../lib/hooks";

const ROLE_OPTIONS = (["admin", "member", "viewer"] as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }));

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="pt-1.5 text-pencil">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </>
  );
}

export function UserDrawer({ userId, onClose }: { userId: string; onClose: () => void }) {
  const { state, actions } = useStore();
  const save = useSaveState();
  const [confirmRemove, setConfirmRemove] = useState(false);
  const titleId = useId();
  const user = state.users.find((u) => u.id === userId);

  if (!user) {
    return (
      <Drawer onClose={onClose} labelledBy={titleId}>
        <div className="px-6 py-5">
          <h2 id={titleId} className="sr-only">
            User not found
          </h2>
          <EmptyState title="This person isn’t here any more" action={<Button onClick={onClose}>Back to users</Button>}>
            They may have been removed from the workspace. Their past activity is still in the audit log.
          </EmptyState>
        </div>
      </Drawer>
    );
  }

  const isMe = user.id === CURRENT_USER_ID;
  const isOwner = user.role === "owner";
  const update = (patch: Partial<User>) => save.run(() => actions.updateUser(user.id, patch));
  const team = state.teams.find((t) => t.id === user.teamId);
  const needs2fa = !user.twoFactor && (state.settings.require2fa === "everyone" || (state.settings.require2fa === "admins" && (user.role === "admin" || isOwner)));
  const activity = state.events.filter((e) => e.targetId === user.id || e.actorId === user.id).slice(0, 8);
  const nameOf = (id: string) => state.users.find((u) => u.id === id)?.name ?? "Someone";

  const menu: MenuItem[] = [];
  if (user.status === "invited") menu.push({ label: "Resend invite", onSelect: () => save.run(() => actions.resendInvite(user.id)) });
  if (user.status === "active" && !isMe && !isOwner) menu.push({ label: "Suspend access", onSelect: () => update({ status: "suspended" }) });
  if (user.status === "suspended") menu.push({ label: "Reactivate", onSelect: () => update({ status: "active" }) });
  if (!isMe && !isOwner) menu.push({ label: user.status === "invited" ? "Cancel invite" : "Remove from workspace", danger: true, onSelect: () => setConfirmRemove(true) });

  return (
    <Drawer onClose={onClose} labelledBy={titleId}>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-rule-soft bg-sheet/85 px-6 py-3 backdrop-blur">
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-xs text-pencil">
          <button type="button" onClick={onClose} className="hover:text-ink hover:underline">
            Users
          </button>
          <span aria-hidden="true"> / </span>
          <span className="text-ink">{user.name}</span>
        </nav>
        <SaveState status={save.status} error={save.error} />
        {menu.length > 0 && <Menu label={`Actions for ${user.name}`} items={menu} />}
        <Button variant="ghost" aria-label="Close" onClick={onClose} className="px-2 text-base leading-none">
          ×
        </Button>
      </header>

      <div className="space-y-6 px-6 py-5">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size={32} />
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="sr-only">
              {user.name}
            </h2>
            <InlineText
              ghost
              label="Name"
              value={user.name}
              validate={(v) => (v ? null : "Give them a name")}
              onSave={(name) => update({ name })}
              className="-ml-3 text-2xl font-bold tracking-tight font-stretch-semi-expanded"
            />
          </div>
        </div>

        <dl className="grid grid-cols-[110px_minmax(0,1fr)] items-start gap-x-4 gap-y-2.5 rounded-lg bg-paper/60 p-4 text-sm">
          <Field label="Status">
            <span className="flex items-center gap-1.5 py-1.5">
              <StatusMark status={user.status} />
              {STATUS_LABEL[user.status]}
              {user.status === "invited" && user.invitedAt && (
                <span className={daysSince(user.invitedAt) > 7 ? "font-medium text-redline" : "text-pencil"}>· sent {relativeTime(user.invitedAt)}</span>
              )}
            </span>
          </Field>
          <Field label="Email">
            <InlineText
              type="email"
              label="Email"
              value={user.email}
              validate={(v) => (isEmail(v) ? null : "That doesn’t look like an email address")}
              onSave={(email) => update({ email })}
            />
          </Field>
          <Field label="Role">
            <Select
              label="Role"
              disabled={isOwner}
              value={user.role}
              options={isOwner ? [{ value: "owner", label: "Owner" }] : ROLE_OPTIONS}
              onChange={(role) => update({ role: role as Role })}
              className="max-w-56"
            />
          </Field>
          <Field label="Team">
            <Select
              label="Team"
              value={user.teamId ?? ""}
              icon={team ? <TeamTile color={team.color} /> : undefined}
              options={[{ value: "", label: "No team" }, ...state.teams.map((t) => ({ value: t.id, label: t.name }))]}
              onChange={(teamId) => update({ teamId: teamId || null })}
              className="max-w-56"
            />
          </Field>
          <Field label="Two-factor">
            <span className="flex items-center gap-1.5 py-1.5">
              <IconShield className={user.twoFactor ? "text-cat-green" : needs2fa ? "text-redline" : "text-pencil"} />
              {user.twoFactor ? "On" : <span className={needs2fa ? "font-medium text-redline" : ""}>{needs2fa ? "Off, and it’s required" : "Off"}</span>}
            </span>
          </Field>
          <Field label="Last active">
            <span className="num block py-1.5">{relativeTime(user.lastActiveAt)}</span>
          </Field>
          <Field label={user.status === "invited" ? "Invited" : "Joined"}>
            <span className="num block py-1.5">{formatDate(user.joinedAt)}</span>
          </Field>
        </dl>

        <section>
          <h3 className="mb-2 text-sm font-semibold">Recent activity</h3>
          {activity.length === 0 ? (
            <p className="text-sm text-pencil">Nothing yet. Changes by or to {user.name.split(" ")[0]} will show up here.</p>
          ) : (
            <ol className="divide-y divide-rule-soft rounded-lg border border-rule">
              {activity.map((e) => (
                <li key={e.id} className="flex items-start gap-3 px-4 py-2.5 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{e.actorId === user.id ? user.name : nameOf(e.actorId)}</span> <span className="text-ink-soft">{e.action}</span>
                    <span className="num block text-xs text-pencil">
                      {formatDate(e.at)}, {formatTime(e.at)}
                    </span>
                  </span>
                  <SeverityBadge severity={e.severity} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {confirmRemove && (
        <ConfirmDialog
          question={user.status === "invited" ? `Cancel ${user.name}’s invite?` : `Remove ${user.name}?`}
          detail={
            user.status === "invited"
              ? "The link in their email stops working. You can invite them again later."
              : "They lose access right away. Their past activity stays in the audit log."
          }
          action={user.status === "invited" ? "Cancel invite" : "Remove"}
          busyAction={user.status === "invited" ? "Cancelling…" : "Removing…"}
          onCancel={() => setConfirmRemove(false)}
          onConfirm={async () => {
            await actions.removeUser(user.id);
            onClose();
          }}
        />
      )}
    </Drawer>
  );
}
