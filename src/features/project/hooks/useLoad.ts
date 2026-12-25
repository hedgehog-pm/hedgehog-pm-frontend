import { useEffect, useState } from "react";

export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{
    value?: T;
    error?: string;
    pending: boolean;
  }>({ pending: true });
  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, error: undefined, pending: true }));
    load(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setState({ value, pending: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState((previous) => ({
            ...previous,
            error: String(error.message || error),
            pending: false,
          }));
      });
    return () => controller.abort();
  }, [load, revision]);
  return {
    ...state,
    replace: (value: T) => setState({ value, pending: false }),
    refresh: () => setRevision((n) => n + 1),
  };
}
