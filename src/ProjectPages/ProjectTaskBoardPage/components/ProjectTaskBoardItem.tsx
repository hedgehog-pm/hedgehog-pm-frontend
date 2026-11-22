import { useTranslation } from "react-i18next";
import "../ProjectTaskBoardPage.scss";
import clsx from "clsx";

type TaskStatus =
  | "in_progress"
  | "planned"
  | "created"
  | "needs_clarification"
  | "completed";

interface ProjectTask {
  id: string;
  key: string;
  title: string;
  statusLabel: string;
  status: TaskStatus;
  priority: string;
  assignee: string;
  dueDate: string;
  estimateHours: number;
}

interface ProjectTaskBoardItemProps {
  task: ProjectTask;
}

const ProjectTaskBoardItem: React.FC<ProjectTaskBoardItemProps> = ({ task }) => {
  const { t } = useTranslation();

  return (
    <div className={clsx("taskCard", `col_${task.status}`)}>
      <div className="taskKey">{task.key}</div>
      <div className="taskTitle">{task.title}</div>
      <div className="taskMeta">
        {t("task")} · {task.priority}
      </div>
      <div className="taskFooter">
        {task.assignee} · {task.dueDate}
      </div>
    </div>
  );
};

export default ProjectTaskBoardItem;
