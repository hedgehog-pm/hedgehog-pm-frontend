import { useTranslation } from "react-i18next";
import type { WorkspaceData } from "../../../model/workspaceData";
import type { Snapshot } from "../../../useOverview";
import { useMemo, useState } from "react";
import { matches, useText } from "../../../components/SectionUI";

interface useProjectDirectoryProps {
  local: Pick<WorkspaceData, "projectNotes">;
  data: Snapshot;
  query: string;
}

export const useProjectDirectory = ({
  local,
  data,
  query,
}: useProjectDirectoryProps) => {
  const { t } = useTranslation();
  const l = useText();

  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");

  const summariesMap = useMemo(
    () =>
      new Map(data.summaries?.map((summary) => [summary.project.id, summary])),
    [data.summaries],
  );

  const projectCards = useMemo(() => {
    const filteredList =
      data.list?.filter((project) =>
        [search, query].every((value) =>
          matches(value, project.name, project.key),
        ),
      ) ?? [];

    return filteredList.map((project) => {
      const summary = summariesMap.get(project.id);
      const counts = { todo: 0, in_progress: 0, done: 0 };

      if (summary) {
        const categories = new Map(
          summary.statuses.map((status) => [status.id, status.category]),
        );
        for (const task of summary.tasks) {
          const category = categories.get(task.status_id);
          if (category) counts[category]++;
        }
      }

      const description = local.projectNotes?.[project.id]?.description;
      const metrics = [
        { name: l("В работе"), value: summary ? counts.in_progress : "—" },
        { name: l("К выполнению"), value: summary ? counts.todo : "—" },
        { name: l("Завершено"), value: summary ? counts.done : "—" },
        { name: l("Всего"), value: summary ? summary.tasks.length : "—" },
      ];

      return {
        project,
        description,
        metrics,
        colorIndex: project.id % 3,
      };
    });
  }, [data.list, summariesMap, local.projectNotes, search, query, l]);

  const hasAnyProjects = Boolean(data.list && data.list.length > 0);

  return {
    state: {
      search,
      view,
      projectCards,
      hasProjects: projectCards.length > 0,
      hasAnyProjects,
    },
    functions: {
      setSearch,
      setView: (value: string | number) => setView(String(value)),
    },
  };
};
