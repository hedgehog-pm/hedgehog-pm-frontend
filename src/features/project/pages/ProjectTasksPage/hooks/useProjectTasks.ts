import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { duration } from "../../../model/format";
import { useTaskRows } from "../../../hooks/useTaskRows";
import { useTranslation } from "react-i18next";

type TaskRow = ReturnType<typeof useTaskRows>["state"]["filteredTasks"][number];

const PAGE_SIZE = 10;

export const useProjectTasks = (tasks: TaskRow[]) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);

  const headers = useMemo(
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

  const formattedTasks = useMemo(() => {
    const today = dayjs().startOf("day");

    return tasks.map((task) => {
      const badgeVariant: "success" | "accent" | "neutral" =
        task.status === "done"
          ? "success"
          : task.status === "in_progress"
            ? "accent"
            : "neutral";

      const isOverdue = Boolean(
        task.rawDueDate &&
        task.status !== "done" &&
        dayjs(task.rawDueDate).startOf("day").isBefore(today),
      );

      return {
        id: task.id,
        key: task.key,
        title: task.title,
        statusLabel: task.statusLabel,
        badgeVariant,
        isOverdue,
        taskType: task.taskType || "—",
        priority: task.priority,
        moduleName: task.moduleName || "—",
        dueDate: task.dueDate,
        estimateLabel: task.estimate == null ? "—" : duration(task.estimate),
      };
    });
  }, [tasks]);

  const totalPages = Math.max(1, Math.ceil(formattedTasks.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedTasks = useMemo(
    () =>
      formattedTasks.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [formattedTasks, currentPage],
  );

  return {
    state: {
      headers,
      formattedTasks,
      paginatedTasks,
      currentPage,
      pageSize: PAGE_SIZE,
      totalCount: formattedTasks.length,
    },
    functions: {
      setPage,
    },
  };
};
