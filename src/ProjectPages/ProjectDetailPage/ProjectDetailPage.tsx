import { useTranslation } from "react-i18next";
import { useProjectDetailPage } from "./hooks/useProjectDetailPage";
import "./ProjectDetailPage.scss";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import { useLocation, useNavigate } from "react-router";
import clsx from "clsx";
import ProjectDetailItem from "./components/ProjectDetailItem";
import ProjectTaskItem from "./components/ProjectTaskItem";

const ProjectDetailPage = () => {
  const { t } = useTranslation();
  const { state } = useProjectDetailPage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              Перезапуск сайта
            </Title>
            <span className="pageSubtitle">
              Новый сайт, навигация и сыенарии авторизации
            </span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="createTaskButton"
          >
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

        <div className="projectDetailList">
          {state.projectDetail.map((project) => (
            <ProjectDetailItem key={project.id} project={project} />
          ))}
        </div>

        <div className="upcomingTasksTitle">{t("upcomingTasks")}</div>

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
            {state.projectTasks.map((task) => (
              <ProjectTaskItem key={task.id} task={task} />
            ))}
          </div>
        </section>

        <div className="bottomActions">
          <Button variant="secondary" className="openBoardBtn">
            {t("openBoard")}
          </Button>
          <Button variant="secondary" className="accessControlBtn">
            {t("accessControl")}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetailPage;
