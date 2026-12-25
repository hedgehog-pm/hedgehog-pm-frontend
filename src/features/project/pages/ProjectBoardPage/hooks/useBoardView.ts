import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { boardData, pathFor, save, type Column } from "../../../model/api";
import { useProject } from "../../../model/context";
import { useLoad } from "../../../hooks/useLoad";
import {
  taskTransitions,
  TrackerError,
  type Task,
} from "../../../../workspaces/model/tracker";
import { placeTask } from "../../../model/boardOrder";
import type { Destination } from "../components/BoardCanvas";
import { useText } from "../../../../workspaces/components/SectionUI";
import { requiredText } from "../../../ProjectDialog";

export type BoardAction = {
  kind: "rename" | "delete" | "column" | "remove-column";
  column?: Column;
};

interface useBoardViewProps {
  id: number;
  filters: string;
  changed: () => void;
}

export const useBoardView = ({ id, filters, changed }: useBoardViewProps) => {
  const l = useText();

  const { data, refresh } = useProject();

  const pid = data.project.id;
  const url = `${pathFor(pid)}/boards/${id}`;

  const loaded = useLoad(
    useCallback(
      (s) => boardData(pid, id, s, filters),
      [pid, id, data, filters],
    ),
  );

  const board = loaded.value;
  const [action, setAction] = useState<BoardAction>();
  const [move, setMove] = useState<{
    task: Task;
    column?: Column;
    before?: number;
  }>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sharedScheme, setSharedScheme] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const lock = useRef(false);
  const life = useRef<AbortController | undefined>(undefined);

  useEffect(() => {
    const ctrl = new AbortController();
    life.current = ctrl;
    return () => ctrl.abort();
  }, []);

  const handleDrop = async (task: Task, dest: Destination) => {
    if (!board || lock.current || loaded.pending) return;

    const next = placeTask(board.columns, task, dest);
    if (next === board.columns) return;

    const column = board.columns.find((c) => c.id === dest.column)!;
    const signal = life.current!.signal;

    lock.current = true;
    setBusy(true);
    setNotice("");

    try {
      let transition: number | null = null;
      if (!column.status_ids.includes(task.status_id)) {
        const available = await taskTransitions(pid, task.id, signal);
        const choices = available.items.filter((t) =>
          column.status_ids.includes(t.to.id),
        );

        if (!choices.length) {
          throw new Error(l("Нет доступного перехода в эту колонку"));
        }
        if (choices.length > 1) {
          setMove({ task, column, before: dest.before });
          return;
        }
        transition = choices[0].id;
      }

      if (signal.aborted) return;
      loaded.replace({ ...board, columns: next });

      await save(`${url}/tasks/${task.id}/move`, "POST", {
        column_id: column.id,
        before_task_id: dest.before ?? null,
        transition_id: transition,
      });

      if (!signal.aborted) {
        setNotice(`${task.key} · ${column.name}`);
        refresh();
        loaded.refresh();
      }
    } catch (error) {
      if (!signal.aborted) {
        loaded.replace(board);
        setNotice(error instanceof Error ? error.message : String(error));
        loaded.refresh();
      }
    } finally {
      lock.current = false;
      if (!signal.aborted) setBusy(false);
    }
  };

  const saveColumn = async (
    path: string,
    method: "POST" | "PUT" | "DELETE",
    body?: unknown,
  ) => {
    try {
      await save(path, method, body);
    } catch (error) {
      if (
        error instanceof TrackerError &&
        error.statusCode === 409 &&
        error.message === "columns belong to a shared board scheme"
      ) {
        setSharedScheme(true);
        setAction(undefined);
        const message = l(
          "Колонки этой доски задаёт общая схема. Для своих колонок создайте доску.",
        );
        setNotice(message);
        throw new Error(message);
      }
      throw error;
    }
  };

  const shiftColumn = async (column: Column, offset: number) => {
    if (!board || lock.current || loaded.pending) return;

    lock.current = true;
    setBusy(true);
    setNotice("");

    try {
      await saveColumn(`${url}/columns/${column.id}`, "PUT", {
        name: column.name,
        status_ids: column.status_ids,
        position: column.position + offset,
      });
      loaded.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const handleDialogSave = async (formData: FormData) => {
    if (!action) return;
    const c = action.column;

    if (action.kind === "delete") {
      await save(url, "DELETE");
      changed();
      return;
    }

    if (action.kind === "remove-column") {
      await saveColumn(`${url}/columns/${c!.id}`, "DELETE");
    } else if (action.kind === "rename") {
      await save(url, "PUT", {
        name: requiredText(formData, "name", l("Введите название")),
      });
      changed();
    } else {
      const statusIds = formData.getAll("statuses").map(Number);
      if (!statusIds.length) {
        throw new Error("Выберите хотя бы один статус");
      }
      await saveColumn(
        `${url}/columns${c ? `/${c.id}` : ""}`,
        c ? "PUT" : "POST",
        {
          name: requiredText(formData, "name", l("Введите название")),
          position: Number(formData.get("position")),
          status_ids: statusIds,
        },
      );
    }

    loaded.refresh();
  };

  const availableStatuses = useMemo(
    () =>
      board
        ? data.statuses.filter(
            (s) =>
              !board.columns.some(
                (c) =>
                  c.id !== action?.column?.id && c.status_ids.includes(s.id),
              ),
          )
        : [],
    [board, data.statuses, action?.column?.id],
  );

  const canAddColumn = useMemo(
    () =>
      !sharedScheme &&
      Boolean(
        board &&
        data.statuses.some(
          (s) => !board.columns.some((c) => c.status_ids.includes(s.id)),
        ),
      ),
    [sharedScheme, board, data.statuses],
  );

  return {
    state: {
      url,
      loaded,
      board,
      action,
      move,
      busy,
      notice,
      sharedScheme,
      availableStatuses,
      canAddColumn,
    },
    functions: {
      setAction,
      setMove,
      handleDrop,
      saveColumn,
      shiftColumn,
      refreshProject: refresh,
      refreshBoard: loaded.refresh,
      onBoardChanged: changed,
      handleDialogSave,
    },
  };
};
