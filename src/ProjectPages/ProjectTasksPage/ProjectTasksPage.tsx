import { useTranslation } from "react-i18next";
import { useTaskRows } from "../../features/project/useTaskRows";
import { TaskFilters } from "../../features/project/TaskFilters";
import { useProject } from "../../features/project/context";
import { duration } from "../../features/project/format";
import { useText } from "../../features/workspaces/components/SectionUI";
import Card from "../../ui/atoms/card/Card";
import Title from "../../ui/atoms/typography/Title";
import { ProjectTasksTable } from "./components/ProjectTasksItem";
import "./ProjectTasksPage.scss";

export default function ProjectTasksPage() {
  const { t } = useTranslation();
  const l = useText();
  const rows = useTaskRows();
  const { data } = useProject();
  const tasks = rows.state.filteredTasks;
  return (
    <div className="projectScreen projectTasks">
      <div className="mainContent">
        <header className="projectPageHeader">
          <Title level={1}>
            {l("Задачи")} <span className="countChip">{data.tasks.length}</span>
          </Title>
        </header>
        <Card className="projectPanel projectTablePanel">
          <TaskFilters
            {...rows}
            actions={
              <span className="filterSummary">
                {l("Показано")}{" "}
                <b>
                  {tasks.length} / {data.tasks.length}
                </b>{" "}
                · {l("Оценка")} <b>{duration(rows.state.totalEstimate)}</b>
              </span>
            }
          />
          <ProjectTasksTable
            tasks={tasks}
            empty={
              !tasks.length
                ? t(data.tasks.length ? "ws.noMatch" : "ws.noTasks")
                : undefined
            }
          />
        </Card>
      </div>
    </div>
  );
}
