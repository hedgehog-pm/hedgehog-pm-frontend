import {
  ArrowLeftOutlined,
  CloseOutlined,
  EditOutlined,
  ExportOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { Link } from "react-router";
import Button from "../../../../../ui/atoms/button/Button";
import { type Task } from "../../../../workspaces/model/tracker";
import { TaskTransitions } from "../../../../workspaces/components/TaskTransitions";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { type ProjectData } from "../../../model/api";
import { duration, formatDate } from "../../../model/format";
import styles from "../TaskView.module.scss";
import priorityStyles from "../../../PriorityBadge.module.scss";
import type { useTaskView } from "../hooks/useTaskView";
import { useTranslation } from "react-i18next";

type SurfaceHookResult = ReturnType<typeof useTaskView>;

interface TaskViewContentProps {
  task: Task;
  data: ProjectData;
  base: string;
  full?: boolean;
  close: () => void;
  refresh: () => void;
  editTask: (id: number) => void;
  logTime: (id: number) => void;
  state: SurfaceHookResult["state"];
  functions: SurfaceHookResult["functions"];
}

const TaskViewContent = ({
  task,
  data,
  base,
  full,
  close,
  refresh,
  editTask,
  logTime,
  state,
  functions,
}: TaskViewContentProps) => {
  const { t } = useTranslation();
  const label = useTrackerLabel();

  const Heading = full ? "h1" : "h2";

  return (
    <article className={styles.task} data-full={!!full}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <span className={styles.key}>{task.key}</span>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => editTask(task.id)}
          >
            {t("editTask")}
          </Button>

          {full ? (
            <Button
              size="small"
              variant="ghost"
              icon={<ArrowLeftOutlined />}
              onClick={close}
            >
              {t("back")}
            </Button>
          ) : (
            <>
              <Link
                to={`${base}/task/${task.id}`}
                state={{ returnTo: state.returnTo }}
              >
                <ExportOutlined /> {t("openPage")}
              </Link>
              <Button
                size="small"
                variant="ghost"
                aria-label={t("close")}
                icon={<CloseOutlined />}
                onClick={close}
              />
            </>
          )}
        </div>
        <Heading>{task.title}</Heading>
      </header>

      <div className={styles.columns}>
        <section className={styles.body}>
          <h3>{t("description")}</h3>
          <p className={styles.description}>
            {task.description || t("noDescription")}
          </p>

          {!!state.logs.value?.length && (
            <section className={styles.journal}>
              <h3>{t("timeJournal")}</h3>
              <ul>
                {state.logs.value.map((entry) => (
                  <li key={entry.id}>
                    <time dateTime={entry.started_at}>
                      {formatDate(entry.started_at, true)}
                    </time>
                    <strong>{duration(entry.time_spent_seconds)}</strong>
                    {entry.comment && <p>{entry.comment}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <aside className={styles.details}>
          <TaskTransitions
            project={data.project.id}
            task={task.id}
            current={state.currentStatusName}
            changed={refresh}
          />

          <label>
            {t("priority")}
            <select
              className={priorityStyles.picker}
              data-priority={state.currentPrioritySlug}
              value={task.priority_id}
              disabled={state.savingPriority}
              onChange={(e) =>
                void functions.updatePriority(Number(e.target.value))
              }
            >
              {data.priorities.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {label(p.name)}
                </option>
              ))}
            </select>
          </label>
          {state.priorityError && <p role="alert">{state.priorityError}</p>}

          <dl>
            {state.detailFields.map((field) => (
              <div key={field.name}>
                <dt>{field.name}</dt>
                <dd>{field.value || "—"}</dd>
              </div>
            ))}
          </dl>

          <section className={styles.budget}>
            <h3>{t("timeTracking")}</h3>
            <dl>
              <div>
                <dt>{t("estimationTime")}</dt>
                <dd>{state.estimateLabel}</dd>
              </div>
              <div>
                <dt>{t("spent")}</dt>
                <dd>{state.spentLabel}</dd>
              </div>
            </dl>

            {state.logs.error && (
              <p role="alert">
                {state.logs.error}{" "}
                <Button onClick={state.logs.refresh}>{t("repeat")}</Button>
              </p>
            )}

            <Button
              size="small"
              icon={<ClockCircleOutlined />}
              onClick={() => logTime(task.id)}
            >
              {t("recordTime")}
            </Button>
          </section>

          {full && (
            <Button
              size="small"
              variant="ghost"
              onClick={() => functions.setDeleting(true)}
            >
              {t("deleteTask")}
            </Button>
          )}
        </aside>
      </div>
    </article>
  );
};

export default TaskViewContent;
