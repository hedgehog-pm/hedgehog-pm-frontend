import { ProjectTabs } from "../../features/project/ProjectTabs";
import { useProject } from "../../features/project/model/context";
import Button from "../../ui/atoms/button/Button";
import "./ProjectMembersPage.scss";
import { useTranslation } from "react-i18next";
import Title from "../../ui/atoms/typography/Title";
import { useState } from "react";
import { useNavigate } from "react-router";
import { ProjectDialog } from "../../features/project/ProjectDialog";
import { useText } from "../../features/workspaces/components/SectionUI";
import ProjectMemberItem from "./components/ProjectMemberItem";

const ProjectMembersPage = () => {
  const { t } = useTranslation();
  const l = useText(),
    navigate = useNavigate();
  const [editing, edit] = useState<string>();
  const ctx = useProject();

  const key = ctx.data.project.key;
  const members = ctx.local.members.filter((m) => m.access[key]);
  const choices = ctx.local.members.filter((m) =>
    editing ? m.id === editing : !m.access[key],
  );
  return (
    <div className="pageWrapper projectScreen projectMembers">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectMembers")}
            </Title>
            <span className="pageSubtitle">
              {t("descriptionProjectMembers")}
            </span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="addButton"
            onClick={() => edit("")}
            disabled={members.length === ctx.local.members.length}
          >
            {t("addParticipant")}
          </Button>
        </div>

        <ProjectTabs />

        <section className="membersSection">
          <div className="tableMemberHeader">
            <span>{t("participant")}</span>
            <span>{t("roleInProject")}</span>
            <span>{t("roleInWorkspace")}</span>
          </div>

          <div className="membersList">
            {members.map((member) => (
              <ProjectMemberItem
                key={member.id}
                member={{
                  ...member,
                  workspaceRole: l(member.role),
                  projectRole: l(member.access[key]),
                }}
                edit={() => edit(member.id)}
              />
            ))}
          </div>
        </section>
        <div className="bottomActions">
          <Button
            variant="secondary"
            className="secondaryActionBtn"
            onClick={() => navigate(ctx.workspace + "/roles")}
          >
            {t("projectRoles")}
          </Button>
          <Button
            variant="secondary"
            className="secondaryActionBtn"
            onClick={() => navigate(ctx.workspace + "/invitations")}
          >
            {t("invitationsToTheProject")}
          </Button>
        </div>
        {editing !== undefined && (
          <ProjectDialog
            title={l("Участник")}
            submit={l("Сохранить")}
            close={() => edit(undefined)}
            onSave={async (f) => {
              const person = editing || String(f.get("member")),
                role = String(f.get("role") ?? "");
              ctx.update((d) => ({
                ...d,
                members: d.members.map((m) => {
                  if (m.id !== person) return m;
                  const access = { ...m.access };
                  if (role) access[key] = role;
                  else delete access[key];
                  return { ...m, access };
                }),
              }));
            }}
          >
            <label>
              {l("Участник")}
              <select
                name="member"
                required
                defaultValue={editing || choices[0]?.id}
                disabled={!!editing}
              >
                {choices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {l("Роль в проекте")}
              <select
                name="role"
                defaultValue={choices[0]?.access[key] ?? "Разработчик"}
              >
                {["Наблюдатель", "Разработчик", "Администратор"].map((r) => (
                  <option key={r} value={r}>
                    {l(r)}
                  </option>
                ))}
                {editing && <option value="">{l("Без доступа")}</option>}
              </select>
            </label>
          </ProjectDialog>
        )}
      </main>
    </div>
  );
};

export default ProjectMembersPage;
