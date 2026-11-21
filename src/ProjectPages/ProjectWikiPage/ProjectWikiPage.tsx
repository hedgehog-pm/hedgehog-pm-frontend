import { useTranslation } from "react-i18next";
import "./ProjectWikiPage.scss";
import { useLocation, useNavigate } from "react-router";
import { useProjectMembersPage } from "../ProjectMembersPage/hooks/useProjectMembersPage";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import clsx from "clsx";

const ProjectWikiPage = () => {
  const { t } = useTranslation();
  const { state } = useProjectMembersPage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              Wiki
            </Title>
            <span className="pageSubtitle">{t("descriptionWiki")}</span>
          </div>
          <Button variant="secondary" htmlType="submit" className="editWikiButton">
            {t("edit")}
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

        <section className="formCard">
          <Title level={2} className="pageTitle">
            {t("aboutProject")}
          </Title>
          <span className="wikiTitle">Перезапуск публичного сайта</span>
          <span className="wikiText">
            Создаём понятный интерфейс для совместной работы: проекты, задачи,
            роли и приглашения.
          </span>
          <span className="wikiTitle">Цели релиза</span>
          <div className="wikiBlock">
            <span className="wikiText">
              • Упростить вход и создание пространства
            </span>
            <span className="wikiText">
              • Настроить прозрачный ролевой доступ
            </span>
            <span className="wikiText">• Сократить время поиска задач</span>
          </div>
          <span className="wikiTitle">Критерии готовности</span>
          <span className="wikiText">
            Сценарии проверены командой. Каждый участник видит только доступные
            ему действия.
          </span>
        </section>
      </main>
    </div>
  );
};

export default ProjectWikiPage;
