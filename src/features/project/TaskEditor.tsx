import { ProjectDateField } from "./ProjectDateField";
import { ProjectSelect } from "./ProjectSelect";
import { useTrackerLabel } from "../workspaces/trackerLabel";
import { Button, Input } from "antd";
import { ProjectDialog, requiredText } from "./ProjectDialog";
import { pathFor, projectData, save, type ProjectData } from "./model/api";
import { type Project, type Task } from "../workspaces/model/tracker";
import styles from "./Project.module.scss";
import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useState } from "react";
import { useLoad } from "./hooks/useLoad";

interface TaskEditorProps {
  data?: ProjectData;
  projects?: Project[];
  task?: Task;
  close: () => void;
  saved: (task: Task) => void;
}

const TaskEditor = ({
  data,
  projects = [],
  task,
  close,
  saved,
}: TaskEditorProps) => {
  const { t } = useTranslation();
  const label = useTrackerLabel();

  const isGlobalCreate = !data;
  const [selectedProjectId, setSelectedProjectId] = useState<number>(
    data?.project.id ?? projects[0]?.id ?? 0,
  );

  useEffect(() => {
    if (!data && !selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [data, projects, selectedProjectId]);

  const loadedProject = useLoad(
    useCallback(
      (signal) =>
        isGlobalCreate && selectedProjectId
          ? projectData(selectedProjectId, signal)
          : Promise.resolve(null),
      [isGlobalCreate, selectedProjectId],
    ),
  );

  const activeData = data ?? loadedProject.value;
  const isFieldsDisabled = !activeData;

  const options = (items: { id: number; name: string }[], catalog = false) =>
    items.map((o) => ({
      value: String(o.id),
      label: catalog ? label(o.name) : o.name,
    }));

  const handleSave = async (fields: FormData) => {
    if (!activeData) return;

    const estimate = String(fields.get("estimate") ?? "");
    const values = {
      title: requiredText(fields, "title", t("enterName")),
      description: String(fields.get("description") ?? ""),
      module_id: Number(fields.get("module")) || null,
      priority_id: Number(fields.get("priority")),
      due_date: String(fields.get("due")) || null,
      estimate_seconds:
        estimate === "" ? null : Math.round(Number(estimate) * 3600),
    };

    const url = `${pathFor(activeData.project.id)}/tasks`;
    const result = task
      ? await save<Task>(`${url}/${task.id}`, "PUT", values)
      : await save<Task>(url, "POST", {
          ...values,
          task_type_id: Number(fields.get("type")),
        });

    saved(result);
  };

  return (
    <ProjectDialog
      width={920}
      title={t(task ? "editTask" : "newTask")}
      subtitle={activeData?.project.name}
      submit={t(task ? "save" : "createTask")}
      close={close}
      onSave={handleSave}
    >
      {isGlobalCreate && (
        <label>
          {t("project")}
          <ProjectSelect
            label={t("project")}
            value={String(selectedProjectId)}
            options={projects.map((p) => ({
              value: String(p.id),
              label: p.name,
            }))}
            onChange={(value) => setSelectedProjectId(Number(value))}
          />
        </label>
      )}

      {isGlobalCreate && !selectedProjectId && <p>{t("createProjectFirst")}</p>}

      {isGlobalCreate && loadedProject.error && (
        <p role="alert">
          {loadedProject.error}{" "}
          <Button onClick={loadedProject.refresh}>{t("repeat")}</Button>
        </p>
      )}

      <label>
        {t("name")} *
        <Input
          name="title"
          defaultValue={task?.title}
          placeholder={t("whatDone")}
          required
          autoFocus
        />
      </label>
      <label>
        {t("description")}
        <Input.TextArea
          name="description"
          defaultValue={task?.description}
          placeholder={t("contextReadiness")}
        />
      </label>
      <div key={activeData?.project.id ?? "empty"} className={styles.pair}>
        <label>
          {t("taskType")}
          <ProjectSelect
            name="type"
            label={t("taskType")}
            required
            disabled={!!task || isFieldsDisabled}
            options={options(activeData?.types ?? [], true)}
            initial={task ? String(task.task_type_id) : undefined}
          />
        </label>
        <label>
          {t("priority")}
          <ProjectSelect
            name="priority"
            label={t("priority")}
            required
            disabled={isFieldsDisabled}
            options={options(activeData?.priorities ?? [], true)}
            initial={
              activeData
                ? String(task?.priority_id ?? activeData.defaultPriority)
                : undefined
            }
          />
        </label>
        <label>
          {t("module")}
          <ProjectSelect
            name="module"
            label={t("module")}
            disabled={isFieldsDisabled}
            initial={String(task?.module_id ?? "")}
            options={[
              { value: "", label: t("withoutModule") },
              ...options(activeData?.modules ?? []),
            ]}
          />
        </label>
        <label>
          {t("estimation")}
          <input
            type="number"
            min="0"
            max="596523"
            step="any"
            name="estimate"
            defaultValue={
              task?.estimate_seconds == null ? "" : task.estimate_seconds / 3600
            }
          />
        </label>
        <label>
          {t("deadline")}
          <ProjectDateField
            name="due"
            label={t("deadline")}
            initial={task?.due_date}
          />
        </label>
      </div>
    </ProjectDialog>
  );
};

export default TaskEditor;
