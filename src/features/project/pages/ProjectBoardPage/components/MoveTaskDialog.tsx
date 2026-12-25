import { useCallback, useState } from "react";
import {
  taskTransitions,
  type Task,
} from "../../../../workspaces/model/tracker";
import { useText } from "../../../../workspaces/components/SectionUI";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { useProject } from "../../../model/context";
import { save, type Column } from "../../../model/api";
import { useLoad } from "../../../hooks/useLoad";
import Button from "../../../../../ui/atoms/button/Button";
import { ProjectDialog } from "../../../ProjectDialog";

interface MoveTaskDialogProps {
  task: Task;
  columns: Column[];
  target?: number;
  before?: number;
  url: string;
  close: () => void;
  done: () => void;
}

export const MoveTaskDialog = ({
  task,
  columns,
  target,
  before,
  url,
  close,
  done,
}: MoveTaskDialogProps) => {
  const { data } = useProject();
  const l = useText();
  const label = useTrackerLabel();

  const [column, setColumn] = useState(target ?? columns[0]?.id);
  const transitions = useLoad(
    useCallback(
      (s) => taskTransitions(data.project.id, task.id, s),
      [data.project.id, task.id],
    ),
  );

  const col = columns.find((c) => c.id === column);
  const same = col?.status_ids.includes(task.status_id);
  const options = transitions.value?.items.filter((t) =>
    col?.status_ids.includes(t.to.id),
  );

  return (
    <ProjectDialog
      title={l("Переместить задачу")}
      subtitle={`${task.key} · ${task.title}`}
      submit={l("Переместить")}
      close={close}
      onSave={async (f) => {
        await save(`${url}/tasks/${task.id}/move`, "POST", {
          column_id: column,
          before_task_id: column === target ? (before ?? null) : null,
          transition_id: same ? null : Number(f.get("transition")),
        });
        done();
      }}
    >
      <label>
        {l("Колонка")}
        <select
          value={column}
          onChange={(e) => setColumn(Number(e.target.value))}
        >
          {columns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      {!same && (
        <label>
          {l("Выберите переход")}
          <select required name="transition" key={column}>
            <option value="">—</option>
            {options?.map((t) => (
              <option key={t.id} value={t.id}>
                {label(t.name)}
              </option>
            ))}
          </select>
        </label>
      )}

      {transitions.error && (
        <p>
          {transitions.error}{" "}
          <Button onClick={transitions.refresh}>{l("Повторить")}</Button>
        </p>
      )}
    </ProjectDialog>
  );
};
