import { type KeyboardEvent, type PointerEvent } from "react";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  FolderOutlined,
} from "@ant-design/icons";
import clsx from "clsx";
import dayjs from "dayjs";
import { PriorityBadge } from "../../../PriorityBadge";
import { duration, formatDate } from "../../../model/format";
import { useText } from "../../../../workspaces/components/SectionUI";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { useProject } from "../../../model/context";
import type { Lane } from "./BoardCanvas";
import type { Task } from "../../../../workspaces/model/tracker";
import styles from "../Board.module.scss";

interface BoardTaskCardProps {
  task: Task;
  col: Lane;
  busy: boolean;
  isLineBefore: boolean;
  isMoving: boolean;
  onPointerDown: (e: PointerEvent, task: Task) => void;
  onKeyDown: (e: KeyboardEvent, task: Task, col: Lane) => void;
}

export const BoardTaskCard = ({
  task,
  col,
  busy,
  isLineBefore,
  isMoving,
  onPointerDown,
  onKeyDown,
}: BoardTaskCardProps) => {
  const { data, openTask } = useProject();
  const l = useText();
  const label = useTrackerLabel();

  const module = data.modules.find((m) => m.id === task.module_id);
  const statusObj = data.statuses.find((s) => s.id === task.status_id);

  const isOverdue = Boolean(
    task.due_date &&
    statusObj?.category !== "done" &&
    dayjs(task.due_date).startOf("day").isBefore(dayjs().startOf("day")),
  );

  return (
    <article
      data-card={task.id}
      data-line={isLineBefore || undefined}
      data-moving={isMoving || undefined}
      className={clsx(styles.card, styles.clickableCard, {
        [styles.overdueCard]: isOverdue,
      })}
      onPointerDown={(e) => onPointerDown(e, task)}
      onClick={(e) => {
        if ((e.target as Element).closest("[data-grip]")) return;
        openTask(task.id);
      }}
    >
      <div className={styles.key}>
        {task.key}
        <button
          data-grip={task.id}
          type="button"
          className={styles.grip}
          disabled={busy}
          title={l("Перетащить задачу")}
          aria-label={`${l("Перетащить задачу")} ${task.key}`}
          aria-describedby="board-drag-help"
          onKeyDown={(e) => onKeyDown(e, task, col)}
        >
          ⠿
        </button>
      </div>

      <button type="button" className={styles.title}>
        {task.title}
      </button>

      {task.description && <p className={styles.excerpt}>{task.description}</p>}

      <div className={styles.tags}>
        <PriorityBadge
          name={data.priorities.find((p) => p.id === task.priority_id)?.name}
        />
        <span>
          {label(data.types.find((t) => t.id === task.task_type_id)?.name)}
        </span>
        {col.status_ids.length > 1 && <span>{label(statusObj?.name)}</span>}
      </div>

      {(module || task.due_date || task.estimate_seconds != null) && (
        <div className={styles.facts}>
          {module && (
            <span title={l("Модуль")}>
              <FolderOutlined />
              {module.name}
            </span>
          )}
          {task.due_date && (
            <span
              title={l("Срок")}
              className={clsx({ [styles.overdueDate]: isOverdue })}
            >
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
};
