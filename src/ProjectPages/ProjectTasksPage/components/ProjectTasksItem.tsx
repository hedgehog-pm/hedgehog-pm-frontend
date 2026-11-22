import "../ProjectTasksPage.scss";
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

interface ProjectTaskProps {
  task: ProjectTask;
}

const ProjectTaskItem: React.FC<ProjectTaskProps> = ({ task }) => {
  return (
    <div key={task.key} className="tableTaskRow">
      <div className={"cellText"}>{task.key}</div>
      <div className={"cellText"}>{task.title}</div>
      <div>
        <span
          className={clsx("statusBadge", {
            ["statusInProgress"]: task.status === "in_progress",
            ["statusPlanned"]: task.status === "planned",
            ["statusCreated"]: task.status === "created",
          })}
        >
          {task.statusLabel}
        </span>
      </div>
      <div className={"cellText"}>{task.priority}</div>
      <div className={"cellText"}>{task.assignee}</div>
      <div className={"cellText"}>{task.dueDate}</div>
    </div>
  );
};

export default ProjectTaskItem;
