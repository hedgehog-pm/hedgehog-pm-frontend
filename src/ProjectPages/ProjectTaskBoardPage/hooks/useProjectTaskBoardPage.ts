import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

type TaskStatus =
  | "in_progress"
  | "planned"
  | "created"
  | "needs_clarification"
  | "completed";

type ColumnStatus = "created" | "planned" | "in_progress" | "completed";

interface BoardTask {
  key: string;
  title: string;
  type: string;
  priority: string;
  assignee: string;
  dueDate: string;
  status: ColumnStatus;
}

const BOARD_COLUMNS: { id: ColumnStatus; title: string }[] = [
  { id: "created", title: "Создана" },
  { id: "planned", title: "Запланирована" },
  { id: "in_progress", title: "В работе" },
  { id: "completed", title: "Завершена" },
];

interface ProjectTask {
  id: string;
  key: string;
  title: string;
  statusLabel: string;
  status: TaskStatus;
  priority: string;
  assignee: string;
  dueDate: string;
  estimateHours: number;
}

const STATUS_OPTIONS = [
  { value: "all", label: "Все статусы" },
  { value: "in_progress", label: "В работе" },
  { value: "planned", label: "Запланирована" },
  { value: "created", label: "Создана" },
  { value: "needs_clarification", label: "Требует уточнения" },
  { value: "completed", label: "Завершена" },
];

const ASSIGNEE_OPTIONS = [
  { value: "all", label: "Исполнитель" },
  { value: "Иван Петров", label: "Иван Петров" },
  { value: "Мария Волкова", label: "Мария Волкова" },
  { value: "Дмитрий Соколов", label: "Дмитрий Соколов" },
  { value: "Анна Смирнова", label: "Анна Смирнова" },
];

export const useProjectTaskBoardPage = () => {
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

  const [projectTasks, setProjectTasks] = useState<ProjectTask[]>([
    {
      id: "1",
      key: "WEB-101",
      title: "Обновить страницу входа",
      statusLabel: "В работе",
      status: "in_progress",
      priority: "Высокий",
      assignee: "Иван Петров",
      dueDate: "10 окт",
      estimateHours: 6,
    },
    {
      id: "2",
      key: "WEB-102",
      title: "Исправить срок приглашения",
      statusLabel: "Запланирована",
      status: "planned",
      priority: "Критический",
      assignee: "Мария Волкова",
      dueDate: "12 окт",
      estimateHours: 5,
    },
    {
      id: "3",
      key: "WEB-103",
      title: "Добавить фильтр по исполнителю",
      statusLabel: "Создана",
      status: "created",
      priority: "Средний",
      assignee: "Иван Петров",
      dueDate: "14 окт",
      estimateHours: 4,
    },
    {
      id: "4",
      key: "WEB-104",
      title: "Добавить фильтр по исполнителю",
      statusLabel: "Создана",
      status: "created",
      priority: "Средний",
      assignee: "Иван Петров",
      dueDate: "14 окт",
      estimateHours: 4,
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedAssignee, setSelectedAssignee] = useState<string>("all");
  const filteredTasks = useMemo(() => {
    return projectTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.key.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        selectedStatus === "all" || task.status === selectedStatus;
      const matchesAssignee =
        selectedAssignee === "all" || task.assignee === selectedAssignee;

      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }, [searchQuery, selectedStatus, selectedAssignee]);

  const totalHours = useMemo(
    () => filteredTasks.reduce((sum, task) => sum + task.estimateHours, 0),
    [filteredTasks],
  );
  return {
    state: {
      PROJECT_TABS,
      projectTasks,
      STATUS_OPTIONS,
      ASSIGNEE_OPTIONS,
      filteredTasks,
      totalHours,
      searchQuery,
      selectedStatus,
      selectedAssignee,
      BOARD_COLUMNS
    },
    functions: {
      setSelectedAssignee,
      setSelectedStatus,
      setSearchQuery,
    },
  };
};
