import dayjs, { type Dayjs } from "dayjs";
import { duration } from "../../../features/project/format";
import { useCallback, useState } from "react";
import { useProject } from "../../../features/project/context";
import { projectTime } from "../../../features/project/api";
import { useLoad } from "../../../features/project/useLoad";
import { useText } from "../../../features/workspaces/components/SectionUI";

export function useProjectTimePage(grouped: boolean) {
  const { data } = useProject();
  const l = useText();
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState<Dayjs | null>(null);
  const [to, setTo] = useState<Dayjs | null>(null);

  function choosePeriod(value: string) {
    setPeriod(value);
    const week = dayjs()
      .locale("ru")
      .startOf("week")
      .subtract(value === "last" ? 1 : 0, "week");
    setFrom(value === "all" ? null : week);
    setTo(value === "all" ? null : week.add(6, "days"));
  }
  function changeDate(side: "from" | "to", date: Dayjs | null) {
    if (side === "from") setFrom(date);
    else setTo(date);
    setPeriod("custom");
  }
  const params = new URLSearchParams();
  if (from) params.set("from", from.startOf("day").toISOString());
  if (to) params.set("to", to.startOf("day").add(1, "day").toISOString());
  if (search.trim()) params.set("q", search.trim());
  const filters = params.toString();
  const logs = useLoad(
    useCallback(
      async (signal) => ({
        ...(await projectTime(data.project.id, grouped, filters, signal)),
        grouped,
        filters,
      }),
      [data, grouped, filters],
    ),
  );
  const result =
    logs.value?.grouped === grouped && logs.value.filters === filters
      ? logs.value
      : undefined;
  const rows = result?.rows ?? [],
    byTask = result?.byTask ?? [];

  return {
    logs,
    rows,
    byTask,
    result,
    count: grouped
      ? byTask.reduce((n, item) => n + item.count, 0)
      : rows.length,
    totalTime: result ? duration(result.total_time_spent_seconds) : "—",
    estimate:
      result?.total_estimate_seconds == null
        ? "—"
        : duration(result.total_estimate_seconds),
    search,
    setSearch,
    period,
    choosePeriod,
    from,
    to,
    changeDate,
    periods: [
      { value: "all", label: l("За всё время") },
      { value: "week", label: l("Текущая неделя") },
      { value: "last", label: l("Прошлая неделя") },
      ...(period === "custom"
        ? [{ value: "custom", label: l("Свой период") }]
        : []),
    ],
  };
}
