import Button from "../../ui/atoms/button/Button";
import Input from "../../ui/atoms/input/Input";
import "./ProjectSettingsPage.scss";
import { useTranslation } from "react-i18next";
import Title from "../../ui/atoms/typography/Title";
import Form from "../../ui/molecules/form/Form";
import { Controller } from "react-hook-form";
import Select from "../../ui/atoms/select/Select";
import clsx from "clsx";
import { useProjectSettingsPage } from "./hooks/useProjectSettingsPage";
import { useLocation, useNavigate } from "react-router";

const ProjectSettingsPage = () => {
  const { t } = useTranslation();
  const { state, functions } = useProjectSettingsPage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="pageWrapper">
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
              onClick={() => functions.handleSaveProject}
            >
              {t("save")}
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
            onClick={functions.handleDeleteProject}
          >
            {t("deleteProject")}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default ProjectSettingsPage;
