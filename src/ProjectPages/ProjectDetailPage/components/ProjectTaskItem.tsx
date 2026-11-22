import "../ProjectDetailPage.scss";
import clsx from "clsx";

interface ProjectTask {
  id: string;
  key: string;
  title: string;
  status: string;
  statusType: "in_progress" | "planned" | "created";
  priority: string;
  assignee: string;
  dueDate: string;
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
            ["statusInProgress"]: task.statusType === "in_progress",
            ["statusPlanned"]: task.statusType === "planned",
            ["statusCreated"]: task.statusType === "created",
          })}
        >
          {task.status}
        </span>
      </div>
      <div className={"cellText"}>{task.priority}</div>
      <div className={"cellText"}>{task.assignee}</div>
      <div className={"cellText"}>{task.dueDate}</div>
    </div>
  );
};

export default ProjectTaskItem;
