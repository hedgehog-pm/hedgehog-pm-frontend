import {
  CalendarOutlined,
  ClockCircleOutlined,
  FolderOutlined,
} from "@ant-design/icons";
import { PriorityBadge } from "./PriorityBadge";
import { EmptyState } from "../workspaces/components/EmptyState/EmptyState";
import { duration, formatDate } from "./format";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { Dropdown } from "antd";
import { useText } from "../workspaces/components/SectionUI";
import { useTrackerLabel } from "../workspaces/trackerLabel";
import { useProject } from "./context";
import type { Column } from "./api";
import type { Task } from "../workspaces/model/tracker";
import styles from "./Board.module.scss";

export type Lane = Column & { tasks: Task[] };
export type Destination = { column: number; before?: number };
type Props = {
  columns: Lane[];
  sharedScheme: boolean;
  filtered: boolean;
  busy: boolean;
  move: (task: Task, dest: Destination) => void;
  configure: (col: Column) => void;
  remove: (col: Column) => void;
  shift: (col: Column, offset: number) => void;
};
type Drag = {
  task: Task;
  dest?: Destination;
  pointer?: { x: number; y: number };
};

export function BoardCanvas({
  columns,
  sharedScheme,
  filtered,
  busy,
  move,
  configure,
  remove,
  shift,
}: Props) {
  const { data, openTask } = useProject();
  const l = useText(),
    label = useTrackerLabel();
  const root = useRef<HTMLDivElement>(null);
  const releaseListeners = useRef<(() => void) | null>(null);
  const active = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const suppressClick = useRef(false);
  const savedFocus = useRef<number | null>(null);

  function show(next: Drag | null) {
    active.current = next;
    setDrag(next);
  }
  function stop(commit = false) {
    const current = active.current;
    releaseListeners.current?.();
    releaseListeners.current = null;
    show(null);
    if (commit && current?.dest) {
      if (!current.pointer) savedFocus.current = current.task.id;
      move(current.task, current.dest);
    }
  }
  function hit(x: number, y: number, taskId: number): Destination | undefined {
    const lane = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-lane]");
    if (!lane || !root.current?.contains(lane)) return;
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
  }
  function pointerDown(e: PointerEvent, task: Task) {
    suppressClick.current = false;
    if (busy || e.button !== 0 || !e.isPrimary) return;
    const handle = (e.target as Element).closest("[data-grip]");
    if (!handle && e.pointerType !== "mouse") return;
    releaseListeners.current?.();
    const startX = e.clientX,
      startY = e.clientY,
      pointerId = e.pointerId;
    function update(event: globalThis.PointerEvent) {
      if (event.pointerId !== pointerId) return;
      if (!event.buttons) {
        stop();
        return;
      }
      if (
        !active.current &&
        Math.hypot(event.clientX - startX, event.clientY - startY) < 6
      )
        return;
      event.preventDefault();
      suppressClick.current = true;
      show({
        task,
        dest: hit(event.clientX, event.clientY, task.id),
        pointer: { x: event.clientX, y: event.clientY },
      });
    }
    function finish(event: globalThis.PointerEvent) {
      if (event.pointerId !== pointerId) return;
      if (active.current?.pointer)
        active.current = {
          ...active.current,
          dest: hit(event.clientX, event.clientY, task.id),
        };
      stop(event.type === "pointerup");
    }
    window.addEventListener("pointermove", update, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    releaseListeners.current = () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }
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
    function tick() {
      const board = root.current,
        current = active.current;
      if (!board || !current?.pointer) return;
      const { x, y } = current.pointer,
        rect = board.getBoundingClientRect();
      const dx = edge(x, rect.left, rect.right),
        dy = edge(y, 0, window.innerHeight);
      if (dx || dy) {
        board.scrollLeft += dx;
        if (dy) window.scrollBy(0, dy);
        const dest = hit(x, y, current.task.id);
        if (
          dest?.column !== current.dest?.column ||
          dest?.before !== current.dest?.before
        )
          show({ ...current, dest });
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pointerActive]);
  useEffect(() => {
    function cancel() {
      releaseListeners.current?.();
      releaseListeners.current = null;
      active.current = null;
      setDrag(null);
    }
    function escape(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") cancel();
    }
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
      root.current
        ?.querySelector<HTMLButtonElement>(
          '[data-grip="' + savedFocus.current + '"]',
        )
        ?.focus();
      savedFocus.current = null;
    }
  }, [busy, columns]);
  function keyboard(e: KeyboardEvent, task: Task, col: Lane) {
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
      ? '[data-card="' + before + '"]'
      : '[data-lane="' + target.id + '"]';
    root.current
      ?.querySelector(anchor)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const board = root.current;
    if (!board) return;
    function measure() {
      if (board) setOverflow(board.scrollWidth > board.clientWidth + 1);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    measure();
    return () => observer.disconnect();
  }, [columns.length]);
  const targetName = columns.find((c) => c.id === drag?.dest?.column)?.name;
  return (
    <>
      {overflow && (
        <label className={styles.jump}>
          {l("Перейти к колонке")}
          <select
            value=""
            onChange={(e) =>
              root.current
                ?.querySelector<HTMLElement>(
                  '[data-lane="' + Number(e.target.value) + '"]',
                )
                ?.scrollIntoView({ inline: "center", block: "nearest" })
            }
          >
            <option value="" disabled>
              {l("Выбрать колонку")}
            </option>
            {columns.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div
        ref={root}
        tabIndex={0}
        role="region"
        aria-label={l("Колонки доски")}
        className={styles.board}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(e) => {
          if (suppressClick.current && e.detail !== 0) {
            e.stopPropagation();
            e.preventDefault();
            suppressClick.current = false;
          }
        }}
      >
        {columns.map((col, index) => {
          const cards = col.tasks;
          const over = drag?.dest?.column === col.id;
          const category = data.statuses.find((status) =>
            col.status_ids.includes(status.id),
          )?.category;
          return (
            <section
              key={col.id}
              data-lane={col.id}
              data-category={category}
              className={styles.lane}
              data-over={over || undefined}
              aria-label={col.name}
            >
              <header>
                <strong>{col.name}</strong>
                <span>{cards.length}</span>
                {!sharedScheme && (
                  <Dropdown
                    trigger={["click"]}
                    menu={{
                      items: [
                        {
                          key: "edit",
                          label: l("Настроить колонку"),
                          onClick: () => configure(col),
                        },
                        {
                          key: "left",
                          label: l("Сдвинуть влево"),
                          disabled: index === 0,
                          onClick: () => shift(col, -1),
                        },
                        {
                          key: "right",
                          label: l("Сдвинуть вправо"),
                          disabled: index === columns.length - 1,
                          onClick: () => shift(col, 1),
                        },
                        {
                          key: "delete",
                          label: l("Удалить колонку"),
                          danger: true,
                          onClick: () => remove(col),
                        },
                      ],
                    }}
                  >
                    <button
                      disabled={busy}
                      className={styles.icon}
                      aria-label={l("Настроить колонку") + " · " + col.name}
                    >
                      ⋯
                    </button>
                  </Dropdown>
                )}
              </header>
              {cards.map((task) => {
                const module = data.modules.find(
                  (m) => m.id === task.module_id,
                );
                return (
                  <article
                    key={task.id}
                    data-card={task.id}
                    data-line={
                      (over && drag?.dest?.before === task.id) || undefined
                    }
                    data-moving={drag?.task.id === task.id || undefined}
                    className={styles.card}
                    onPointerDown={(e) => pointerDown(e, task)}
                  >
                    <div className={styles.key}>
                      {task.key}
                      <button
                        data-grip={task.id}
                        type="button"
                        className={styles.grip}
                        disabled={busy}
                        title={l("Перетащить задачу")}
                        aria-label={l("Перетащить задачу") + " " + task.key}
                        aria-describedby="board-drag-help"
                        onKeyDown={(e) => keyboard(e, task, col)}
                      >
                        ⠿
                      </button>
                    </div>
                    <button
                      className={styles.title}
                      onClick={() => openTask(task.id)}
                    >
                      {task.title}
                    </button>
                    {task.description && (
                      <p className={styles.excerpt}>{task.description}</p>
                    )}
                    <div className={styles.tags}>
                      <PriorityBadge
                        name={
                          data.priorities.find((p) => p.id === task.priority_id)
                            ?.name
                        }
                      />
                      <span>
                        {label(
                          data.types.find((t) => t.id === task.task_type_id)
                            ?.name,
                        )}
                      </span>
                      {col.status_ids.length > 1 && (
                        <span>
                          {label(
                            data.statuses.find((s) => s.id === task.status_id)
                              ?.name,
                          )}
                        </span>
                      )}
                    </div>
                    {(module ||
                      task.due_date ||
                      task.estimate_seconds != null) && (
                      <div className={styles.facts}>
                        {module && (
                          <span title={l("Модуль")}>
                            <FolderOutlined />
                            {module.name}
                          </span>
                        )}
                        {task.due_date && (
                          <span title={l("Срок")}>
                            <CalendarOutlined />
                            {formatDate(task.due_date)}
                          </span>
                        )}
                        {task.estimate_seconds != null && (
                          <span title={l("Оценка")}>
                            <ClockCircleOutlined />
                            {duration(task.estimate_seconds)}
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
              <footer data-line={(over && !drag?.dest?.before) || undefined}>
                {!cards.length && (
                  <EmptyState
                    compact
                    kind={filtered ? "search" : "tasks"}
                    title={l(filtered ? "Нет совпадений" : "Пока нет задач")}
                  />
                )}
              </footer>
            </section>
          );
        })}
      </div>
      <span className={styles.sr} id="board-drag-help">
        {l(
          "Пробел — взять или положить, стрелки — выбрать позицию, Escape — отменить.",
        )}
      </span>
      <span className={styles.sr} role="status">
        {drag &&
          [
            drag.task.key,
            targetName,
            drag.dest?.before
              ? columns
                  .flatMap((c) => c.tasks)
                  .find((t) => t.id === drag.dest?.before)?.key
              : l("В конец колонки"),
          ]
            .filter(Boolean)
            .join(" · ")}
      </span>
      {drag?.pointer &&
        createPortal(
          <div
            aria-hidden
            className={styles.ghost}
            style={{ left: drag.pointer.x + 12, top: drag.pointer.y + 8 }}
          >
            <small>{drag.task.key}</small>
            {drag.task.title}
          </div>,
          document.body,
        )}
    </>
  );
}
