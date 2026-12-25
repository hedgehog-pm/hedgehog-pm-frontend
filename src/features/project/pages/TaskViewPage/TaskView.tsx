import { Drawer } from "antd";
import { type Task } from "../../../workspaces/model/tracker";
import { useProject } from "../../model/context";
import { ProjectDialog } from "../../ProjectDialog";
import styles from "./TaskView.module.scss";
import { useTaskView } from "./hooks/useTaskView";
import TaskViewContent from "./components/TaskViewContent";
import { useTranslation } from "react-i18next";

type Props = { task: Task; full?: boolean; close: () => void };

type Actions = Pick<
  ReturnType<typeof useProject>,
  "base" | "data" | "refresh" | "editTask" | "logTime"
>;

export function TaskView(props: Props) {
  const context = useProject();
  return <TaskSurface {...context} {...props} />;
}

export function TaskSurface({
  task,
  full,
  close,
  data,
  base,
  refresh,
  editTask,
  logTime,
}: Props & Actions) {
  const { t } = useTranslation();
  const { state, functions } = useTaskView({ task, data, refresh, close });

  return full ? (
    <>
      <TaskViewContent
        task={task}
        data={data}
        base={base}
        full={full}
        close={close}
        refresh={refresh}
        editTask={editTask}
        logTime={logTime}
        state={state}
        functions={functions}
      />
      {state.deleting && (
        <ProjectDialog
          title={t("deleteTask")}
          submit={t("delete")}
          danger
          close={() => functions.setDeleting(false)}
          onSave={functions.deleteTask}
        >
          {task.key} · {task.title}
        </ProjectDialog>
      )}
    </>
  ) : (
    <Drawer
      open
      placement="right"
      size="min(900px, 100vw)"
      title={task.key + " · " + task.title}
      rootClassName={styles.drawer}
      closable={false}
      onClose={close}
    >
      <TaskViewContent
        task={task}
        data={data}
        base={base}
        full={full}
        close={close}
        refresh={refresh}
        editTask={editTask}
        logTime={logTime}
        state={state}
        functions={functions}
      />
    </Drawer>
  );
}
