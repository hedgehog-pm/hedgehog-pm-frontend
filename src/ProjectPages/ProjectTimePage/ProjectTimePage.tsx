import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import ru from "antd/es/date-picker/locale/ru_RU";
import { ProjectSelect } from "../../features/project/ProjectSelect";
import { duration, formatDate } from "../../features/project/format";
import { Skeleton } from "../../features/project/Skeleton";
import {
  DataTable,
  useText,
} from "../../features/workspaces/components/SectionUI";
import type { Worklog } from "../../features/workspaces/model/tracker";
import { WorklogDialog } from "../../features/project/components/WorklogDialog/WorklogDialog";
import { ProjectDialog } from "../../features/project/ProjectDialog";
import { pathFor, save } from "../../features/project/api";
import { useProject } from "../../features/project/context";
import Button from "../../ui/atoms/button/Button";
import Card from "../../ui/atoms/card/Card";
import DatePicker from "../../ui/atoms/datePicker/DatePicker";
import Input from "../../ui/atoms/input/Input";
import Segmented from "../../ui/atoms/segmented/Segmented";
import Title from "../../ui/atoms/typography/Title";
import { useProjectTimePage } from "./hooks/useProjectTimePage";
import ProjectTimeItem from "./components/ProjectTimeItem";
import "./ProjectTimePage.scss";

export default function ProjectTimePage() {
  const { t, i18n } = useTranslation();
  const l = useText();
  const ctx = useProject();
  const [view, setView] = useState("journal");
  const time = useProjectTimePage(view === "tasks");
  const [action, setAction] = useState<{ entry: Worklog; deleting: boolean }>();
  const empty =
    time.result && !time.result.items.length
      ? time.search || time.from || time.to
        ? t("ws.noMatch")
        : l("Записей времени пока нет.")
      : undefined;
  const total = time.logs.value && !time.logs.error ? time.totalTime : "—";

  return (
    <div className="projectScreen projectTime">
      <div className="mainContent">
        <header className="projectPageHeader">
          <div>
            <Title level={1}>{t("timeTracking")}</Title>
            <p>{t("descriptionTimeTracking")}</p>
          </div>
          <Button
            variant="accent-alt"
            icon={<PlusOutlined />}
            disabled={!ctx.data.tasks.length}
            onClick={() => ctx.logTime()}
          >
            {t("recordTime")}
          </Button>
        </header>
        <Card className="projectPanel logFilters">
          <div>
            <small>{l("Период")}</small>
            <ProjectSelect
              label={l("Период")}
              value={time.period}
              options={time.periods}
              onChange={time.choosePeriod}
            />
          </div>
          {(["from", "to"] as const).map((side) => {
            const label = side === "from" ? l("С даты") : l("По дату");
            return (
              <div key={side}>
                <small>{label}</small>
                <DatePicker
                  value={time[side]}
                  aria-label={label}
                  placeholder={
                    i18n.language.startsWith("ru") ? "дд.мм.гггг" : "dd.mm.yyyy"
                  }
                  locale={i18n.language.startsWith("ru") ? ru : undefined}
                  format="DD.MM.YYYY"
                  minDate={side === "to" ? (time.from ?? undefined) : undefined}
                  maxDate={side === "from" ? (time.to ?? undefined) : undefined}
                  onChange={(value) =>
                    time.changeDate(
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
            <strong>{total}</strong>
          </div>
        </Card>
        <Card className="projectPanel projectTablePanel">
          <div className="logToolbar">
            <Segmented
              value={view}
              options={[
                { value: "journal", label: l("Журнал") },
                { value: "tasks", label: l("По задачам") },
              ]}
              onChange={(value) => setView(String(value))}
            />
            <Input
              maxLength={200}
              type="search"
              prefix={<SearchOutlined />}
              allowClear
              value={time.search}
              onChange={time.setSearch}
              placeholder={l("Поиск по задаче")}
              aria-label={l("Поиск по задаче")}
            />
          </div>
          {!time.logs.error && !time.result ? (
            <Skeleton />
          ) : (
            <div className="projectDataTable">
              {view === "journal" ? (
                <DataTable
                  headers={[
                    t("task"),
                    l("Длительность"),
                    t("date"),
                    t("comment"),
                    "",
                  ]}
                  empty={empty}
                  emptyKind={
                    time.search || time.from || time.to ? "search" : "time"
                  }
                >
                  {time.rows.map((row) => (
                    <ProjectTimeItem
                      key={row.entry.task_id + ":" + row.entry.id}
                      {...row}
                      edit={() =>
                        setAction({ entry: row.entry, deleting: false })
                      }
                      remove={() =>
                        setAction({ entry: row.entry, deleting: true })
                      }
                    />
                  ))}
                </DataTable>
              ) : (
                <DataTable
                  headers={[t("task"), l("Записи"), l("Длительность")]}
                  empty={empty}
                  emptyKind={
                    time.search || time.from || time.to ? "search" : "time"
                  }
                >
                  {time.byTask.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          className="taskLink"
                          onClick={() => ctx.openTask(item.id)}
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
          {time.logs.error && (
            <p role="alert">
              {time.logs.error}{" "}
              <Button onClick={time.logs.refresh}>{t("ws.retry")}</Button>
            </p>
          )}
          <footer className="logFooter">
            <strong>
              {l("Записи")} · {time.result ? time.count : "—"}
            </strong>
            <span>
              {l("Оценка проекта")} · {time.estimate}
            </span>
          </footer>
        </Card>
        {action &&
          (action.deleting ? (
            <ProjectDialog
              title={t("delete")}
              submit={t("delete")}
              danger
              close={() => setAction(undefined)}
              onSave={async () => {
                await save(
                  pathFor(ctx.data.project.id) +
                    "/tasks/" +
                    action.entry.task_id +
                    "/worklogs/" +
                    action.entry.id,
                  "DELETE",
                );
                ctx.refresh();
              }}
            >
              {action.entry.comment ||
                formatDate(action.entry.started_at, true)}
            </ProjectDialog>
          ) : (
            <WorklogDialog
              id={ctx.data.project.id}
              tasks={ctx.data.tasks}
              entry={action.entry}
              saved={ctx.refresh}
              close={() => setAction(undefined)}
            />
          ))}
      </div>
    </div>
  );
}
