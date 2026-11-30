import { useCallback, useEffect, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/** Tracks one autosaving surface, for the quiet "Saving…" / "Saved" line. */
export function useSaveState() {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (save: () => Promise<unknown>) => {
    setStatus("saving");
    setError(null);
    try {
      await save();
      setStatus("saved");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : null);
    }
  }, []);

  return { status, error, run };
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Fernhill admin`;
  }, [title]);
}
