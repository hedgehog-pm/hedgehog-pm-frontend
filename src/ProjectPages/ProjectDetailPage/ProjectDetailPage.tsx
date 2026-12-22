import { PriorityBadge } from "../../features/project/PriorityBadge";
import { useCallback } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  ProjectOutlined,
} from "@ant-design/icons";
import { duration, formatDate } from "../../features/project/format";
import { pathFor, type ProjectSummary } from "../../features/project/api";
import { request } from "../../features/workspaces/model/tracker";
import { useLoad } from "../../features/project/useLoad";
import { useProject } from "../../features/project/context";
import {
  DataTable,
  useText,
} from "../../features/workspaces/components/SectionUI";
import { useTrackerLabel } from "../../features/workspaces/trackerLabel";
import Card from "../../ui/atoms/card/Card";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";

import "./ProjectDetailPage.scss";

export default function ProjectDetailPage() {
  const { data, local, base, openTask } = useProject();
  const { t } = useTranslation();
  const l = useText();
  const label = useTrackerLabel();
  const summary = useLoad(
    useCallback(
      (signal) =>
        request<ProjectSummary>(pathFor(data.project.id) + "/summary", {
          signal,
        }),
      [data],
    ),
  );
  const stats = summary.value;
  const description = local.projectNotes?.[data.project.id]?.description;
  const counts = new Map<number, number>();
  for (const task of data.tasks)
    counts.set(task.status_id, (counts.get(task.status_id) ?? 0) + 1);

  return (
    <div className="projectScreen projectDetail">
      <div className="mainContent">
        <header className="projectHero">
          <div className="heroCopy">
            <span className="heroKey">
              <ProjectOutlined />
              {data.project.key}
            </span>
            <Title level={1}>{data.project.name}</Title>
            {description && <p>{description}</p>}
          </div>
        </header>

        <div className="overviewCards">
          <Card className="projectPanel statusPanel">
            <header className="panelHeading">
              <h2>
                {l("Статусы задач")}{" "}
                <span className="countChip">{stats?.tasks_total ?? "—"}</span>
              </h2>
              <Link to={base + "/board"}>
                {t("openBoard")} <ArrowRightOutlined />
              </Link>
            </header>
            <dl className="statusMetrics">
              {data.statuses.map((status) => (
                <div key={status.id} data-category={status.category}>
                  <dt>
                    <i />
                    {label(status.name)}
                  </dt>
                  <dd>{counts.get(status.id) ?? 0}</dd>
                </div>
              ))}
            </dl>
            <div className="statusStrip" aria-hidden="true">
              {data.statuses
                .filter((status) => counts.has(status.id))
                .map((status) => (
                  <i
                    key={status.id}
                    data-category={status.category}
                    style={{ flexGrow: counts.get(status.id) }}
                  />
                ))}
            </div>
          </Card>
          <Card className="projectPanel budgetPanel">
            <header className="panelHeading">
              <h2>{l("Трудозатраты")}</h2>
              <Link to={base + "/time"} aria-label={t("timeTracking")}>
                <ClockCircleOutlined />
              </Link>
            </header>
            <dl>
              {[
                [
                  l("Общая оценка"),
                  stats?.total_estimate_seconds == null
                    ? "—"
                    : duration(stats.total_estimate_seconds),
                ],
                [
                  l("Затрачено"),
                  stats ? duration(stats.total_time_spent_seconds) : "—",
                ],
                [l("Активные задачи"), stats?.tasks_open ?? "—"],
              ].map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {summary.error && (
              <p role="alert">
                {summary.error}{" "}
                <Button onClick={summary.refresh}>{t("ws.retry")}</Button>
              </p>
            )}
          </Card>
        </div>

        <Card className="projectPanel projectTablePanel">
          <header className="panelHeading">
            <div>
              <h2>{l("Ближайшие сроки")}</h2>
              <p>
                {l("На ближайшие 7 дней")} · {stats?.tasks_due_soon ?? "—"}
                {!!stats?.tasks_overdue && (
                  <span className="overdue">
                    {" "}
                    · {l("Просрочено")} · {stats.tasks_overdue}
                  </span>
                )}
              </p>
            </div>
            <Link to={base + "/list"}>
              {l("Все задачи")} <ArrowRightOutlined />
            </Link>
          </header>
          <div className="projectDataTable">
            <DataTable
              headers={[
                t("key"),
                t("name"),
                t("status"),
                t("priority"),
                t("deadline"),
              ]}
              empty={
                stats && !stats.upcoming_tasks.length
                  ? l("Открытых задач со сроком пока нет.")
                  : undefined
              }
            >
              {stats?.upcoming_tasks.map((task) => (
                <tr key={task.id}>
                  <td className="projectKey">{task.key}</td>
                  <td>
                    <button
                      className="taskLink"
                      onClick={() => openTask(task.id)}
                    >
                      {task.title}
                    </button>
                  </td>
                  <td>
                    {label(
                      data.statuses.find((s) => s.id === task.status_id)?.name,
                    )}
                  </td>
                  <td>
                    <PriorityBadge
                      name={
                        data.priorities.find((p) => p.id === task.priority_id)
                          ?.name
                      }
                    />
                  </td>
                  <td>{formatDate(task.due_date)}</td>
                </tr>
              ))}
            </DataTable>
          </div>
        </Card>
      </div>
    </div>
  );
}
