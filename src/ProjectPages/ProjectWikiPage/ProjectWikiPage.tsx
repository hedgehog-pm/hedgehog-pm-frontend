import { ProjectTabs } from "../../features/project/ProjectTabs";
import { useProject } from "../../features/project/model/context";
import { useTranslation } from "react-i18next";
import "./ProjectWikiPage.scss";
import { useState } from "react";
import { Input } from "antd";
import { ProjectDialog } from "../../features/project/ProjectDialog";
import { useText } from "../../features/workspaces/components/SectionUI";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
const ProjectWikiPage = () => {
  const { t } = useTranslation();
  const l = useText();
  const [page, select] = useState("О проекте");
  const [editing, edit] = useState(false);
  const ctx = useProject();

  const { id, name } = ctx.data.project;
  const wiki = ctx.local.projectNotes?.[id]?.wiki ?? {};
  const value = wiki[page] ?? "";
  return (
    <div className="pageWrapper projectScreen projectWiki">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              Wiki
            </Title>
            <span className="pageSubtitle">{t("descriptionWiki")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="editWikiButton"
            onClick={() => edit(true)}
          >
            {t("edit")}
          </Button>
        </div>

        <ProjectTabs />

        <div className="tabsNav">
          {[
            "О проекте",
            "Сценарии авторизации",
            "Роли и разрешения",
            "Критерии готовности",
          ].map((p) => (
            <Button key={p} onClick={() => select(p)} aria-pressed={page === p}>
              {l(p)}
            </Button>
          ))}
        </div>
        <section className="formCard">
          <Title level={2}>{l(page)}</Title>
          <p style={{ whiteSpace: "pre-wrap" }}>
            {value || l("Страница пока пуста")}
          </p>
        </section>
        {editing && (
          <ProjectDialog
            title={l("Редактировать")}
            subtitle={name + " · " + l(page)}
            submit={l("Сохранить")}
            close={() => edit(false)}
            onSave={async (f) => {
              ctx.update((d) => ({
                ...d,
                projectNotes: {
                  ...d.projectNotes,
                  [id]: {
                    ...d.projectNotes?.[id],
                    wiki: {
                      ...d.projectNotes?.[id]?.wiki,
                      [page]: String(f.get("text") ?? ""),
                    },
                  },
                },
              }));
            }}
          >
            <Input.TextArea
              aria-label={l("Текст страницы")}
              name="text"
              rows={8}
              defaultValue={value}
            />
          </ProjectDialog>
        )}
      </main>
    </div>
  );
};

export default ProjectWikiPage;
