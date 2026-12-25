import { EmptyState } from "../../../workspaces/components/EmptyState/EmptyState";
import { useTranslation } from "react-i18next";
import styles from "./ProjectModules.module.scss";
import { FolderOutlined, PlusOutlined } from "@ant-design/icons";
import { useTrackerLabel } from "../../../workspaces/trackerLabel";
import { Input } from "antd";
import { ProjectSelect } from "../../ProjectSelect";
import { ProjectDialog } from "../../ProjectDialog";
import Title from "../../../../ui/atoms/typography/Title";
import Button from "../../../../ui/atoms/button/Button";
import { useProjectModules } from "./hooks/useProjectModules";

const ProjectModules = () => {
  const { t } = useTranslation();
  const label = useTrackerLabel();
  const { state, functions } = useProjectModules();

  return (
    <div className={`projectScreen ${styles.projectModules}`}>
      <main className="mainContent">
        <header className="projectPageHeader">
          <div>
            <Title level={1}>{t("projectModules")}</Title>
            <span className="pageSubtitle">{t("descriptionModule")}</span>
          </div>

          <div className="headerActions">
            <Button
              variant="accent"
              icon={<PlusOutlined />}
              onClick={() => functions.openEditDialog(0)}
            >
              {t("createModule")}
            </Button>
          </div>
        </header>
        {state.activeModule && (
          <div className={styles.moduleBrowser}>
            <nav aria-label={t("projectModules")}>
              {state.modules.map((item) => (
                <button
                  key={item.id}
                  aria-current={item.id === state.activeModule.id}
                  onClick={() => functions.selectModule(item.id)}
                >
                  <FolderOutlined /> <strong>{item.name}</strong>
                  <small>
                    {t("completed")} · {item.tasks_done} / {item.tasks_total}
                  </small>
                </button>
              ))}
            </nav>
            <section>
              <header>
                <h2>{state.activeModule.name}</h2>
                <Button
                  onClick={() =>
                    functions.openEditDialog(state.activeModule.id)
                  }
                >
                  {t("editModule")}
                </Button>
              </header>
              <p>
                {t("totalTasks")} · {state.activeModule.tasks_total}　
              </p>
              <p>
                {t("completed")} · {state.activeModule.tasks_done}　
              </p>
              <p>
                {t("inProgress")} · {state.inProgressCount}
              </p>
              <header>
                <h3>{t("tasks")}</h3>
                {state.candidateTasks.length > 0 && (
                  <Button onClick={() => functions.setIsAddingTask(true)}>
                    {t("addExistingTask")}
                  </Button>
                )}
              </header>
              {state.isAddingTask && (
                <ProjectDialog
                  title={t("addExistingTask")}
                  subtitle={state.activeModule.name}
                  submit={t("add")}
                  close={() => functions.setIsAddingTask(false)}
                  onSave={functions.handleAddExistingTask}
                >
                  <ProjectSelect
                    name="task"
                    label={t("task")}
                    required
                    options={state.candidateTasks.map((task) => ({
                      value: String(task.id),
                      label: `${task.key} · ${task.title}`,
                    }))}
                  />
                </ProjectDialog>
              )}
              {state.moduleTasks.map((task) => (
                <button
                  type="button"
                  className={styles.moduleTask}
                  key={task.id}
                  onClick={() => functions.openTask(task.id)}
                >
                  <small>{task.key}</small>
                  <strong>{task.title}</strong>
                  <span>
                    {label(
                      state.statuses.find((st) => st.id === task.status_id)
                        ?.name,
                    )}
                  </span>
                </button>
              ))}
              {!state.moduleTasks.length && (
                <EmptyState compact title={t("noTasksInModule")} />
              )}
            </section>
          </div>
        )}
        {!state.modules.length && (
          <EmptyState
            kind="folder"
            title={t("noModules")}
            hint={t("createModuleToRelatedTasks")}
          />
        )}
        {state.editingId !== undefined && (
          <ProjectDialog
            danger={state.isDeleting}
            title={t(
              state.isDeleting
                ? "deleteModule"
                : state.editingModule
                  ? "editModule"
                  : "createModule",
            )}
            submit={t(state.isDeleting ? "delete" : "save")}
            close={functions.closeModuleDialog}
            onSave={functions.handleSaveModule}
          >
            {state.isDeleting ? (
              <p>{state.editingModule?.name}</p>
            ) : (
              <label>
                {t("name")}
                <Input
                  name="name"
                  required
                  defaultValue={state.editingModule?.name}
                />
              </label>
            )}

            {state.editingModule && !state.isDeleting && (
              <Button
                variant="error"
                disabled={!state.isEditingModuleEmpty}
                title="Удалить можно только пустой модуль"
                onClick={() => functions.setIsDeleting(true)}
              >
                {t("deleteModule")}
              </Button>
            )}
          </ProjectDialog>
        )}
      </main>
    </div>
  );
};

export default ProjectModules;
