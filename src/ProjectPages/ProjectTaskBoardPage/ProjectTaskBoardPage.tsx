import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import Button from "../../ui/atoms/button/Button";
import Input from "../../ui/atoms/input/Input";
import Select from "../../ui/atoms/select/Select";
import Title from "../../ui/atoms/typography/Title";
import { useTaskRows } from '../../features/project/useTaskRows'
import { Boards } from '../../features/project/Boards'
import "./ProjectTaskBoardPage.scss";


const ProjectTaskBoardPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useTaskRows();
  const ctx = useProject();

  return (
    <div className="pageWrapper">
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

        <section className="filtersRow">
          <Input
            placeholder="Поиск задач"
            value={state.searchQuery}
            onChange={functions.setSearchQuery}
            className="searchInput"
            variant="borderless"
          />

          <Select
            value={state.selectedStatus}
            onChange={(val) =>
              functions.setSelectedStatus((val as string) || "all")
            }
            options={state.STATUS_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />

          <Select
            value={state.selectedAssignee}
            onChange={(val) =>
              functions.setSelectedAssignee((val as string) || "all")
            }
            options={state.ASSIGNEE_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />
        </section>

        <Boards visible={state.filteredTasks.map(t=>t.id)} />
      </main>
    </div>
  );
};

export default ProjectTaskBoardPage;
