import { useState, type ReactNode } from "react";
import { useStore } from "../data/store";
import type { Settings as SettingsShape } from "../data/types";
import { Button, ConfirmDialog, InlineText, Page, PageHeader, SaveState, SectionHeading, Select } from "../components/ui";
import { useDocumentTitle, useSaveState } from "../lib/hooks";

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-rule-soft px-4 py-3 last:border-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-pencil">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { state, actions } = useStore();
  const save = useSaveState();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  useDocumentTitle("Settings");

  const { settings } = state;
  const update = (patch: Partial<SettingsShape>) => save.run(() => actions.updateSettings(patch));

  return (
    <Page>
      <PageHeader title="Settings" description="Changes save as you go." actions={<SaveState status={save.status} error={save.error} />} />

      <div className="mt-6 max-w-3xl space-y-8">
        <section>
          <SectionHeading>Workspace</SectionHeading>
          <div className="rounded-lg border border-rule">
            <Row label="Name" hint="Shown in the sidebar and in invite emails.">
              <InlineText label="Workspace name" value={settings.workspaceName} validate={(v) => (v ? null : "Give the workspace a name")} onSave={(workspaceName) => update({ workspaceName })} />
            </Row>
            <Row label="Address" hint="Changing it breaks old links.">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <InlineText
                    label="Workspace address"
                    value={settings.workspaceSlug}
                    validate={(v) => (/^[a-z0-9-]{3,32}$/.test(v) ? null : "Use 3–32 lower-case letters, numbers or dashes")}
                    onSave={(workspaceSlug) => update({ workspaceSlug })}
                  />
                </div>
                <span className="shrink-0 text-sm text-pencil">.fernhill.app</span>
              </div>
            </Row>
          </div>
        </section>

        <section>
          <SectionHeading>Security</SectionHeading>
          <div className="rounded-lg border border-rule">
            <Row label="Require two-factor" hint="People it applies to are flagged until they turn it on.">
              <Select
                label="Require two-factor"
                value={settings.require2fa}
                onChange={(v) => update({ require2fa: v as SettingsShape["require2fa"] })}
                options={[
                  { value: "off", label: "Not required" },
                  { value: "admins", label: "Owners and admins" },
                  { value: "everyone", label: "Everyone" },
                ]}
                className="max-w-64"
              />
            </Row>
            <Row label="Session length" hint="How long people stay signed in.">
              <Select
                label="Session length"
                value={settings.sessionLength}
                onChange={(v) => update({ sessionLength: v as SettingsShape["sessionLength"] })}
                options={[
                  { value: "8h", label: "8 hours" },
                  { value: "24h", label: "24 hours" },
                  { value: "7d", label: "7 days" },
                  { value: "30d", label: "30 days" },
                ]}
                className="max-w-64"
              />
            </Row>
          </div>
        </section>

        <section>
          <SectionHeading>Sample data</SectionHeading>
          <div className="rounded-lg border border-rule">
            <Row label="Reset workspace" hint="Put every person, team, setting and log entry back to the sample data.">
              <div className="flex items-center gap-3">
                <Button variant="danger" onClick={() => setConfirmReset(true)}>
                  Reset workspace…
                </Button>
                {resetDone && (
                  <span role="status" className="text-xs text-pencil">
                    Done. Everything’s back to the sample data.
                  </span>
                )}
              </div>
            </Row>
          </div>
        </section>
      </div>

      {confirmReset && (
        <ConfirmDialog
          question={`Reset ${settings.workspaceName}?`}
          detail="Every change you’ve made here is thrown away, and the sample data comes back. This can’t be undone."
          action="Reset"
          busyAction="Resetting…"
          onCancel={() => setConfirmReset(false)}
          onConfirm={async () => {
            await actions.reset();
            setConfirmReset(false);
            setResetDone(true);
          }}
        />
      )}
    </Page>
  );
}
