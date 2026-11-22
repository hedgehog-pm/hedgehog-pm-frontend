import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import "./ProjectTasksPage.scss";
import { useTaskRows } from "../../features/project/useTaskRows";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import ProjectTaskItem from "./components/ProjectTasksItem";
import Select from "../../ui/atoms/select/Select";
import Input from "../../ui/atoms/input/Input";

const ProjectTasksPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useTaskRows();
  const ctx = useProject();

  return (
    <div className="pageWrapper projectScreen projectTasks">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectTasks")}
            </Title>
            <span className="pageSubtitle">{t("descriptionTasksPage")}</span>
          </div>
          <Button variant="secondary" htmlType="submit" className="addButton" onClick={ctx.createTask}>
            {t("createTask")}
          </Button>
        </div>

        <ProjectTabs />

        <section className="filtersRow">
          <Input
            placeholder={t('Поиск задач',{ns:'workspace',defaultValue:'Поиск задач'})}
            inputContainerClassName="projectSearch"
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
            onChange={(val) => functions.setSelectedAssignee((val as string) || "all")}
            options={state.ASSIGNEE_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />
        </section>

        <section className="tableTaskWrapper">
          <div className="tableTaskHeader">
            <span>{t("key")}</span>
            <span>{t("task")}</span>
            <span>{t("status")}</span>
            <span>{t("priority")}</span>
            <span>{t("executor")}</span>
            <span>{t("deadline")}</span>
          </div>

          <div className="tableTaskBody">{!state.filteredTasks.length && <p>{t("ws.noTasks")}</p>}
            {state.filteredTasks.map((task) => (
              <ProjectTaskItem key={task.id} task={task} open={ctx.openTask} />
            ))}
          </div>
        </section>

        <div className="summaryFooter">
          {state.filteredTasks.length} из {ctx.data.tasks.length} задач · {state.totalHours} ч оценки
        </div>
      </main>
    </div>
  );
};

export default ProjectTasksPage;
