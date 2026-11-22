import { useTranslation } from "react-i18next";
import Button from "../../ui/atoms/button/Button";
import Title from "../../ui/atoms/typography/Title";
import { useProjectTimePage } from "./hooks/useProjectTimePage";
import { useLocation, useNavigate } from "react-router";
import Select from "../../ui/atoms/select/Select";
import Input from "../../ui/atoms/input/Input";
import ProjectTimeItem from "./components/ProjectTimeItem";
import clsx from "clsx";

const ProjectTimePage = () => {
  const { t } = useTranslation();
  const { state, functions } = useProjectTimePage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("timeTracking")}
            </Title>
            <span className="pageSubtitle">{t("descriptionTimeTracking")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="recordTimeButton"
          >
            {t("recordTime")}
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

        <section className="statsGrid">
          {state.TIME_STATS.map((stat) => (
            <div key={stat.label} className="statCard">
              <div className="statLabel">{stat.label}</div>
              <div className="statValue">{stat.value}</div>
              <div className="statSubtext">{stat.subtext}</div>
            </div>
          ))}
        </section>

        <section className="filtersRow">
          <Input
            placeholder="Поиск задач"
            value={state.searchQuery}
            onChange={functions.setSearchQuery}
            className="searchInput"
            variant="borderless"
          />

          <Select
            value={state.selectedPeriod}
            onChange={(val) =>
              functions.setSelectedPeriod((val as string) || "all")
            }
            options={state.PERIOD_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />

          <Select
            value={state.selectedMember}
            onChange={(val) =>
              functions.setSelectedMember((val as string) || "all")
            }
            options={state.MEMBER_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />
        </section>

        <section className="tableTimeWrapper">
          <div className="tableTimeHeader">
            <span>{t("task")}</span>
            <span>{t("participant")}</span>
            <span>{t("date")}</span>
            <span>{t("time")}</span>
            <span>{t("comment")}</span>
          </div>

          <div className="tableTimeBody">
            {state.filteredLogs.map((time) => (
              <ProjectTimeItem key={time.id} time={time} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProjectTimePage;
