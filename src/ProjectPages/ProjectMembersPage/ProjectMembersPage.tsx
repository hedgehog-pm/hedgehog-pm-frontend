import Button from "../../ui/atoms/button/Button";
import "./ProjectMembersPage.scss";
import { useTranslation } from "react-i18next";
import Title from "../../ui/atoms/typography/Title";
import clsx from "clsx";
import { useLocation, useNavigate } from "react-router";
import { useProjectMembersPage } from "./hooks/useProjectMembersPage";
import ProjectMemberItem from "./components/ProjectMemberItem";

const ProjectMembersPage = () => {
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
              {t("projectMembers")}
            </Title>
            <span className="pageSubtitle">
              {t("descriptionProjectMembers")}
            </span>
          </div>
          <Button variant="secondary" htmlType="submit" className="addButton">
            {t("addParticipant")}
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

        <section className="membersSection">
          <div className="tableMemberHeader">
            <span>{t("participant")}</span>
            <span>{t("roleInProject")}</span>
            <span>{t("roleInWorkspace")}</span>
          </div>

          <div className="membersList">
            {state.projectMembers.map((member) => (
              <ProjectMemberItem key={member.id} member={member} />
            ))}
          </div>
        </section>
        <div className="bottomActions">
          <Button variant="secondary" className="secondaryActionBtn">
            {t("projectRoles")}
          </Button>
          <Button variant="secondary" className="secondaryActionBtn">
            {t("invitationsToTheProject")}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default ProjectMembersPage;
