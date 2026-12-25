import type { Task } from "../../workspaces/model/tracker";
import type {
  Destination,
  Lane,
} from "../pages/ProjectBoardPage/components/BoardCanvas";

export function placeTask(
  columns: Lane[],
  task: Task,
  dest: Destination,
): Lane[] {
  const lane = columns.find((c) => c.id === dest.column);

  if (!lane || dest.before === task.id) return columns;

  const index = lane.tasks.findIndex((t: any) => t.id === task.id);

  if (index >= 0 && lane.tasks[index + 1]?.id === dest.before) return columns;

  const remaining = lane.tasks.filter((t: any) => t.id !== task.id);
  const insertion =
    dest.before === undefined
      ? remaining.length
      : remaining.findIndex((t: any) => t.id === dest.before);

  if (insertion < 0) return columns;

  return columns.map((c) =>
    c.id === dest.column
      ? {
          ...c,
          tasks: [
            ...remaining.slice(0, insertion),
            task,
            ...remaining.slice(insertion),
          ],
        }
      : { ...c, tasks: c.tasks.filter((t: any) => t.id !== task.id) },
  );
}
