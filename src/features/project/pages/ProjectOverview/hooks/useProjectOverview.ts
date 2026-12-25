import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { useTaskRows } from "../../../hooks/useTaskRows";
import { duration, formatDate } from "../../../model/format";
import { useProject } from "../../../model/context";
import { useText } from "../../../../workspaces/components/SectionUI";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { useLoad } from "../../../hooks/useLoad";
import { request } from "../../../../workspaces/model/tracker";
import { pathFor, type ProjectSummary } from "../../../model/api";

export type TaskTableRow = ReturnType<ReturnType<typeof useTaskRows>["row"]>;

const PAGE_SIZE = 10;

export const useProjectOverview = () => {
  const { data, local, base, openTask } = useProject();
  const { t } = useTranslation();
  const l = useText();
  const label = useTrackerLabel();

  const [page, setPage] = useState(1);

  const summary = useLoad(
    useCallback(
      (signal) =>
        request<ProjectSummary>(`${pathFor(data.project.id)}/summary`, {
          signal,
        }),
      [data.project.id],
    ),
  );

  const stats = summary.value;
  const description = local.projectNotes?.[data.project.id]?.description;

  const statusItems = useMemo(() => {
    const counts = new Map<number, number>();
    for (const task of data.tasks) {
      counts.set(task.status_id, (counts.get(task.status_id) ?? 0) + 1);
    }

    return data.statuses.map((status) => ({
      id: status.id,
      category: status.category,
      name: label(status.name),
      count: counts.get(status.id) ?? 0,
    }));
  }, [data.tasks, data.statuses, label]);

  const activeStatusStrips = useMemo(
    () => statusItems.filter((item) => item.count > 0),
    [statusItems],
  );

  const budgetMetrics = useMemo(
    () => [
      {
        key: "estimate",
        label: l("Общая оценка"),
        value:
          stats?.total_estimate_seconds == null
            ? "—"
            : duration(stats.total_estimate_seconds),
      },
      {
        key: "spent",
        label: l("Затрачено"),
        value: stats ? duration(stats.total_time_spent_seconds) : "—",
      },
      {
        key: "open",
        label: l("Активные задачи"),
        value: stats?.tasks_open ?? "—",
      },
    ],
    [stats, l],
  );

  const tableHeaders = useMemo(
    () => [
      t("key"),
      t("name"),
      t("status"),
      t("type"),
      t("priority"),
      t("module"),
      t("deadline"),
      t("estimationTime"),
    ],
    [t],
  );

  const upcomingRows = useMemo(
    () =>
      (stats?.upcoming_tasks ?? []).map((task) => {
        const fullTask = data.tasks.find((item) => item.id === task.id);
        const statusObj = data.statuses.find((s) => s.id === task.status_id);

        const badgeVariant: "success" | "accent" | "neutral" =
          statusObj?.category === "done"
            ? "success"
            : statusObj?.category === "in_progress"
              ? "accent"
              : "neutral";

        return {
          id: task.id,
          key: task.key,
          title: task.title,
          statusLabel: label(statusObj?.name),
          badgeVariant,
          taskType: label(
            data.types.find((tp) => tp.id === fullTask?.task_type_id)?.name,
          ),
          priorityName: data.priorities.find((p) => p.id === task.priority_id)
            ?.name,
          moduleName:
            data.modules.find((m) => m.id === fullTask?.module_id)?.name || "—",
          dueDate: formatDate(task.due_date),
          estimateLabel:
            fullTask?.estimate_seconds == null
              ? "—"
              : duration(fullTask.estimate_seconds),
        };
      }),
    [stats?.upcoming_tasks, data, label],
  );

  const totalPages = Math.max(1, Math.ceil(upcomingRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedTasks = useMemo(
    () =>
      upcomingRows.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [upcomingRows, currentPage],
  );

  return {
    state: {
      project: data.project,
      base,
      description,
      stats,
      summaryError: summary.error,
      statusItems,
      activeStatusStrips,
      budgetMetrics,
      tableHeaders,
      upcomingRows,
      paginatedTasks,
      currentPage,
      pageSize: PAGE_SIZE,
      totalCount: upcomingRows.length,
    },
    functions: {
      openTask,
      refreshSummary: summary.refresh,
      setPage,
    },
  };
};
