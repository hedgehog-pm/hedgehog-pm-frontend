import { EmptyState } from "../../../../workspaces/components/EmptyState/EmptyState";
import { createPortal } from "react-dom";
import { Dropdown } from "antd";
import { useText } from "../../../../workspaces/components/SectionUI";
import { useProject } from "../../../model/context";
import type { Column } from "../../../model/api";
import type { Task } from "../../../../workspaces/model/tracker";
import styles from "../Board.module.scss";
import { BoardTaskCard } from "./BoardTaskCard";
import { useBoardDrag } from "../hooks/useBoardDrag";

export type Lane = Column & { tasks: Task[] };
export type Destination = { column: number; before?: number };

type BoardCanvasProps = {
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

export const BoardCanvas = ({
  columns,
  sharedScheme,
  filtered,
  busy,
  move,
  configure,
  remove,
  shift,
}: BoardCanvasProps) => {
  const { data } = useProject();
  const l = useText();
  const { state, functions } = useBoardDrag({ columns, busy, move });

  const targetName = columns.find(
    (c) => c.id === state.drag?.dest?.column,
  )?.name;

  return (
    <>
      {state.overflow && (
        <label className={styles.jump}>
          {l("Перейти к колонке")}
          <select
            value=""
            onChange={(e) => functions.scrollToLane(Number(e.target.value))}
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
        ref={state.rootRef}
        tabIndex={0}
        role="region"
        aria-label={l("Колонки доски")}
        className={styles.board}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={functions.handleClickCapture}
      >
        {columns.map((col, index) => {
          const cards = col.tasks;
          const over = state.drag?.dest?.column === col.id;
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

              {cards.map((task) => (
                <BoardTaskCard
                  key={task.id}
                  task={task}
                  col={col}
                  busy={busy}
                  isLineBefore={Boolean(
                    over && state.drag?.dest?.before === task.id,
                  )}
                  isMoving={state.drag?.task.id === task.id}
                  onPointerDown={functions.handlePointerDown}
                  onKeyDown={functions.handleKeyDown}
                />
              ))}

              <footer
                data-line={(over && !state.drag?.dest?.before) || undefined}
              >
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
        {state.drag &&
          [
            state.drag.task.key,
            targetName,
            state.drag.dest?.before
              ? columns
                  .flatMap((c) => c.tasks)
                  .find((t) => t.id === state.drag?.dest?.before)?.key
              : l("В конец колонки"),
          ]
            .filter(Boolean)
            .join(" · ")}
      </span>
      {state.drag?.pointer &&
        createPortal(
          <div
            aria-hidden
            className={styles.ghost}
            style={{ left: state.drag.pointer.x + 12, top: state.drag.pointer.y + 8 }}
          >
            <small>{state.drag.task.key}</small>
            {state.drag.task.title}
          </div>,
          document.body,
        )}
    </>
  );
};
