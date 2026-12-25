import { useTranslation } from "react-i18next";
import { ClockCircleOutlined, SearchOutlined } from "@ant-design/icons";
import ru from "antd/es/date-picker/locale/ru_RU";
import { ProjectSelect } from "../../ProjectSelect";
import { duration, formatDate } from "../../model/format";
import { Skeleton } from "../../Skeleton";
import { DataTable, useText } from "../../../workspaces/components/SectionUI";
import { WorklogDialog } from "../../components/WorklogDialog/WorklogDialog";
import { ProjectDialog } from "../../ProjectDialog";
import Button from "../../../../ui/atoms/button/Button";
import Card from "../../../../ui/atoms/card/Card";
import DatePicker from "../../../../ui/atoms/datePicker/DatePicker";
import Input from "../../../../ui/atoms/input/Input";
import Segmented from "../../../../ui/atoms/segmented/Segmented";
import Title from "../../../../ui/atoms/typography/Title";
import { useProjectTime } from "./hooks/useProjectTimePage";
import { ProjectTimeItem } from "./components/ProjectTimeItem";
import "./ProjectTimePage.scss";

const ProjectTime = () => {
  const { t, i18n } = useTranslation();
  const l = useText();
  const isRu = i18n.language.startsWith("ru");

  const { state, functions } = useProjectTime();

  return (
    <div className="projectScreen projectTime">
      <div className="mainContent">
        <header className="projectPageHeader">
          <div>
            <Title level={1}>{t("timeTracking")}</Title>
            <p>{t("descriptionTimeTracking")}</p>
          </div>

          <div className="headerActions">
            <Button
              variant="secondary"
              icon={<ClockCircleOutlined />}
              onClick={() => functions.logTime()}
            >
              {t("recordTime")}
            </Button>
          </div>
        </header>
        <Card className="projectPanel logFilters">
          <div>
            <small>{l("Период")}</small>
            <ProjectSelect
              label={l("Период")}
              value={state.period}
              options={state.periods}
              onChange={functions.choosePeriod}
            />
          </div>
          {(["from", "to"] as const).map((side) => {
            const label = side === "from" ? l("С даты") : l("По дату");
            return (
              <div key={side}>
                <small>{label}</small>
                <DatePicker
                  value={state[side]}
                  aria-label={label}
                  placeholder={isRu ? "дд.мм.гггг" : "dd.mm.yyyy"}
                  locale={isRu ? ru : undefined}
                  format="DD.MM.YYYY"
                  minDate={
                    side === "to" ? (state.from ?? undefined) : undefined
                  }
                  maxDate={
                    side === "from" ? (state.to ?? undefined) : undefined
                  }
                  onChange={(value) =>
                    functions.changeDate(
                      side,
                      Array.isArray(value) ? (value[0] ?? null) : value,
                    )
                  }
                />
              </div>
            );
          })}
          <div className="logTotal">
            <small>{l("Итого по фильтру")}</small>
            <strong>{state.totalTimeLabel}</strong>
          </div>
        </Card>
        <Card className="projectPanel projectTablePanel">
          <div className="logToolbar">
            <Segmented
              value={state.view}
              options={[
                { value: "journal", label: l("Журнал") },
                { value: "tasks", label: l("По задачам") },
              ]}
              onChange={(value) => functions.setView(String(value))}
            />
            <Input
              maxLength={200}
              type="search"
              prefix={<SearchOutlined />}
              allowClear
              value={state.search}
              onChange={functions.setSearch}
              placeholder={l("Поиск по задаче")}
              aria-label={l("Поиск по задаче")}
            />
          </div>
          {!state.logs.error && !state.result ? (
            <Skeleton />
          ) : (
            <div className="projectDataTable">
              {state.view === "journal" ? (
                <DataTable
                  headers={[
                    t("task"),
                    l("Длительность"),
                    t("date"),
                    t("comment"),
                    "",
                  ]}
                  empty={state.emptyMessage}
                  emptyKind={state.emptyKind}
                >
                  {state.rows.map((row: any) => (
                    <ProjectTimeItem
                      key={row.entry.task_id + ":" + row.entry.id}
                      {...row}
                      edit={() =>
                        functions.setAction({
                          entry: row.entry,
                          deleting: false,
                        })
                      }
                      remove={() =>
                        functions.setAction({
                          entry: row.entry,
                          deleting: true,
                        })
                      }
                    />
                  ))}
                </DataTable>
              ) : (
                <DataTable
                  headers={[t("task"), l("Записи"), l("Длительность")]}
                  empty={state.emptyMessage}
                  emptyKind={state.emptyKind}
                >
                  {state.byTask.map((item: any) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          className="taskLink"
                          onClick={() => functions.openTask(item.id)}
                        >
                          {item.title}
                        </button>
                      </td>
                      <td>{item.count}</td>
                      <td className="projectNumber">
                        <strong>{duration(item.seconds)}</strong>
                      </td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </div>
          )}
          {state.logs.error && (
            <p role="alert">
              {state.logs.error}{" "}
              <Button onClick={functions.refreshLogs}>{t("ws.retry")}</Button>
            </p>
          )}
          <footer className="logFooter">
            <strong>
              {l("Записи")} · {state.result ? state.count : "—"}
            </strong>
            <span>
              {l("Оценка проекта")} · {state.estimateLabel}
            </span>
          </footer>
        </Card>
        {state.action &&
          (state.action.deleting ? (
            <ProjectDialog
              title={t("delete")}
              submit={t("delete")}
              danger
              close={functions.closeAction}
              onSave={functions.handleDeleteEntry}
            >
              {state.action.entry.comment ||
                formatDate(state.action.entry.started_at, true)}
            </ProjectDialog>
          ) : (
            <WorklogDialog
              id={state.projectId}
              tasks={state.tasks}
              entry={state.action.entry}
              saved={functions.refreshProject}
              close={functions.closeAction}
            />
          ))}
      </div>
    </div>
  );
};

export default ProjectTime;
