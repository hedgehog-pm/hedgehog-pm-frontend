import { useState } from "react";
import { useTranslation } from "react-i18next";

interface ProjectMember {
  id: string;
  name: string;
  email: string;
  projectRole: string;
  workspaceRole: string;
}

export const useProjectMembersPage = () => {
  const { t } = useTranslation();

  const PROJECT_TABS = [
    { key: "/overview", label: t("overview") },
    { key: "/board", label: t("board") },
    { key: "/list", label: t("list") },
    { key: "/modules", label: t("modules") },
    { key: "/wiki", label: "Wiki" },
    { key: "/time", label: t("time") },
    { key: "/members", label: t("members") },
    { key: "/project_settings", label: t("settings") },
  ];

  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([
    {
      id: "1",
      name: "Анна Смирнова",
      email: "anna@studio.ru",
      projectRole: "Администратор проекта",
      workspaceRole: "Администратор",
    },
    {
      id: "2",
      name: "Иван Петров",
      email: "ivan@studio.ru",
      projectRole: "Разработчик",
      workspaceRole: "Участник",
    },
    {
      id: "3",
      name: "Елена Кузнецова",
      email: "elena@studio.ru",
      projectRole: "Наблюдатель",
      workspaceRole: "Наблюдатель",
    },
  ]);

  return {
    state: {
      projectMembers,
      PROJECT_TABS,
    },
  };
};
