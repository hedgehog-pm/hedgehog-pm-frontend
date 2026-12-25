import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { Task } from "../../../../workspaces/model/tracker";
import type { Destination, Lane } from "../components/BoardCanvas";

export type DragState = {
  task: Task;
  dest?: Destination;
  pointer?: { x: number; y: number };
};

interface useBoardDragProps {
  columns: Lane[];
  busy: boolean;
  move: (task: Task, dest: Destination) => void;
}

export const useBoardDrag = ({ columns, busy, move }: useBoardDragProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const releaseListeners = useRef<(() => void) | null>(null);
  const active = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const savedFocus = useRef<number | null>(null);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [overflow, setOverflow] = useState(false);

  const show = (next: DragState | null) => {
    active.current = next;
    setDrag(next);
  };

  const stop = (commit = false) => {
    const current = active.current;
    releaseListeners.current?.();
    releaseListeners.current = null;
    show(null);

    if (commit && current?.dest) {
      if (!current.pointer) savedFocus.current = current.task.id;
      move(current.task, current.dest);
    }
  };

  const hit = (
    x: number,
    y: number,
    taskId: number,
  ): Destination | undefined => {
    const lane = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-lane]");
    if (!lane || !rootRef.current?.contains(lane)) return;

    const cards = Array.from(lane.querySelectorAll<HTMLElement>("[data-card]"));
    const before = cards.find((card) => {
      const box = card.getBoundingClientRect();
      return (
        Number(card.dataset.card) !== taskId && y < box.top + box.height / 2
      );
    });

    return {
      column: Number(lane.dataset.lane),
      before: before ? Number(before.dataset.card) : undefined,
    };
  };

  const handlePointerDown = (e: PointerEvent, task: Task) => {
    suppressClick.current = false;
    if (busy || e.button !== 0 || !e.isPrimary) return;

    const handle = (e.target as Element).closest("[data-grip]");
    if (!handle && e.pointerType !== "mouse") return;

    releaseListeners.current?.();
    const startX = e.clientX;
    const startY = e.clientY;
    const pointerId = e.pointerId;

    const update = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (!event.buttons) {
        stop();
        return;
      }
      if (
        !active.current &&
        Math.hypot(event.clientX - startX, event.clientY - startY) < 6
      ) {
        return;
      }

      event.preventDefault();
      suppressClick.current = true;
      show({
        task,
        dest: hit(event.clientX, event.clientY, task.id),
        pointer: { x: event.clientX, y: event.clientY },
      });
    };

    const finish = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (active.current?.pointer) {
        active.current = {
          ...active.current,
          dest: hit(event.clientX, event.clientY, task.id),
        };
      }
      stop(event.type === "pointerup");
    };

    window.addEventListener("pointermove", update, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);

    releaseListeners.current = () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  };

  const pointerActive = !!drag?.pointer;
  useEffect(() => {
    if (!pointerActive) return;

    let frame = 0;
    const edge = (p: number, low: number, high: number) =>
      p < low + 48
        ? -Math.min(16, Math.ceil((low + 48 - p) / 3))
        : p > high - 48
          ? Math.min(16, Math.ceil((p - high + 48) / 3))
          : 0;

    const tick = () => {
      const board = rootRef.current;
      const current = active.current;
      if (!board || !current?.pointer) return;

      const { x, y } = current.pointer;
      const rect = board.getBoundingClientRect();
      const dx = edge(x, rect.left, rect.right);
      const dy = edge(y, 0, window.innerHeight);

      if (dx || dy) {
        board.scrollLeft += dx;
        if (dy) window.scrollBy(0, dy);
        const dest = hit(x, y, current.task.id);
        if (
          dest?.column !== current.dest?.column ||
          dest?.before !== current.dest?.before
        ) {
          show({ ...current, dest });
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pointerActive]);

  useEffect(() => {
    const cancel = () => {
      releaseListeners.current?.();
      releaseListeners.current = null;
      active.current = null;
      setDrag(null);
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };

    window.addEventListener("keydown", escape);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("blur", cancel);
      releaseListeners.current?.();
    };
  }, []);

  useEffect(() => {
    if (!busy && savedFocus.current !== null) {
      rootRef.current
        ?.querySelector<HTMLButtonElement>(
          `[data-grip="${savedFocus.current}"]`,
        )
        ?.focus();
      savedFocus.current = null;
    }
  }, [busy, columns]);

  const handleKeyDown = (e: KeyboardEvent, task: Task, col: Lane) => {
    if (busy) return;
    const current = active.current;

    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (current) {
        stop(true);
        return;
      }
      const cards = col.tasks;
      show({
        task,
        dest: {
          column: col.id,
          before: cards[cards.findIndex((t) => t.id === task.id) + 1]?.id,
        },
      });
      return;
    }

    if (e.key === "Tab" && current) {
      stop();
      return;
    }

    if (!current?.dest || !e.key.startsWith("Arrow")) return;
    e.preventDefault();

    const index = columns.findIndex((c) => c.id === current.dest!.column);
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    const target =
      columns[Math.max(0, Math.min(columns.length - 1, index + delta))];
    const cards = target.tasks.filter((t) => t.id !== task.id);
    const old = cards.findIndex((t) => t.id === current.dest!.before);
    const pos = Math.max(
      0,
      Math.min(
        cards.length,
        (old < 0 ? cards.length : old) +
          (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0),
      ),
    );
    const before = cards[pos]?.id;

    show({ task, dest: { column: target.id, before } });
    const anchor = before
      ? `[data-card="${before}"]`
      : `[data-lane="${target.id}"]`;
    rootRef.current
      ?.querySelector(anchor)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  useEffect(() => {
    const board = rootRef.current;
    if (!board) return;

    const measure = () => {
      if (board) setOverflow(board.scrollWidth > board.clientWidth + 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    measure();

    return () => observer.disconnect();
  }, [columns.length]);

  const handleClickCapture = (e: MouseEvent) => {
    if (suppressClick.current && e.detail !== 0) {
      e.stopPropagation();
      e.preventDefault();
      suppressClick.current = false;
    }
  };

  const scrollToLane = (columnId: number) => {
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-lane="${columnId}"]`)
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  };

  return {
    state: {
      rootRef,
      drag,
      overflow,
    },
    functions: {
      handlePointerDown,
      handleKeyDown,
      handleClickCapture,
      scrollToLane,
    },
  };
};
