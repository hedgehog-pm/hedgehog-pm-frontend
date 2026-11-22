import { useTranslation } from "react-i18next";
import "./ProjectTasksPage.scss";
import { useProjectTasksPage } from "./hooks/useProjectTasksPage";
import { useLocation, useNavigate } from "react-router";
import clsx from "clsx";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import ProjectTaskItem from "./components/ProjectTasksItem";
import Select from "../../ui/atoms/select/Select";
import Input from "../../ui/atoms/input/Input";

const ProjectTasksPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useProjectTasksPage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectTasks")}
            </Title>
            <span className="pageSubtitle">{t("descriptionTasksPage")}</span>
          </div>
          <Button variant="secondary" htmlType="submit" className="addButton">
            {t("createTask")}
          </Button>
        </div>

        <nav className="tabsNav">
          {state.PROJECT_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => navigate(tab.key)}
              className={clsx("tabItem", {
                ["tabItemActive"]: location.pathname === tab.key,
              })}
            >
              {tab.label}
            </button>
          ))}
        </nav>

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

          <div className="tableTaskBody">
            {state.filteredTasks.map((task) => (
              <ProjectTaskItem key={task.id} task={task} />
            ))}
          </div>
        </section>

        <div className="summaryFooter">
          {state.filteredTasks.length} из 7 задач · {state.totalHours} ч оценки
        </div>
      </main>
    </div>
  );
};

export default ProjectTasksPage;
