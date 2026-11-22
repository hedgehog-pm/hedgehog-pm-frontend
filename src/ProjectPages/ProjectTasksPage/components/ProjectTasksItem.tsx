import "../ProjectTasksPage.scss";
import clsx from "clsx";


interface ProjectTask {
  id: number;
  key: string;
  title: string;
  statusLabel: string;
  status: string;
  priority: string;
  assignee: string;
  dueDate: string;
  estimateHours: number;
}

interface ProjectTaskProps {
  open: (id:number)=>void;
  task: ProjectTask;
}

const ProjectTaskItem: React.FC<ProjectTaskProps> = ({ task,open }) => {
  return (
    <div key={task.key} className="tableTaskRow">
      <div className={"cellText"}>{task.key}</div>
      <div className="cellText"><button className="taskLink" onClick={()=>open(task.id)}>{task.title}</button></div>
      <div>
        <span
          className={clsx("statusBadge", {
            ["statusInProgress"]: task.status === "in_progress",
            ["statusPlanned"]: task.status === "planned",
            ["statusCreated"]: task.status === "todo",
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
