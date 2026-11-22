import { useState } from "react";
import { useTranslation } from "react-i18next";

interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  value: string;
}

interface TaskRow {
  id: string;
  key: string;
  title: string;
  status: string;
  statusType: "in_progress" | "planned" | "created";
  priority: string;
  assignee: string;
  dueDate: string;
}

export const useProjectDetailPage = () => {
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

  const [projectDetail, setProjectDetail] = useState<ProjectDetail[]>([
    {
      id: "1",
      name: "Выполнено",
      description: "33% задач проекта",
      value: "4/12",
    },
    {
      id: "2",
      name: "В работе",
      description: "2 исполнителя",
      value: "3",
    },
    {
      id: "3",
      name: "Участники",
      description: "3 проектные роли",
      value: "5",
    },
    {
      id: "4",
      name: "Трудозатраты",
      description: "из 40ч оценки",
      value: "18 ч",
    },
  ]);

  const [projectTasks, setProjectTasks] = useState<TaskRow[]>([
    {
      id: "1",
      key: "WEB-101",
      title: "Обновить страницу входа",
      status: "В работе",
      statusType: "in_progress",
      priority: "Высокий",
      assignee: "Иван Петров",
      dueDate: "10 окт",
    },
    {
      id: "2",
      key: "WEB-102",
      title: "Исправить срок приглашения",
      status: "Запланирована",
      statusType: "planned",
      priority: "Критический",
      assignee: "Мария Волкова",
      dueDate: "12 окт",
    },
    {
      id: "3",
      key: "WEB-103",
      title: "Добавить фильтр по исполнителю",
      status: "Создана",
      statusType: "created",
      priority: "Средний",
      assignee: "Иван Петров",
      dueDate: "14 окт",
    },
  ]);

  return {
    state: {
      PROJECT_TABS,
      projectDetail,
      projectTasks,
    },
  };
};
