import { PriorityBadge } from "../../../project/PriorityBadge";
import { formatDate } from "../../../project/format";
import { useTrackerLabel } from "../../trackerLabel";
import { Input, Pagination } from "antd";
import Button from "../../../../ui/atoms/button/Button";
import { DataTable, Heading, useText } from "../../components/SectionUI";
import type { Snapshot } from "../../useOverview";
import overviewStyles from "../../pages/WorkspaceOverviewPage/WorkspaceOverview.module.scss";
import TaskPreviewDrawer from "./components/TaskPreviewDrawer";
import { useTaskDirectory } from "./hooks/useTaskDirectory";
import { useTranslation } from "react-i18next";
import styles from "./TaskDirectory.module.scss";
import clsx from "clsx";
import TaskEditor from "../../../project/TaskEditor";

interface TaskDirectoryProps {
  data: Snapshot;
  workspace: string;
  query: string;
  reload: () => void;
}

const TaskDirectory = ({
  data,
  workspace,
  query,
  reload,
}: TaskDirectoryProps) => {
  const { t } = useTranslation();
  const l = useText();
  const label = useTrackerLabel();
  const { state, functions } = useTaskDirectory({ data, query });

  return (
    <>
      <Heading
        title={t("tasks")}
        subtitle={t("allTasks")}
        action={t("createTask")}
        onAction={() => functions.setCreating(true)}
      />
      <div className={overviewStyles.tools}>
        <Input
          allowClear
          placeholder={t("taskSearch")}
          aria-label={t("taskSearch")}
          value={state.search}
          onChange={(e) => functions.setSearch(e.target.value)}
        />
        <select
          aria-label={t("allStatuses")}
          value={status}
          onChange={(e) => functions.setStatus(e.target.value)}
        >
          <option value="">{t("allStatuses")}</option>
          {state.uniqueStatuses.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
      </div>
      {(data.failed || state.priorityError) && (
        <p role="alert" className={overviewStyles.alertMessage}>
          {l("Ошибка загрузки данных")}{" "}
          <Button onClick={reload}>{t("repeat")}</Button>
        </p>
      )}
      {!data.summaries && !data.failed && <p role="status">{l("Загрузка…")}</p>}
      <DataTable
        headers={["Ключ", "Задача", "Статус", "Приоритет", "Срок"].map(l)}
        empty={
          data.summaries && !state.visibleRows.length
            ? l(state.rows.length ? "Нет подходящих задач" : "Задач пока нет")
            : undefined
        }
      >
        {state.pageRows.map((r) => (
          <tr
            key={r.task.key}
            className={clsx(styles.clickableRow, {
              [styles.overdueRow]: r.isOverdue,
            })}
            onClick={() => functions.selectTask(r.task.key)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                functions.selectTask(r.task.key);
              }
            }}
          >
            <td>{r.task.key}</td>
            <td>{r.task.title}</td>
            <td>
              <span className={overviewStyles.badge}>
                {label(r.statusName)}
              </span>
            </td>
            <td>
              <PriorityBadge name={r.priority} />
            </td>
            <td>
              {" "}
              <span
                className={clsx({
                  [styles.overdueDate]: r.isOverdue,
                })}
              >
                {formatDate(r.task.due_date)}
              </span>
            </td>
          </tr>
        ))}
      </DataTable>
      <div className={styles.footerRow}>
        <small>
          {t("tasksShown")} · {state.pageRows.length} /{" "}
          {state.visibleRows.length}
        </small>
        {state.visibleRows.length > 5 && (
          <Pagination
            current={state.currentPage}
            total={state.visibleRows.length}
            pageSize={5}
            showSizeChanger={false}
            onChange={functions.setPage}
          />
        )}
      </div>
      {state.creating && (
        <TaskEditor
          projects={data.list ?? []}
          close={() => functions.setCreating(false)}
          saved={() => {
            functions.resetFiltersAfterCreate();
            reload();
          }}
        />
      )}
      {state.selectedRow && (
        <TaskPreviewDrawer
          key={state.selectedTaskKey}
          project={state.selectedRow.project.id}
          id={state.selectedRow.task.id}
          workspace={workspace}
          close={() => functions.selectTask("")}
          reload={reload}
        />
      )}
    </>
  );
};

export default TaskDirectory;
