import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import type { Snapshot } from "../../../useOverview";
import { mapLimited, taskOptions, type Option } from "../../../model/tracker";
import { matches } from "../../../components/SectionUI";
import dayjs from "dayjs";

const PAGE_SIZE = 5;
const COMPLETED_STATUSES = ["Завершена", "Выполнена", "Done", "Completed"];

interface UseTaskDirectoryParams {
  data: Snapshot;
  query: string;
}

export const useTaskDirectory = ({ data, query }: UseTaskDirectoryParams) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);

  const [priorities, setPriorities] = useState<Record<number, Option[]>>({});
  const [priorityError, setPriorityError] = useState(false);

  const selectedTaskKey = params.get("task") ?? "";
  const selectTask = (taskKey: string) => {
    setParams(taskKey ? { task: taskKey } : {});
  };

  useEffect(() => {
    const ctrl = new AbortController();
    setPriorityError(false);

    if (data.list)
      mapLimited(
        data.list,
        async (p) =>
          [
            p.id,
            (await taskOptions(p.id, "priorities", ctrl.signal)).items,
          ] as const,
        ctrl.signal,
      )
        .then((items) => {
          if (!ctrl.signal.aborted) setPriorities(Object.fromEntries(items));
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setPriorityError(true);
        });

    return () => ctrl.abort();
  }, [data.list]);

  const rows = useMemo(() => {
    const today = dayjs().startOf("day");

    return (data.summaries ?? []).flatMap((s) =>
      s.tasks.map((task) => {
        const statusName =
          s.statuses.find((i) => i.id === task.status_id)?.name ?? "—";
        const isCompleted = COMPLETED_STATUSES.includes(statusName);

        const isOverdue = Boolean(
          task.due_date &&
          !isCompleted &&
          dayjs(task.due_date).startOf("day").isBefore(today),
        );

        return {
          task,
          project: s.project,
          statusName,
          isOverdue,
          priority:
            priorities[s.project.id]?.find((i) => i.id === task.priority_id)
              ?.name ?? "—",
        };
      }),
    );
  }, [data.summaries, priorities]);

  const visibleRows = rows.filter(
    (r) =>
      (!status || r.statusName === status) &&
      [query, search].every((q) =>
        matches(q, r.project.name, r.task.key, r.task.title),
      ),
  );

  const uniqueStatuses = useMemo(
    () => [...new Set(rows.map((r) => r.statusName))],
    [rows],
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
      priorityError,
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
