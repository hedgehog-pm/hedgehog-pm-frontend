import { TaskFilters } from '../../features/project/TaskFilters'

import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import Title from "../../ui/atoms/typography/Title";
import { useTaskRows } from '../../features/project/useTaskRows'
import { Boards } from '../../features/project/Boards'
const ProjectTaskBoardPage = () => {
  const { t } = useTranslation();
  const rows = useTaskRows();
  const { state }=rows;
  const ctx = useProject();
  const filters = new URLSearchParams()
  if (state.searchQuery.trim()) filters.set('q', state.searchQuery.trim())
  if (state.selectedStatus !== 'all') filters.set('status', state.selectedStatus)
  if (state.module) filters.set('module', state.module)
  if (state.priority) filters.set('priority', state.priority)
  if (state.type) filters.set('task_type', state.type)

  return (
    <div className="pageWrapper projectScreen projectTaskBoard">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("taskBoard")}
            </Title>
            <span className="pageSubtitle">{ctx.data.project.name}</span>
          </div>

        </div>

        <div className="boardArea"><TaskFilters {...rows}/>

        <Boards filters={filters.toString()} /></div>
      </main>
    </div>
  );
};

export default ProjectTaskBoardPage;
