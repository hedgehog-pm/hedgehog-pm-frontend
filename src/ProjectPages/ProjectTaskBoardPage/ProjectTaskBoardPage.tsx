import { TaskFilters } from '../../features/project/TaskFilters'
import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import Button from "../../ui/atoms/button/Button";
import Title from "../../ui/atoms/typography/Title";
import { useTaskRows } from '../../features/project/useTaskRows'
import { Boards } from '../../features/project/Boards'
const ProjectTaskBoardPage = () => {
  const { t } = useTranslation();
  const rows = useTaskRows();
  const { state }=rows;
  const ctx = useProject();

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
          <Button variant="secondary" htmlType="submit" className="addButton" onClick={ctx.createTask}>
            {t("createTask")}
          </Button>
        </div>

        <ProjectTabs />

        <div className="boardArea"><TaskFilters {...rows}/>

        <Boards visible={state.filteredTasks.map(t=>t.id)} /></div>
      </main>
    </div>
  );
};

export default ProjectTaskBoardPage;
