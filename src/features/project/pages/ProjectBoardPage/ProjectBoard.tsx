import { TaskFilters } from "../../components/TaskFilters/TaskFilters";
import { useProject } from "../../model/context";
import { useTranslation } from "react-i18next";
import Title from "../../../../ui/atoms/typography/Title";
import { useTaskRows } from "../../hooks/useTaskRows";
import Boards from "./components/Boards";
import Button from "../../../../ui/atoms/button/Button";
import { PlusOutlined } from "@ant-design/icons";
import { useMemo } from "react";

const ProjectBoard = () => {
  const { t } = useTranslation();
  const { createTask } = useProject();
  const rows = useTaskRows();
  const { state } = rows;

  const filters = useMemo(() => {
    const params = new URLSearchParams();

    if (state.searchQuery.trim()) params.set("q", state.searchQuery.trim());

    if (state.selectedStatus !== "all")
      params.set("status", state.selectedStatus);

    if (state.module) params.set("module", state.module);

    if (state.priority) params.set("priority", state.priority);

    if (state.type) params.set("task_type", state.type);

    return params.toString();
  }, [
    state.searchQuery,
    state.selectedStatus,
    state.module,
    state.priority,
    state.type,
  ]);

  return (
    <div className="pageWrapper projectScreen projectTaskBoard">
      <main className="mainContent">
        <header className="projectPageHeader">
          <Title level={1}>{t("taskBoard")}</Title>

          <div className="headerActions">
            <Button
              variant="accent"
              icon={<PlusOutlined />}
              onClick={createTask}
            >
              {t("createTask")}
            </Button>
          </div>
        </header>
        <div className="boardArea">
          <TaskFilters {...rows} />
          <Boards filters={filters.toString()} />
        </div>
      </main>
    </div>
  );
};

export default ProjectBoard;
