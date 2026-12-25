import { ProjectDateField } from "../../ProjectDateField";
import { ProjectSelect } from "../../ProjectSelect";
import { Input } from "antd";
import type { Task, Worklog } from "../../../workspaces/model/tracker";
import { ProjectDialog } from "../../ProjectDialog";
import { pathFor, save } from "../../model/api";
import styles from "../../Project.module.scss";
import { useTranslation } from "react-i18next";

export function WorklogDialog({
  id,
  tasks,
  taskId,
  entry,
  saved,
  close,
}: {
  id: number;
  tasks: Task[];
  taskId?: number;
  entry?: Worklog;
  saved: () => void;
  close: () => void;
}) {
  const { t } = useTranslation();

  const handleSave = async (fields: FormData) => {
    const task = entry?.task_id ?? Number(fields.get("task"));
    const url = `${pathFor(id)}/tasks/${task}/worklogs`;
    const seconds = Math.round(Number(fields.get("minutes")) * 60);

    if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 2147483647) {
      throw new Error(t("enterDuration"));
    }

    const values = {
      started_at: new Date(String(fields.get("start"))).toISOString(),
      time_spent_seconds: seconds,
      comment: String(fields.get("comment") ?? "").trim() || null,
    };

    await save<Worklog>(
      entry ? `${url}/${entry.id}` : url,
      entry ? "PUT" : "POST",
      values,
    );

    saved();
  };

  return (
    <ProjectDialog
      title={t(entry ? "editTimeEntry" : "recordTime")}
      close={close}
      submit={t("save")}
      onSave={handleSave}
    >
      <label>
        {t("task")}
        <ProjectSelect
          name="task"
          label="Задача"
          required
          disabled={!!entry}
          initial={String(entry?.task_id || taskId || tasks[0]?.id || "")}
          options={tasks.map((t) => ({
            value: String(t.id),
            label: t.key + " · " + t.title,
          }))}
        />
      </label>
      <div className={styles.pair}>
        <label>
          {t("dateAndTime")}
          <ProjectDateField
            name="start"
            label="Дата и время"
            initial={entry?.started_at}
            withTime
          />
        </label>
        <label>
          {t("duration")}
          <input
            required
            type="number"
            step="any"
            min={1 / 60}
            max={35791394}
            name="minutes"
            defaultValue={entry ? entry.time_spent_seconds / 60 : ""}
          />
        </label>
      </div>
      <label>
        {t("comment")}
        <Input.TextArea name="comment" defaultValue={entry?.comment ?? ""} />
      </label>
    </ProjectDialog>
  );
}
