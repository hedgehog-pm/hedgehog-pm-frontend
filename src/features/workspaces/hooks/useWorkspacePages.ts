import { useNavigate, useParams } from "react-router";
import { useOverview } from "../useOverview";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Workspace } from "../pages/WorkspaceFlowPage/WorkspaceFlow";
import { useWorkspaceData } from "../model/workspaceData";

const sections: Record<string, string> = {
  overview: "ws.title",
  projects: "projects",
  "my-tasks": "tasks",
};

export const useWorkspacePages = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { workspaceId = "studio", "*": splat } = useParams();
  const workspaces: Workspace[] = [
    {
      id: "studio",
      name: t("studio", "Северная студия"),
      description: "Основное рабочее пространство разработки",
    },
    {
      id: "marketing",
      name: t("marketing", "Маркетинг и контент"),
      description: "Запуск рекламных кампаний и дизайн",
    },
  ];
  const space = workspaces.find((w) => w.id === workspaceId);

  const path = splat || "overview";
  const [section, projectSegment, tab = "overview", fullId] = path.split("/");
  const inProject =
    section === "projects" && /^[1-9][0-9]*$/.test(projectSegment ?? "");
  const base = `/workspaces/${workspaceId}`;

  const [local, update] = useWorkspaceData(workspaceId);
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState({ section, value: "" });

  const query = search.section === section ? search.value : "";
  const data = useOverview(
    revision,
    inProject ? "projects" : section === "overview" ? "overview" : "tasks",
  );

  const destinations = [
    ...Object.entries(sections).map(([slug, key]) => ({
      label: t(key),
      value: `${base}/${slug}`,
    })),
    ...(data.list ?? []).map((p) => ({
      label: `${p.key} · ${p.name}`,
      value: `${base}/projects/${p.id}/overview`,
    })),
    ...(data.summaries ?? []).flatMap((s) =>
      s.tasks.map((task) => ({
        label: `${task.key} · ${task.title}`,
        value: `${base}/projects/${s.project.id}/task/${task.id}`,
      })),
    ),
  ];

  const options = query.trim()
    ? destinations
        .filter((d) =>
          d.label
            .toLocaleLowerCase()
            .includes(query.trim().toLocaleLowerCase()),
        )
        .slice(0, 12)
    : [];

  useEffect(() => {
    //вызов функции на получение всех рабочих пространств с бэка
  }, []);

  return {
    state: {
      workspaces,
      space,
      section,
      sectionTitle: sections[section],
      projectId: Number(projectSegment),
      tab,
      fullId: Number(fullId),
      inProject,
      base,
      local,
      data,
      creating,
      query,
      options,
    },
    functions: {
      update,
      reload: () => setRevision((v) => v + 1),
      setCreating,
      setSearchQuery: (value: string) => setSearch({ section, value }),
      openProject: (id: number) => navigate(`${base}/projects/${id}/overview`),
      openTask: (pid: number, tid: number) =>
        navigate(`${base}/projects/${pid}/task/${tid}`),
      openDirectory: () => navigate(`${base}/projects`),
      navigateTo: (to: string) => navigate(to),
    },
  };
};
