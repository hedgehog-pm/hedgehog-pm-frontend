import { ProjectArea } from "../project/ProjectArea";
import { AutoComplete, Input } from "antd";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate } from "react-router";
import SideMenu from "../../Menu/SideMenu";
import { useStore } from "../../stores/MobxStoreProvider";
import CreateProjectDialog from "./components/CreateProjectDialog/CreateProjectDialog";
import WorkspaceOverview from "./pages/WorkspaceOverviewPage/WorkspaceOverview";
import { ProjectDirectory } from "./pages/ProjectDirectoryPage/ProjectDirectory";
import styles from "./pages/WorkspaceOverviewPage/WorkspaceOverview.module.scss";
import TaskDirectory from "./pages/TaskDirectoryPage/TaskDirectory";
import { selfId } from "./model/workspaceData";
import { useWorkspacePages } from "./hooks/useWorkspacePages";

const sections: Record<string, string> = {
  overview: "ws.title",
  projects: "projects",
  "my-tasks": "tasks",
};

export const WorkspacePages = observer(function WorkspacePages() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { themeStore } = useStore();

  const { state, functions } = useWorkspacePages();

  if (!state.space) {
    return <Navigate to="/workspaces" replace />;
  }

  if (!Object.hasOwn(sections, state.section)) {
    return <Navigate to={`${state.base}/overview`} replace />;
  }

  const spaceName = state.space.name;

  return (
    <div className={styles.shell}>
      <SideMenu
        isDark={themeStore.isDarkMode}
        onToggleTheme={themeStore.onToggleTheme}
        overview={{
          name: state.space.name,
          currentProject: state.inProject
            ? state.data.list?.find((p) => p.id === Number(state.projectId))
            : undefined,
          base: state.base,
        }}
      />
      <main className={styles.main}>
        <header className={styles.top}>
          <span>
            <Link to="/workspaces">{state.space.name}</Link> /{" "}
            {state.inProject
              ? (state.data.list?.find((p) => p.id === Number(state.projectId))
                  ?.name ?? t("projects"))
              : t(sections[state.section])}
          </span>
          <AutoComplete
            value={state.query}
            options={state.options}
            onSearch={(value) => functions.setSearchQuery(value)}
            onClear={() => functions.setSearchQuery("")}
            onSelect={(path) => {
              functions.setSearchQuery("");
              navigate(path);
            }}
            allowClear
          >
            <Input aria-label={t("ws.search")} placeholder={t("ws.search")} />
          </AutoComplete>
        </header>
        <section className={state.inProject ? styles.project : styles.body}>
          {state.section === "overview" && (
            <WorkspaceOverview
              name={spaceName}
              query={state.query}
              data={state.data}
              create={() => functions.setCreating(true)}
              reload={functions.reload}
              open={functions.openProject}
              openTask={functions.openTask}
              directory={functions.openDirectory}
            />
          )}
          {state.section === "my-tasks" && (
            <TaskDirectory
              workspace={state.base}
              data={state.data}
              query={state.query}
              reload={functions.reload}
            />
          )}
          {state.inProject && (
            <ProjectArea
              key={state.projectId}
              id={state.projectId}
              tab={state.tab}
              fullId={state.fullId}
              workspace={state.base}
              query=""
              local={state.local}
              update={functions.update}
            />
          )}
          {state.section === "projects" && !state.inProject && (
            <ProjectDirectory
              local={state.local}
              data={state.data}
              query={state.query}
              base={state.base + "/projects"}
              create={() => functions.setCreating(true)}
              reload={functions.reload}
            />
          )}
        </section>
      </main>
      {state.creating && (
        <CreateProjectDialog
          space={state.space.name}
          close={() => functions.setCreating(false)}
          created={(project, notes) => {
            functions.update((d) => ({
              ...d,
              projectNotes: { ...d.projectNotes, [project.id]: notes },
              members: d.members.map((m) =>
                m.id === selfId
                  ? {
                      ...m,
                      access: { ...m.access, [project.key]: "Администратор" },
                    }
                  : m,
              ),
            }));
            functions.setCreating(false);
            functions.setSearchQuery("");
            functions.reload();
            functions.openProject(project.id);
          }}
        />
      )}
    </div>
  );
});
