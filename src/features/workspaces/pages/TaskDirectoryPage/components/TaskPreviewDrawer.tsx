import { useCallback, useState } from "react";
import { WorklogDialog } from "../../../../project/components/WorklogDialog/WorklogDialog";
import TaskEditor from "../../../../project/TaskEditor";
import { TaskSurface } from "../../../../project/pages/TaskViewPage/TaskView";
import { useText } from "../../../components/SectionUI";
import Button from "../../../../../ui/atoms/button/Button";
import { useLoad } from "../../../../project/hooks/useLoad";
import { Drawer } from "antd";
import { useTranslation } from "react-i18next";
import { projectData } from "../../../../project/model/api";

interface TaskPreviewDrawerProps {
  project: number;
  id: number;
  workspace: string;
  close: () => void;
  reload: () => void;
}

const TaskPreviewDrawer = ({
  project,
  id,
  workspace,
  close,
  reload,
}: TaskPreviewDrawerProps) => {
  const { t } = useTranslation();
  const l = useText();

  const load = useLoad(
    useCallback((signal) => projectData(project, signal), [project]),
  );

  const [action, setAction] = useState<"edit" | "time">();

  const data = load.value;
  const task = data?.tasks.find((item: any) => item.id === id);

  function refresh() {
    load.refresh();
    reload();
  }

  if (!data || !task)
    return (
      <Drawer open title={t("task")} onClose={close}>
        {load.error ? (
          <p role="alert">
            {load.error} <Button onClick={load.refresh}>{t("repeat")}</Button>
          </p>
        ) : (
          l(data ? "Задача не найдена" : "Загрузка…")
        )}
      </Drawer>
    );

  return (
    <>
      <TaskSurface
        data={data}
        task={task}
        base={workspace + "/projects/" + project}
        close={close}
        refresh={refresh}
        editTask={() => setAction("edit")}
        logTime={() => setAction("time")}
      />
      {action === "edit" && (
        <TaskEditor
          data={data}
          task={task}
          close={() => setAction(undefined)}
          saved={refresh}
        />
      )}
      {action === "time" && (
        <WorklogDialog
          id={project}
          tasks={data.tasks}
          taskId={id}
          close={() => setAction(undefined)}
          saved={refresh}
        />
      )}
    </>
  );
};

export default TaskPreviewDrawer;
