import { useTranslation } from "react-i18next";
import Button from "../../ui/atoms/button/Button";
import Input from "../../ui/atoms/input/Input";
import Select from "../../ui/atoms/select/Select";
import Title from "../../ui/atoms/typography/Title";
import { useProjectTaskBoardPage } from "./hooks/useProjectTaskBoardPage";
import { useLocation, useNavigate } from "react-router";
import clsx from "clsx";
import "./ProjectTaskBoardPage.scss";
import ProjectTaskBoardItem from "./components/ProjectTaskBoardItem";

const ProjectTaskBoardPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useProjectTaskBoardPage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("taskBoard")}
            </Title>
            <span className="pageSubtitle">Перезапуск сайта · запуск MVP</span>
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
            onChange={(val) =>
              functions.setSelectedAssignee((val as string) || "all")
            }
            options={state.ASSIGNEE_OPTIONS}
            suffixIcon={true}
            classNameContainer="filterSelect"
            menuPortalTarget={document.body}
          />
        </section>

        <div className="boardHeadersGrid">
          {state.BOARD_COLUMNS.map((column) => {
            const count = state.filteredTasks.filter(
              (t) => t.status === column.id,
            ).length;

            return (
              <div key={column.id} className="columnHeader">
                <span className="columnTitle">{column.title}</span>
                <span className="columnCount">{count}</span>
              </div>
            );
          })}
        </div>

        <div className="boardGrid">
          {state.filteredTasks.map((task) => (
            <ProjectTaskBoardItem key={task.id} task={task} />
          ))}

          {state.BOARD_COLUMNS.map((column) => (
            <div
              key={`add-${column.id}`}
              className={clsx("addBtnWrapper", `col_${column.id}`)}
            >
              <Button
                variant="secondary"
                className="addTaskBtn"
                onClick={() => console.log("Добавить в колонку:", column.id)}
              >
                {t("add")}
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ProjectTaskBoardPage;
