import { EmptyState } from "../../features/workspaces/components/EmptyState/EmptyState";
import { useProject } from "../../features/project/context";
import { useTranslation } from "react-i18next";
import "./ProjectModulesPage.scss";
import { useState } from "react";
import { FolderOutlined } from "@ant-design/icons";
import { useTrackerLabel } from "../../features/workspaces/trackerLabel";
import { Input } from "antd";
import { request, type Task } from "../../features/workspaces/model/tracker";
import { ProjectSelect } from "../../features/project/ProjectSelect";
import {
  ProjectDialog,
  requiredText,
} from "../../features/project/ProjectDialog";
import { pathFor, save } from "../../features/project/api";
import { useText } from "../../features/workspaces/components/SectionUI";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";

const ProjectModulesPage = () => {
  const { t } = useTranslation();
  const l = useText(),
    label = useTrackerLabel();
  const [selected, select] = useState<number>();
  const [editing, edit] = useState<number>();
  const [deleting, remove] = useState(false);
  const ctx = useProject();

  const active =
    ctx.data.modules.find((m) => m.id === selected) ?? ctx.data.modules[0];
  const tasks = ctx.data.tasks.filter((t) => t.module_id === active?.id);
  const candidates = ctx.data.tasks.filter((task) => task.module_id === null);
  const [adding, setAdding] = useState(false);
  const module = ctx.data.modules.find((m) => m.id === editing);
  const url =
    pathFor(ctx.data.project.id) + "/modules" + (module ? "/" + module.id : "");
  return (
    <div className="pageWrapper projectScreen projectModules">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectModules")}
            </Title>
            <span className="pageSubtitle">{t("descriptionModule")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="createButton"
            onClick={() => edit(0)}
          >
            {t("createModule")}
          </Button>
        </div>
        {active && (
          <div className="moduleBrowser">
            <nav aria-label={t("projectModules")}>
              {ctx.data.modules.map((item) => (
                <button
                  key={item.id}
                  aria-current={item.id === active.id}
                  onClick={() => select(item.id)}
                >
                  <FolderOutlined /> <strong>{item.name}</strong>
                  <small>
                    {l("Завершено")} · {item.tasks_done} / {item.tasks_total}
                  </small>
                </button>
              ))}
            </nav>
            <section>
              <header>
                <h2>{active.name}</h2>
                <Button onClick={() => edit(active.id)}>
                  {l("Редактировать модуль")}
                </Button>
              </header>
              <p>
                {l("Всего задач")} · {active.tasks_total}　{l("Завершено")} ·{" "}
                {active.tasks_done}　{l("В работе")} ·{" "}
                {
                  tasks.filter((task) =>
                    ctx.data.statuses.some(
                      (st) =>
                        st.id === task.status_id &&
                        st.category === "in_progress",
                    ),
                  ).length
                }
              </p>
              <header>
                <h3>{l("Задачи")}</h3>
                {candidates.length > 0 && (
                  <Button onClick={() => setAdding(true)}>
                    {l("Добавить существующую задачу")}
                  </Button>
                )}
              </header>
              {adding && (
                <ProjectDialog
                  title={l("Добавить существующую задачу")}
                  subtitle={active.name}
                  submit={l("Добавить")}
                  close={() => setAdding(false)}
                  onSave={async (fields) => {
                    const url =
                      pathFor(ctx.data.project.id) +
                      "/tasks/" +
                      Number(fields.get("task"));
                    const task = await request<Task>(url);
                    if (task.module_id !== null)
                      throw new Error(l("Задача уже входит в модуль"));
                    const {
                      title,
                      description,
                      priority_id,
                      estimate_seconds,
                      due_date,
                    } = task;
                    await save(url, "PUT", {
                      title,
                      description,
                      priority_id,
                      estimate_seconds,
                      due_date,
                      module_id: active.id,
                    });
                    ctx.refresh();
                  }}
                >
                  <ProjectSelect
                    name="task"
                    label={l("Задача")}
                    required
                    options={candidates.map((task) => ({
                      value: String(task.id),
                      label: task.key + " · " + task.title,
                    }))}
                  />
                </ProjectDialog>
              )}
              {tasks.map((task) => (
                <button
                  className="moduleTask"
                  key={task.id}
                  onClick={() => ctx.openTask(task.id)}
                >
                  <small>{task.key}</small>
                  <strong>{task.title}</strong>
                  <span>
                    {label(
                      ctx.data.statuses.find((st) => st.id === task.status_id)
                        ?.name,
                    )}
                  </span>
                </button>
              ))}
              {!tasks.length && (
                <EmptyState compact title={l("В модуле пока нет задач")} />
              )}
            </section>
          </div>
        )}
        {!ctx.data.modules.length && (
          <EmptyState
            kind="folder"
            title={l("Модулей пока нет")}
            hint={l("Создайте модуль, чтобы объединить связанные задачи.")}
          />
        )}
        {editing !== undefined && (
          <ProjectDialog
            danger={deleting}
            title={l(
              deleting
                ? "Удалить модуль"
                : module
                  ? "Редактировать модуль"
                  : "Создать модуль",
            )}
            submit={l(deleting ? "Удалить" : "Сохранить")}
            close={() => {
              edit(undefined);
              remove(false);
            }}
            onSave={async (f) => {
              if (deleting) await save(url, "DELETE");
              else
                await save(url, module ? "PUT" : "POST", {
                  name: requiredText(f, "name", l("Введите название")),
                });
              ctx.refresh();
            }}
          >
            {deleting ? (
              <p>{module?.name}</p>
            ) : (
              <label>
                {l("Название")}
                <Input name="name" required defaultValue={module?.name} />
              </label>
            )}
            {module && !deleting && (
              <Button
                variant="error"
                disabled={ctx.data.tasks.some((t) => t.module_id === module.id)}
                title="Удалить можно только пустой модуль"
                onClick={() => remove(true)}
              >
                {l("Удалить модуль")}
              </Button>
            )}
          </ProjectDialog>
        )}
      </main>
    </div>
  );
};

export default ProjectModulesPage;
