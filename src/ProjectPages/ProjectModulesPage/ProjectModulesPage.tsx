import { useTranslation } from "react-i18next";
import "./ProjectModulesPage.scss";
import { useProjectModulePage } from "./hooks/useProjectModulsPage";
import { useLocation, useNavigate } from "react-router";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import clsx from "clsx";
import ProjectModuleItem from "./components/ProjectModuleItem";

const ProjectModulesPage = () => {
  const { t } = useTranslation();
  const { state } = useProjectModulePage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectModules")}
            </Title>
            <span className="pageSubtitle">{t("descriptionModule")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="createButton"
          >
            {t("createModule")}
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
        <div className="modulesList">
          {state.projectModules.map((module) => (
            <ProjectModuleItem key={module.id} module={module} />
          ))}
        </div>
        <section className="rolesSection">
          <div className="rolesTitle">В работе: запуск MVP</div>
          <div className="rolesDescription">
            Срок этапа - 20 октября. Ответственный - Анна Смирнова.
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProjectModulesPage;
