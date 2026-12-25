import { Skeleton } from "./Skeleton";
import "./projectScreens.scss";
import { Link, Navigate } from "react-router";
import ProjectBoard from "./pages/ProjectBoardPage/ProjectBoard";
import ProjectLists from "./pages/ProjectTasksPage/ProjectTasks";
import ProjectModules from "./pages/ProjectModulesPage/ProjectModules";
import ProjectTime from "./pages/ProjectTimePage/ProjectTimePage";
import { ProjectTabs } from "./ProjectTabs";
import { ProjectContext } from "./model/context";
import TaskEditor from "./TaskEditor";
import { TaskView } from "./pages/TaskViewPage/TaskView";
import { WorklogDialog } from "./components/WorklogDialog/WorklogDialog";
import { useText } from "../workspaces/components/SectionUI";
import type {
  UpdateData,
  WorkspaceData,
} from "../workspaces/model/workspaceData";
import Button from "../../ui/atoms/button/Button";
import { useProjectArea } from "./hooks/useProjectArea";
import { useTranslation } from "react-i18next";
import ProjectOverview from "./pages/ProjectOverview/ProjectOverview";

const views = {
  overview: ProjectOverview,
  board: ProjectBoard,
  list: ProjectLists,
  modules: ProjectModules,
  time: ProjectTime,
};

type Props = {
  id: number;
  tab: string;
  fullId?: number;
  workspace: string;
  query: string;
  local: WorkspaceData;
  update: UpdateData;
};

const ProjectArea = ({
  id,
  tab,
  fullId,
  workspace,
  query,
  local,
  update,
}: Props) => {
  const { t } = useTranslation();
  const l = useText();
  const { state, functions } = useProjectArea({ id, fullId, workspace });

  if (!state.data && !state.loadError) {
    return <Skeleton rows={5} />;
  }

  if (!state.data) {
    return (
      <section role={state.loadError ? "alert" : "status"}>
        {state.loadError || l("Загрузка…")}{" "}
        {state.loadError && (
          <>
            <Button onClick={functions.refresh}>{l("Повторить")}</Button>{" "}
            <Link to={`${workspace}/projects`}>{l("Проекты")}</Link>
          </>
        )}
      </section>
    );
  }

  const View = views[tab as keyof typeof views];
  if (!View && tab !== "task") {
    return <Navigate to={`${state.base}/overview`} replace />;
  }

  return (
    <ProjectContext.Provider
      value={{
        data: state.data,
        local,
        update,
        workspace,
        base: state.base,
        query,
        refresh: functions.refresh,
        createTask: () => functions.showDialog("new"),
        openTask: (targetId) => functions.showDialog("preview", targetId),
        editTask: (targetId) => functions.showDialog("edit", targetId),
        logTime: (targetId) => functions.showDialog("time", targetId),
      }}
    >
      <ProjectTabs />
      {state.loadError && (
        <p role="alert">
          {state.loadError}{" "}
          <Button onClick={functions.refresh}>{t("repeat")}</Button>
        </p>
      )}
      {tab === "task" ? (
        state.task ? (
          <div className="projectScreen">
            <main className="mainContent">
              <TaskView
                task={state.task}
                full
                close={functions.closeFullTask}
              />
            </main>
          </div>
        ) : (
          <p>
            {l("Задача не найдена")}{" "}
            <Link to={`${state.base}/list`}>{l("Список")}</Link>
          </p>
        )
      ) : (
        <View />
      )}

      {state.modal === "preview" && state.task && (
        <TaskView task={state.task} close={functions.closeDialog} />
      )}

      {(state.modal === "new" || (state.modal === "edit" && state.task)) && (
        <TaskEditor
          data={state.data}
          task={state.modal === "edit" ? state.task : undefined}
          saved={functions.refresh}
          close={functions.closeDialog}
        />
      )}
      {state.modal === "time" && (
        <WorklogDialog
          id={id}
          tasks={state.data.tasks}
          taskId={state.taskId}
          saved={functions.refresh}
          close={functions.closeDialog}
        />
      )}
    </ProjectContext.Provider>
  );
};

export default ProjectArea;
