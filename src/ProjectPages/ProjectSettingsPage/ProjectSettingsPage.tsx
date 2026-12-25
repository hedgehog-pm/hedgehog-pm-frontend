import { useState } from "react";
import { useNavigate } from "react-router";
import { ProjectDialog } from "../../features/project/ProjectDialog";
import { pathFor, save } from "../../features/project/model/api";
import { ProjectTabs } from "../../features/project/ProjectTabs";
import { useProject } from "../../features/project/model/context";
import Button from "../../ui/atoms/button/Button";
import Input from "../../ui/atoms/input/Input";
import "./ProjectSettingsPage.scss";
import { useTranslation } from "react-i18next";
import Title from "../../ui/atoms/typography/Title";
import Form from "../../ui/molecules/form/Form";
import { Controller } from "react-hook-form";
import Select from "../../ui/atoms/select/Select";
import { useProjectSettingsPage } from "./hooks/useProjectSettingsPage";

const ProjectSettingsPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useProjectSettingsPage();
  const ctx = useProject();
  const navigate = useNavigate();
  const [deleting, remove] = useState(false);

  return (
    <div className="pageWrapper projectScreen projectSettings">
      <main className="mainContent">
        <Form methods={state.methods} onSubmit={functions.handleSaveProject}>
          <div className="titleRow">
            <div className="titleColumn">
              <Title level={2} className="pageTitle">
                {t("projectSettings")}
              </Title>
              <span className="pageSubtitle">{t("descriptionSettings")}</span>
            </div>

            <Button
              variant="secondary"
              htmlType="submit"
              className="saveButton"
              loading={state.methods.formState.isSubmitting}
            >
              {t("save")}
            </Button>
          </div>

          <ProjectTabs />

          <section className="formCard">
            <div className="form">
              <div className="formItem">
                <label className="fieldLabel">{t("name")}</label>
                <Controller
                  name="name"
                  control={state.methods.control}
                  rules={{ required: "Введите название проекта" }}
                  render={({ field, fieldState }) => (
                    <Input
                      {...field}
                      variant="borderless"
                      className="filledInput"
                      error={!!fieldState.error}
                      errorMessage={fieldState.error?.message}
                    />
                  )}
                />
              </div>

              <div className="formItem">
                <label className="fieldLabel">{t("description")}</label>
                <Controller
                  name="description"
                  control={state.methods.control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      variant="borderless"
                      className="filledInput"
                    />
                  )}
                />
              </div>

              <div className="formItemLast">
                <label className="fieldLabel">{t("visibility")}</label>
                <Controller
                  name="visibility"
                  control={state.methods.control}
                  render={({ field, fieldState }) => (
                    <Select
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={state.VISIBILITY_OPTIONS}
                      suffixIcon={true}
                      className="filledSelect"
                      error={!!fieldState.error}
                      errorMessage={fieldState.error?.message}
                    />
                  )}
                />
              </div>
            </div>
          </section>
        </Form>
        {state.result && <p role="status">{state.result}</p>}

        <section className="rolesSection">
          <div className="rolesTitle">{t("rolesAndAssignments")}</div>
          <div className="rolesDescription">
            Управляйте набором проектных ролей в настройках пространства, а
            назначениями — на вкладке «Участники».
          </div>
        </section>
        <div className="dangerZone">
          <Button
            variant="error"
            className="deleteButton"
            onClick={() => remove(true)}
          >
            {t("deleteProject")}
          </Button>
        </div>
        {deleting && (
          <ProjectDialog
            title={t("deleteProject")}
            submit={t("deleteProject")}
            danger
            close={() => remove(false)}
            onSave={async () => {
              const { id, key } = ctx.data.project;
              await save(pathFor(id), "DELETE");
              ctx.update((d) => {
                const notes = { ...d.projectNotes };
                delete notes[id];
                return {
                  ...d,
                  projectNotes: notes,
                  members: d.members.map((m) => {
                    const access = { ...m.access };
                    delete access[key];
                    return { ...m, access };
                  }),
                  teams: d.teams.map((team) => ({
                    ...team,
                    projects: team.projects.filter((p) => p !== key),
                  })),
                  requests: d.requests.filter((r) => r.project !== key),
                };
              });
              ctx.refresh();
              navigate(ctx.workspace + "/projects", { replace: true });
            }}
          >
            {ctx.data.project.name}
          </ProjectDialog>
        )}
      </main>
    </div>
  );
};

export default ProjectSettingsPage;
