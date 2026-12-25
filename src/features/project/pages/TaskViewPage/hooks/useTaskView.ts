import { useLocation } from "react-router";
import {
  pages,
  request,
  type Task,
  type Worklog,
} from "../../../../workspaces/model/tracker";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { pathFor, save, type ProjectData } from "../../../model/api";
import { useCallback, useMemo, useState } from "react";
import { useLoad } from "../../../hooks/useLoad";
import { duration, formatDate } from "../../../model/format";
import { useTranslation } from "react-i18next";

interface useTaskViewProps {
  task: Task;
  data: ProjectData;
  refresh: () => void;
  close: () => void;
}

export const useTaskView = ({
  task,
  data,
  refresh,
  close,
}: useTaskViewProps) => {
  const { t } = useTranslation();
  const label = useTrackerLabel();
  const location = useLocation();

  const [deleting, setDeleting] = useState(false);
  const [savingPriority, setSavingPriority] = useState(false);
  const [priorityError, setPriorityError] = useState("");

  const url = `${pathFor(data.project.id)}/tasks/${task.id}`;

  const returnTo = useMemo(() => {
    const search = new URLSearchParams(location.search);
    search.delete("dialog");
    search.delete("task");

    return location.pathname + (search.size ? `?${search}` : "");
  }, [location.pathname, location.search]);

  const logs = useLoad(
    useCallback(
      (signal) => pages<Worklog>(`${url}/worklogs`, signal),
      [url, task],
    ),
  );

  const spent = useMemo(
    () =>
      logs.value?.reduce((total, entry) => total + entry.time_spent_seconds, 0),
    [logs.value],
  );

  const getFieldLabel = useCallback(
    (items: ProjectData["priorities"], id: number) =>
      label(items.find((i: any) => i.id === id)?.name),
    [label],
  );
  const updatePriority = async (priority_id: number) => {
    setSavingPriority(true);
    setPriorityError("");
    try {
      const { title, description, module_id, estimate_seconds, due_date } =
        await request<Task>(url);
      await save(url, "PUT", {
        title,
        description,
        module_id,
        estimate_seconds,
        due_date,
        priority_id,
      });
      refresh();
    } catch (error) {
      setPriorityError(error instanceof Error ? error.message : String(error));
    } finally {
      setSavingPriority(false);
    }
  };

  const deleteTask = async () => {
    await save(url, "DELETE");
    refresh();
    close();
  };

  const detailFields = useMemo(
    () => [
      {
        name: t("typeTask"),
        value: getFieldLabel(data.types, task.task_type_id),
      },
      { name: t("deadline"), value: formatDate(task.due_date) },
      { name: t("project"), value: data.project.name },
      {
        name: t("module"),
        value: data.modules.find((m: any) => m.id === task.module_id)?.name,
      },
      { name: t("creationDate"), value: formatDate(task.created_at) },
    ],
    [t, getFieldLabel, data, task],
  );

  const currentStatusName = getFieldLabel(data.statuses, task.status_id);
  const currentPrioritySlug = data.priorities
    .find((p: any) => p.id === task.priority_id)
    ?.name.toLowerCase();

  return {
    state: {
      deleting,
      savingPriority,
      priorityError,
      returnTo,
      logs,
      spentLabel: spent == null ? "—" : duration(spent),
      estimateLabel:
        task.estimate_seconds == null ? "—" : duration(task.estimate_seconds),
      detailFields,
      currentStatusName,
      currentPrioritySlug,
    },
    functions: {
      setDeleting,
      updatePriority,
      deleteTask,
    },
  };
};
