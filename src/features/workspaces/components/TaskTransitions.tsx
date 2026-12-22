import { useTrackerLabel } from "../trackerLabel";
import { useEffect, useState, type ChangeEvent } from "react";
import Button from "../../../ui/atoms/button/Button";
import {
  changeTaskStatus,
  taskTransitions,
  type Transition,
} from "../model/tracker";
import { useText } from "./SectionUI";

export function TaskTransitions({
  project,
  task,
  changed,
  current,
}: {
  project: number;
  task: number;
  changed: () => void;
  current?: string;
}) {
  const l = useText();
  const label = useTrackerLabel();

  const [list, setList] = useState<Transition[]>([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, refresh] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setError(false);
    setList([]);
    taskTransitions(project, task, ctrl.signal)
      .then((r) => {
        if (!ctrl.signal.aborted) setList(r.items);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setError(true);
      });
    return () => ctrl.abort();
  }, [project, task, revision]);

  if (error)
    return (
      <p role="alert">
        {l("Не удалось обновить переходы")}{" "}
        <Button onClick={() => refresh((n) => n + 1)}>{l("Повторить")}</Button>
      </p>
    );

  if (!list.length && !current) return null;

  const handleStatusChange = async (e: ChangeEvent<HTMLSelectElement>) => {
    const transition = Number(e.target.value);
    if (!transition || busy) return;

    setBusy(true);
    try {
      await changeTaskStatus(project, task, transition);
      refresh((n) => n + 1);
      changed();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <label>
      {l(current ? "Статус" : "Изменить статус")}
      <select
        value=""
        disabled={busy || !list.length}
        onChange={handleStatusChange}
      >
        <option value="" disabled>
          {current ?? l("Выберите переход")}
        </option>
        {list.map((t) => (
          <option key={t.id} value={t.id}>
            {label(t.name)}
          </option>
        ))}
      </select>
    </label>
  );
}
