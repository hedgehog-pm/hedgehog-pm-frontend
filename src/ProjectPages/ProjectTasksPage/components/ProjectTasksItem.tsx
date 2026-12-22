import { PriorityBadge } from "../../../features/project/PriorityBadge";
import { useTranslation } from "react-i18next";
import { useProject } from "../../../features/project/context";
import { duration } from "../../../features/project/format";
import type { useTaskRows } from "../../../features/project/useTaskRows";
import {
  DataTable,
  useText,
} from "../../../features/workspaces/components/SectionUI";
import Badge from "../../../ui/atoms/badge/Badge";

type Row = ReturnType<ReturnType<typeof useTaskRows>["row"]>;

export function ProjectTasksTable({
  tasks,
  compact,
  empty,
}: {
  tasks: Row[];
  compact?: boolean;
  empty?: string;
}) {
  const { openTask } = useProject();
  const { t } = useTranslation();
  const l = useText();
  const headers = compact
    ? [t("key"), t("name"), t("status"), t("priority"), t("deadline")]
    : [
        t("key"),
        t("name"),
        t("status"),
        l("Тип"),
        t("priority"),
        l("Модуль"),
        t("deadline"),
        l("Оценка"),
      ];
  return (
    <div className="projectDataTable">
      <DataTable headers={headers} empty={empty}>
        {tasks.map((task) => (
          <tr key={task.id}>
            <td className="projectKey">{task.key}</td>
            <td className="projectTaskTitle">
              <button className="taskLink" onClick={() => openTask(task.id)}>
                {task.title}
              </button>
              {task.checks.length > 0 && (
                <small>
                  {l("Чек-лист")} ·{" "}
                  {task.checks.filter((item) => item.done).length}/
                  {task.checks.length}
                </small>
              )}
            </td>
            <td>
              <Badge
                className="projectStatus"
                variant={
                  task.status === "done"
                    ? "success"
                    : task.status === "in_progress"
                      ? "accent"
                      : "neutral"
                }
              >
                {task.statusLabel}
              </Badge>
            </td>
            {!compact && <td>{task.taskType}</td>}
            <td>
              <PriorityBadge name={task.priority} />
            </td>
            {!compact && <td>{task.moduleName || "—"}</td>}
            <td className="projectNumber">{task.dueDate}</td>
            {!compact && (
              <td className="projectNumber">
                {task.estimate == null ? "—" : duration(task.estimate)}
              </td>
            )}
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
