import { useTranslation } from "react-i18next";
import type { Snapshot } from "../../../useOverview";
import { useMemo } from "react";

interface UseWorkspaceOverviewParams {
  query: string;
  data: Snapshot;
}

export const useWorkspaceOverview = ({
  query,
  data,
}: UseWorkspaceOverviewParams) => {
  const { t, i18n } = useTranslation();
  const pending = data.failed ? "—" : "…";

  const activeProjects = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase();
    const filtered =
      data.list?.filter((p) =>
        `${p.name} ${p.key}`.toLocaleLowerCase().includes(keyword),
      ) ?? [];

    return filtered.slice(0, 3);
  }, [data.list, query]);

  const summaries = useMemo(
    () => new Map(data.summaries?.map((s) => [s.project.id, s])),
    [data.summaries],
  );

  const recentTasks = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase();

    return (data.summaries ?? [])
      .flatMap((s) => s.tasks.map((task) => ({ project: s.project, task })))
      .filter(({ project, task }) =>
        [project.name, task.key, task.title]
          .join(" ")
          .toLocaleLowerCase()
          .includes(keyword),
      )
      .sort(
        (a, b) => Date.parse(b.task.updated_at) - Date.parse(a.task.updated_at),
      )
      .slice(0, 3);
  }, [data.summaries, query]);

  const cards = [
    [t("projects"), data.list?.length ?? pending],
    [
      t("tasks"),
      data.summaries?.reduce((n, s) => n + s.tasks.length, 0) ?? pending,
    ],
    [t("done"), data.summaries?.reduce((n, s) => n + s.done, 0) ?? pending],
    [
      t("ws.week"),
      data.hours === undefined
        ? pending
        : t("ws.hours", {
            n: data.hours.toLocaleString(i18n.language, {
              maximumFractionDigits: 1,
            }),
          }),
    ],
  ];

  return {
    state: {
      pending,
      cards,
      activeProjects,
      summaries,
      recentTasks,
      hasProjects: activeProjects.length > 0,
      hasRecent: recentTasks.length > 0,
    },
  };
};
