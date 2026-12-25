import dayjs, { type Dayjs } from "dayjs";
import { duration } from "../../../model/format";
import { useCallback, useMemo, useState } from "react";
import { useProject } from "../../../model/context";
import { pathFor, projectTime, save } from "../../../model/api";
import { useLoad } from "../../../hooks/useLoad";
import { useText } from "../../../../workspaces/components/SectionUI";
import type { Worklog } from "../../../../workspaces/model/tracker";
import { useTranslation } from "react-i18next";

export type TimeViewMode = "journal" | "tasks";

export interface TimeLogAction {
  entry: Worklog;
  deleting: boolean;
}

export const useProjectTime = () => {
  const { t } = useTranslation();
  const l = useText();
  const { data, refresh, openTask, logTime } = useProject();

  const [view, setView] = useState<TimeViewMode>("journal");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState<Dayjs | null>(null);
  const [to, setTo] = useState<Dayjs | null>(null);
  const [action, setAction] = useState<TimeLogAction>();

  const grouped = view === "tasks";

  const choosePeriod = useCallback((value: string) => {
    setPeriod(value);
    const week = dayjs()
      .locale("ru")
      .startOf("week")
      .subtract(value === "last" ? 1 : 0, "week");
    setFrom(value === "all" ? null : week);
    setTo(value === "all" ? null : week.add(6, "days"));
  }, []);

  const changeDate = useCallback((side: "from" | "to", date: Dayjs | null) => {
    if (side === "from") setFrom(date);
    else setTo(date);
    setPeriod("custom");
  }, []);

  const filters = useMemo(() => {
    const params = new URLSearchParams();
    if (from) params.set("from", from.startOf("day").toISOString());
    if (to) params.set("to", to.startOf("day").add(1, "day").toISOString());
    if (search.trim()) params.set("q", search.trim());
    return params.toString();
  }, [from, to, search]);

  const logs = useLoad(
    useCallback(
      async (signal) => ({
        ...(await projectTime(data.project.id, grouped, filters, signal)),
        grouped,
        filters,
      }),
      [data.project.id, grouped, filters],
    ),
  );

  const result =
    logs.value?.grouped === grouped && logs.value.filters === filters
      ? logs.value
      : undefined;

  const rows = result?.rows ?? [];
  const byTask = result?.byTask ?? [];

  const hasFilters = Boolean(search || from || to);

  const emptyMessage = useMemo(() => {
    if (!result || result.items.length > 0) return undefined;
    return hasFilters ? t("ws.noMatch") : l("Записей времени пока нет.");
  }, [result, hasFilters, t, l]);

  const totalTimeLabel =
    logs.value && !logs.error && result
      ? duration(result.total_time_spent_seconds)
      : "—";

  const estimateLabel =
    result?.total_estimate_seconds == null
      ? "—"
      : duration(result.total_estimate_seconds);

  const count = grouped
    ? byTask.reduce((n, item) => n + item.count, 0)
    : rows.length;

  const periods = useMemo(
    () => [
      { value: "all", label: l("За всё время") },
      { value: "week", label: l("Текущая неделя") },
      { value: "last", label: l("Прошлая неделя") },
      ...(period === "custom"
        ? [{ value: "custom", label: l("Свой период") }]
        : []),
    ],
    [l, period],
  );

  const handleDeleteEntry = async () => {
    if (!action) return;
    await save(
      `${pathFor(data.project.id)}/tasks/${action.entry.task_id}/worklogs/${action.entry.id}`,
      "DELETE",
    );
    refresh();
  };

  return {
    state: {
      projectId: data.project.id,
      tasks: data.tasks,
      hasTasks: data.tasks.length > 0,
      view,
      logs,
      rows,
      byTask,
      result,
      count,
      totalTimeLabel,
      estimateLabel,
      emptyMessage,
      emptyKind: (hasFilters ? "search" : "time") as "search" | "time",
      search,
      period,
      periods,
      from,
      to,
      action,
    },
    functions: {
      setView: (val: string | number) => setView(String(val) as TimeViewMode),
      setSearch,
      choosePeriod,
      changeDate,
      setAction,
      closeAction: () => setAction(undefined),
      handleDeleteEntry,
      refreshProject: refresh,
      refreshLogs: logs.refresh,
      openTask,
      logTime,
    },
  };
};
