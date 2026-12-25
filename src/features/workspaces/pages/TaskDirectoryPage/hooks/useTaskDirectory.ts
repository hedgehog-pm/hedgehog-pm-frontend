import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import type { Snapshot } from "../../../useOverview";
import { mapLimited, taskOptions, type Option } from "../../../model/tracker";
import { matches } from "../../../components/SectionUI";
import dayjs from "dayjs";
import { duration, formatDate } from "../../../../project/model/format";
import { useTrackerLabel } from "../../../trackerLabel";

const PAGE_SIZE = 5;

interface UseTaskDirectoryParams {
  data: Snapshot;
  query: string;
}

export const useTaskDirectory = ({ data, query }: UseTaskDirectoryParams) => {
  const label = useTrackerLabel();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);

  const [priorities, setPriorities] = useState<Record<number, Option[]>>({});
  const [taskTypes, setTaskTypes] = useState<Record<number, Option[]>>({});
  const [optionsError, setOptionsError] = useState(false);

  const selectedTaskKey = params.get("task") ?? "";

  const selectTask = (taskKey: string) => {
    setParams(taskKey ? { task: taskKey } : {});
  };

  // Загрузка справочников приоритетов и типов задач по всем проектам
  useEffect(() => {
    const ctrl = new AbortController();
    setOptionsError(false);

    if (data.list) {
      mapLimited(
        data.list,
        async (p) => {
          const [prioRes, typeRes] = await Promise.all([
            taskOptions(p.id, "priorities", ctrl.signal),
            taskOptions(p.id, "task-types", ctrl.signal),
          ]);
          return [p.id, prioRes.items, typeRes.items] as const;
        },
        ctrl.signal,
      )
        .then((items) => {
          if (ctrl.signal.aborted) return;
          const prioMap: Record<number, Option[]> = {};
          const typeMap: Record<number, Option[]> = {};
          for (const [id, prios, types] of items) {
            prioMap[id] = prios;
            typeMap[id] = types;
          }
          setPriorities(prioMap);
          setTaskTypes(typeMap);
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setOptionsError(true);
        });
    }

    return () => ctrl.abort();
  }, [data.list]);

  // Формирование строк таблицы на 8 столбцов
  const rows = useMemo(() => {
    const today = dayjs().startOf("day");

    return (data.summaries ?? []).flatMap((s) =>
      s.tasks.map((task) => {
        const statusObj = s.statuses.find((i) => i.id === task.status_id);
        const statusName = statusObj?.name ?? "—";
        const isDone = statusObj?.category === "done";

        const badgeVariant: "success" | "accent" | "neutral" = isDone
          ? "success"
          : statusObj?.category === "in_progress"
            ? "accent"
            : "neutral";

        const isOverdue = Boolean(
          task.due_date &&
          !isDone &&
          dayjs(task.due_date).startOf("day").isBefore(today),
        );

        const rawType = taskTypes[s.project.id]?.find(
          (i) => i.id === task.task_type_id,
        )?.name;

        return {
          task,
          project: s.project,
          statusName,
          statusLabel: label(statusName),
          badgeVariant,
          isOverdue,
          taskTypeLabel: rawType ? label(rawType) : "—",
          priority:
            priorities[s.project.id]?.find((i) => i.id === task.priority_id)
              ?.name ?? "—",
          dueDateLabel: formatDate(task.due_date),
          estimateLabel:
            task.estimate_seconds == null
              ? "—"
              : duration(task.estimate_seconds),
        };
      }),
    );
  }, [data.summaries, priorities, taskTypes, label]);

  const uniqueStatuses = useMemo(
    () => [...new Set(rows.map((r) => r.statusName))],
    [rows],
  );

  const visibleRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          (!status || r.statusName === status) &&
          [query, search].every((q) =>
            matches(q, r.project.name, r.task.key, r.task.title),
          ),
      ),
    [rows, status, query, search],
  );

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE)),
  );
  const pageRows = visibleRows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const selectedRow = rows.find((r) => r.task.key === selectedTaskKey);

  const resetFiltersAfterCreate = () => {
    setCreating(false);
    setPage(1);
    setStatus("");
    setSearch("");
  };

  return {
    state: {
      search,
      status,
      creating,
      priorityError: optionsError,
      rows,
      uniqueStatuses,
      visibleRows,
      currentPage,
      pageRows,
      pageSize: PAGE_SIZE,
      selectedTaskKey,
      selectedRow,
    },
    functions: {
      setSearch,
      setStatus,
      setPage,
      setCreating,
      selectTask,
      resetFiltersAfterCreate,
    },
  };
};
