import { useId, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useStore } from "../data/store";
import { DOMAIN } from "../data/seed";
import { StatusMark } from "../components/icons";
import { Wordmark } from "../components/Shell";
import { Avatar, Button, ErrorBox, Input } from "../components/ui";
import { isEmail } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";

/** A small, static drawing of the users page for the showcase panel. */
function Sample() {
  const rows = [
    { name: "Priya Raman", role: "Admin", status: "active" as const },
    { name: "Yuki Tanaka", role: "Member", status: "invited" as const },
    { name: "Leo Brandt", role: "Member", status: "active" as const },
    { name: "Jonas Lindqvist", role: "Member", status: "suspended" as const },
  ];
  return (
    <div aria-hidden="true" className="w-full max-w-md -rotate-[1.2deg] rounded-xl border border-rule bg-sheet p-5 shadow-showcase">
      <p className="text-lg font-bold tracking-tight font-stretch-semi-expanded">Users</p>
      <p className="mt-0.5 text-sm text-pencil">
        <span className="mark-draw px-0.5 text-ink">2 invites need a nudge</span> this week
      </p>
      <ul className="mt-4 divide-y divide-rule-soft rounded-lg border border-rule">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2.5 px-3 py-2 text-sm">
            <Avatar name={r.name} />
            <span className="flex-1 font-medium">{r.name}</span>
            <span className="text-xs text-pencil">{r.role}</span>
            <StatusMark status={r.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SignIn() {
  const { state, actions } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(`dana@${DOMAIN}`);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  useDocumentTitle("Sign in");

  const from = (location.state as { from?: string } | null)?.from ?? "/";
  if (state.signedIn && !busy) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email.trim()) || !password) return setError("Enter your email and password to sign in.");
    setBusy(true);
    setError(null);
    try {
      await actions.signIn();
      navigate(from, { replace: true });
    } catch {
      setError("Couldn’t sign you in. Try again in a moment.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <section className="hidden flex-col justify-between gap-10 bg-paper p-10 lg:flex">
        <Wordmark />
        <div className="flex justify-center">
          <Sample />
        </div>
        <p className="max-w-sm text-lg font-semibold font-stretch-semi-expanded">Everyone who has access to your workspace, in one calm place.</p>
      </section>

      <main className="flex min-h-dvh items-center justify-center bg-sheet px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Wordmark />
          </div>
          <h1 className="text-2xl leading-tight font-bold tracking-tight font-stretch-semi-expanded">Sign in</h1>
          <p className="mt-1 text-sm text-pencil">This is a demo, so any password works.</p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {error && <ErrorBox>{error}</ErrorBox>}
            <div className="space-y-1">
              <label htmlFor={emailId} className="text-xs text-pencil">
                Work email
              </label>
              <Input id={emailId} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label htmlFor={passwordId} className="text-xs text-pencil">
                Password
              </label>
              <Input id={passwordId} type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            </div>
            <Button type="submit" variant="primary" disabled={busy} className="w-full">
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
