import { useId, useState, type FormEvent } from "react";
import { useStore } from "../data/store";
import { DOMAIN } from "../data/seed";
import { ROLE_LABEL, type Role } from "../data/types";
import { Button, ErrorBox, Input, Modal, Select } from "../components/ui";
import { isEmail } from "../lib/format";

/** Inviting sends an email, so this form keeps an explicit Send button rather than saving as you type. */
export function InviteDialog({ onClose, onInvited, defaultTeam }: { onClose: () => void; onInvited: (id: string) => void; defaultTeam?: string | null }) {
  const { state, actions } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [teamId, setTeamId] = useState(defaultTeam ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const titleId = useId();
  const nameId = useId();
  const emailId = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!isEmail(address)) return setError("Enter an email address to send the invite to.");
    if (state.users.some((u) => u.email === address)) return setError(`${address} is already in this workspace.`);
    setBusy(true);
    setError(null);
    try {
      const id = await actions.inviteUser({ name, email: address, role, teamId: teamId || null });
      onInvited(id);
    } catch {
      setError("Couldn’t send it. Try again in a moment.");
      setBusy(false);
    }
  };

  return (
    <Modal onClose={busy ? () => {} : onClose} labelledBy={titleId} className="max-w-md">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div>
          <h2 id={titleId} className="text-lg font-semibold font-stretch-semi-expanded">
            Invite someone
          </h2>
          <p className="mt-0.5 text-sm text-pencil">They’ll get an email with a link to join.</p>
        </div>

        {error && <ErrorBox>{error}</ErrorBox>}

        <div className="space-y-1">
          <label htmlFor={emailId} className="text-xs text-pencil">
            Email
          </label>
          <Input id={emailId} type="email" autoFocus autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={`name@${DOMAIN}`} />
        </div>
        <div className="space-y-1">
          <label htmlFor={nameId} className="text-xs text-pencil">
            Name <span className="text-pencil">(optional)</span>
          </label>
          <Input id={nameId} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-xs text-pencil">Role</span>
            <Select label="Role" value={role} onChange={(r) => setRole(r as Role)} options={(["admin", "member", "viewer"] as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
          </div>
          <div className="space-y-1">
            <span className="text-xs text-pencil">Team</span>
            <Select label="Team" value={teamId} onChange={setTeamId} options={[{ value: "", label: "No team" }, ...state.teams.map((t) => ({ value: t.id, label: t.name }))]} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Sending…" : "Send invite"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
