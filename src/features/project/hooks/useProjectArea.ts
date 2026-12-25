import { useCallback, useEffect, useMemo } from "react";
import { useLoad } from "./useLoad";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { projectData } from "../model/api";
import { TrackerError } from "../../workspaces/model/tracker";
import { recentProjectKey } from "../ProjectRedirect";

interface useProjectAreaProps {
  id: number;
  fullId?: number;
  workspace: string;
}

export const useProjectArea = ({
  id,
  fullId,
  workspace,
}: useProjectAreaProps) => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();

  const base = `${workspace}/projects/${id}`;

  const load = useLoad(
    useCallback(
      async (signal) => {
        try {
          return await projectData(id, signal);
        } catch (error) {
          if (signal.aborted) throw error;
          throw new Error(
            error instanceof TrackerError && error.statusCode === 404
              ? "Проект не найден."
              : "Не удалось загрузить проект. Проверьте подключение к Tracker.",
            { cause: error },
          );
        }
      },
      [id],
    ),
  );

  const data = load.value;

  useEffect(() => {
    if (data) sessionStorage.setItem(recentProjectKey, base);
  }, [base, data]);

  const modal = params.get("dialog");
  const taskId = fullId || Number(params.get("task"));
  const task = useMemo(
    () => data?.tasks.find((t) => t.id === taskId),
    [data?.tasks, taskId],
  );

  const showDialog = useCallback(
    (dialog: string, targetTaskId?: number) => {
      const next = new URLSearchParams(params);
      next.set("dialog", dialog);
      if (targetTaskId) next.set("task", String(targetTaskId));
      else next.delete("task");

      if (modal === "preview") next.set("from", "preview");
      setParams(next, { state });
    },
    [params, modal, setParams, state],
  );

  const closeDialog = useCallback(() => {
    const next = new URLSearchParams(params);
    if (next.get("from") === "preview") {
      next.set("dialog", "preview");
    } else {
      next.delete("dialog");
      next.delete("task");
    }
    next.delete("from");
    setParams(next, { replace: true, state });
  }, [params, setParams, state]);

  const closeFullTask = useCallback(() => {
    const target =
      typeof state?.returnTo === "string" &&
      state.returnTo.startsWith(`${workspace}/`)
        ? state.returnTo
        : `${base}/list`;
    navigate(target);
  }, [state?.returnTo, workspace, base, navigate]);

  return {
    state: {
      base,
      data,
      loadError: load.error,
      modal,
      taskId,
      task,
    },
    functions: {
      refresh: load.refresh,
      showDialog,
      closeDialog,
      closeFullTask,
    },
  };
};
  