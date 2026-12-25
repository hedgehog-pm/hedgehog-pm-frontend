import { EmptyState } from "../../components/EmptyState/EmptyState";
import { formatDate } from "../../../project/model/format";
import { useTranslation } from "react-i18next";
import Button from "../../../../ui/atoms/button/Button";
import type { Snapshot } from "../../useOverview";
import styles from "./WorkspaceOverview.module.scss";
import { useWorkspaceOverview } from "./hooks/useWorkspaceOverview";

type WorkspaceOverviewProps = {
  name: string;
  query: string;
  data: Snapshot;
  create: () => void;
  reload: () => void;
  openTask: (project: number, task: number) => void;
  open: (id: number) => void;
  directory: () => void;
};

const WorkspaceOverview = ({
  name,
  query,
  data,
  create,
  reload,
  open,
  openTask,
  directory,
}: WorkspaceOverviewProps) => {
  const { t } = useTranslation();
  const { state } = useWorkspaceOverview({ query, data });

  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>{t("ws.title")}</h1>
          <p>{t("ws.subtitle", { name })}</p>
        </div>
        <Button variant="accent" onClick={() => create()}>
          {t("ws.create")}
        </Button>
      </div>
      {data.failed && (
        <div role="alert" className={styles.alertMessage}>
          {t("ws.fail." + data.failed)}{" "}
          <Button onClick={() => reload()}>{t("ws.retry")}</Button>
        </div>
      )}
      <div className={styles.cards}>
        {state.cards.map(([label, value]) => (
          <section key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            {value === "—" && <small>{t("ws.unavailable")}</small>}
          </section>
        ))}
      </div>
      <div className={styles.columns}>
        <section>
          <h2>{t("ws.active")}</h2>
          <div className={styles.scroll}>
            <table>
              <thead>
                <tr>
                  <th>{t("ws.project")}</th>
                  <th>{t("ws.progressLabel")}</th>
                </tr>
              </thead>
              <tbody>
                {state.activeProjects.map((project) => {
                  const stats = state.summaries.get(project.id);
                  return (
                    <tr key={project.id}>
                      <td>
                        <button onClick={() => open(project.id)}>
                          {project.name}
                        </button>
                        <small>{project.key}</small>
                      </td>
                      <td>
                        {stats
                          ? t("ws.progress", {
                              done: stats.done,
                              total: stats.tasks.length,
                            })
                          : state.pending}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!state.hasProjects &&
            (data.list ? (
              <EmptyState
                compact
                kind={query ? "search" : "folder"}
                title={t(query ? "ws.noMatch" : "ws.empty")}
              />
            ) : (
              <p role="status">
                {t(data.failed ? "ws.unavailable" : "ws.loading")}
              </p>
            ))}
          {state.hasProjects && (
            <Button onClick={() => directory()}>{t("ws.all")}</Button>
          )}
        </section>
        <aside className={styles.activity}>
          <h2>{t("ws.recent")}</h2>
          {state.recentTasks.map(({ project, task }) => (
            <button
              key={task.key}
              onClick={() => openTask(project.id, task.id)}
            >
              {task.key} · {task.title}
              <small>
                {formatDate(task.updated_at, true)} · {project.name}
              </small>
            </button>
          ))}
          {!state.recentTasks.length &&
            (data.summaries ? (
              <EmptyState
                compact
                kind={query ? "search" : "activity"}
                title={t(query ? "ws.noMatch" : "ws.noChanges")}
              />
            ) : (
              <p role="status">
                {t(data.failed ? "ws.unavailable" : "ws.loading")}
              </p>
            ))}
        </aside>
      </div>
    </>
  );
};

export default WorkspaceOverview;
