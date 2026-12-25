import { PriorityBadge } from "../../../PriorityBadge";
import { useProject } from "../../../model/context";
import Badge from "../../../../../ui/atoms/badge/Badge";
import type { useProjectTasks } from "../hooks/useProjectTasks";
import clsx from "clsx";

export type FormattedTaskRow = ReturnType<
  typeof useProjectTasks
>["state"]["formattedTasks"][number];

export const ProjectTasksItem = ({ task }: { task: FormattedTaskRow }) => {
  const { openTask } = useProject();

  return (
    <tr
      className={clsx("clickableRow", {
        overdueRow: task.isOverdue,
      })}
      onClick={() => openTask(task.id)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTask(task.id);
        }
      }}
    >
      <td className="projectKey">{task.key}</td>
      <td className="projectTaskTitle">
        <button type="button" className="taskLink">
          {task.title}
        </button>
      </td>
      <td>
        <Badge className="projectStatus" variant={task.badgeVariant}>
          {task.statusLabel}
        </Badge>
      </td>
      <td>{task.taskType || "—"}</td>
      <td>
        <PriorityBadge name={task.priority} />
      </td>
      <td>{task.moduleName}</td>
      <td className="projectNumber">
        {" "}
        <span className={clsx({ overdueDate: task.isOverdue })}>
          {task.dueDate}
        </span>
      </td>
      <td className="projectNumber">{task.estimateLabel}</td>
    </tr>
  );
};
