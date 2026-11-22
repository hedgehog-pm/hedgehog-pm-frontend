import { useState } from "react";
import { useTranslation } from "react-i18next";

interface ProjectModule {
  id: string;
  name: string;
  description: string;
  tasks: string;
}

export const useProjectModulePage = () => {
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

  const [projectModules, setProjectModules] = useState<ProjectModule[]>([
    {
      id: "1",
      name: "Запуск MVP",
      description: "Основные сценарии первой версии",
      tasks: "4/7 задач",
    },
    {
      id: "2",
      name: "Доступность",
      description: "Клавиатура, контрактность и навигация",
      tasks: "1/3 задач",
    },
    {
      id: "3",
      name: "Роли и приглашения",
      description: "Доступ команды к проектам",
      tasks: "0/4 задач",
    },
  ]);

  return {
    state: {
      PROJECT_TABS,
      projectModules,
    },
  };
};
