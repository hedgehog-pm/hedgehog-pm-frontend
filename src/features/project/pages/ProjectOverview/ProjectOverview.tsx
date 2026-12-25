import { PriorityBadge } from "../../PriorityBadge";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  ProjectOutlined,
} from "@ant-design/icons";
import { DataTable, useText } from "../../../workspaces/components/SectionUI";
import Card from "../../../../ui/atoms/card/Card";
import Title from "../../../../ui/atoms/typography/Title";
import Button from "../../../../ui/atoms/button/Button";
import "./ProjectOverview.scss";
import { useProjectOverview } from "./hooks/useProjectOverview";
import Badge from "../../../../ui/atoms/badge/Badge";
import { Pagination } from "antd";

const ProjectOverview = () => {
  const { t } = useTranslation();
  const l = useText();
  const { state, functions } = useProjectOverview();

  return (
    <div className="projectScreen projectDetail">
      <div className="mainContent">
        <header className="projectHero">
          <div className="heroCopy">
            <span className="heroKey">
              <ProjectOutlined />
              {state.project.key}
            </span>
            <Title level={1}>{state.project.name}</Title>
            {state.description && <p>{state.description}</p>}
          </div>
        </header>

        <div className="overviewCards">
          <Card className="projectPanel statusPanel">
            <header className="panelHeading">
              <h2>
                {l("Статусы задач")}{" "}
                <span className="countChip">
                  {state.stats?.tasks_total ?? "—"}
                </span>
              </h2>
              <Link to={`${state.base}/board`}>
                {t("openBoard")} <ArrowRightOutlined />
              </Link>
            </header>
            <dl className="statusMetrics">
              {state.statusItems.map((item) => (
                <div key={item.id} data-category={item.category}>
                  <dt>
                    <i />
                    {item.name}
                  </dt>
                  <dd>{item.count}</dd>
                </div>
              ))}
            </dl>
            <div className="statusStrip" aria-hidden="true">
              {state.activeStatusStrips.map((item) => (
                <i
                  key={item.id}
                  data-category={item.category}
                  style={{ flexGrow: item.count }}
                />
              ))}
            </div>
          </Card>
          <Card className="projectPanel budgetPanel">
            <header className="panelHeading">
              <h2>{l("Трудозатраты")}</h2>
              <Link to={`${state.base}/time`} aria-label={t("timeTracking")}>
                <ClockCircleOutlined />
              </Link>
            </header>
            <dl>
              {state.budgetMetrics.map((metric) => (
                <div key={metric.key}>
                  <dt>{metric.label}</dt>
                  <dd>{metric.value}</dd>
                </div>
              ))}
            </dl>
            {state.summaryError && (
              <p role="alert">
                {state.summaryError}{" "}
                <Button onClick={functions.refreshSummary}>
                  {t("ws.retry")}
                </Button>
              </p>
            )}
          </Card>
        </div>

        <Card className="projectPanel projectTablePanel">
          <header className="panelHeading">
            <div>
              <h2>{l("Ближайшие сроки")}</h2>
              <p>
                {l("На ближайшие 7 дней")} ·{" "}
                {state.stats?.tasks_due_soon ?? "—"}
                {!!state.stats?.tasks_overdue && (
                  <span className="overdue">
                    {" "}
                    · {l("Просрочено")} · {state.stats.tasks_overdue}
                  </span>
                )}
              </p>
            </div>
            <Link to={`${state.base}/list`}>
              {l("Все задачи")} <ArrowRightOutlined />
            </Link>
          </header>
          <div className="projectDataTable">
            <DataTable
              headers={state.tableHeaders}
              empty={
                state.stats && !state.upcomingRows.length
                  ? l("Открытых задач со сроком пока нет.")
                  : undefined
              }
            >
              {state.upcomingRows.map((row) => (
                <tr
                  key={row.id}
                  className="clickableRow"
                  onClick={() => functions.openTask(row.id)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      functions.openTask(row.id);
                    }
                  }}
                >
                  <td className="projectKey">{row.key}</td>
                  <td className="projectTaskTitle">
                    <button type="button" className="taskLink">
                      {row.title}
                    </button>
                  </td>
                  <td>
                    <Badge className="projectStatus" variant={row.badgeVariant}>
                      {row.statusLabel}
                    </Badge>
                  </td>
                  <td>{row.taskType || "—"}</td>
                  <td>
                    <PriorityBadge name={row.priorityName} />
                  </td>
                  <td>{row.moduleName}</td>
                  <td className="projectNumber">{row.dueDate}</td>
                  <td className="projectNumber">{row.estimateLabel}</td>
                </tr>
              ))}
            </DataTable>
          </div>
        </Card>
        {state.totalCount > state.pageSize && (
          <div className="tablePagination">
            <Pagination
              current={state.currentPage}
              total={state.totalCount}
              pageSize={state.pageSize}
              showSizeChanger={false}
              onChange={functions.setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectOverview;
