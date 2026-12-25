import { useTranslation } from "react-i18next";
import { useTaskRows } from "../../hooks/useTaskRows";
import { TaskFilters } from "../../components/TaskFilters/TaskFilters";
import { useProject } from "../../model/context";
import { duration } from "../../model/format";
import Card from "../../../../ui/atoms/card/Card";
import Title from "../../../../ui/atoms/typography/Title";
import { ProjectTasksItem } from "./components/ProjectTasksItem";
import "./ProjectTasks.scss";
import { DataTable } from "../../../workspaces/components/SectionUI";
import { useProjectTasks } from "./hooks/useProjectTasks";
import { ClockCircleOutlined, PlusOutlined } from "@ant-design/icons";
import Button from "../../../../ui/atoms/button/Button";
import { Pagination } from "antd";

export default function ProjectTasksPage() {
  const { t } = useTranslation();

  const rows = useTaskRows();
  const tasks = rows.state.filteredTasks;
  const { data, createTask, logTime } = useProject();
  const { state, functions } = useProjectTasks(tasks);

  const empty = !tasks.length
    ? t(data.tasks.length ? "ws.noMatch" : "ws.noTasks")
    : undefined;

  return (
    <div className="projectScreen projectTasks">
      <div className="mainContent">
        <header className="projectPageHeader">
          <Title level={1}>
            {t("tasks")} <span className="countChip">{data.tasks.length}</span>
          </Title>
          <div className="headerActions">
            <Button
              variant="secondary"
              icon={<ClockCircleOutlined />}
              onClick={() => logTime()}
            >
              {t("recordTime")}
            </Button>
            <Button
              variant="accent"
              icon={<PlusOutlined />}
              onClick={createTask}
            >
              {t("createTask")}
            </Button>
          </div>
        </header>
        <Card className="projectPanel projectTablePanel">
          <TaskFilters
            {...rows}
            actions={
              <span className="filterSummary">
                {t("shown")}{" "}
                <b>
                  {state.paginatedTasks.length} / {tasks.length}
                </b>{" "}
                · {t("estimationTime")}{" "}
                <b>{duration(rows.state.totalEstimate)}</b>
              </span>
            }
          />
          <div className="projectDataTable">
            <DataTable headers={state.headers} empty={empty}>
              {state.paginatedTasks.map((task) => (
                <ProjectTasksItem key={task.id} task={task} />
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
}
