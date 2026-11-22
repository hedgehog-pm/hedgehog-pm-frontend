import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

interface TimeLogEntry {
  id: string;
  taskTitle: string;
  member: string;
  date: string;
  duration: string;
  comment: string;
  period: "current_week" | "last_week" | "month";
}

const PERIOD_OPTIONS = [
  { value: "current_week", label: "Текущая неделя" },
  { value: "last_week", label: "Прошлая неделя" },
  { value: "month", label: "Текущий месяц" },
];

const MEMBER_OPTIONS = [
  { value: "all", label: "Все участники" },
  { value: "Иван Петров", label: "Иван Петров" },
  { value: "Мария Волкова", label: "Мария Волкова" },
  { value: "Дмитрий Соколов", label: "Дмитрий Соколов" },
];

const TIME_STATS = [
  { label: "Всего", value: "18 ч 30 мин", subtext: "За выбранную неделю" },
  { label: "Мои записи", value: "6 ч", subtext: "3 записи" },
  { label: "Оценка", value: "40 ч", subtext: "На весь проект" },
];

export const useProjectTimePage = () => {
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

  const [timeLogs, setTimeLogs] = useState<TimeLogEntry[]>([
    {
      id: "1",
      taskTitle: "WEB-101 · Страница входа",
      member: "Иван Петров",
      date: "9 окт",
      duration: "1 ч 30 мин",
      comment: "Форма авторизации",
      period: "current_week",
    },
    {
      id: "2",
      taskTitle: "WEB-102 · Приглашение",
      member: "Мария Волкова",
      date: "9 окт",
      duration: "2 ч",
      comment: "Срок действия ссылки",
      period: "current_week",
    },
    {
      id: "3",
      taskTitle: "WEB-104 · Навигация",
      member: "Дмитрий Соколов",
      date: "8 окт",
      duration: "3 ч",
      comment: "Клавиатурные сценарии",
      period: "current_week",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("current_week");
  const [selectedMember, setSelectedMember] = useState<string>("all");
  const filteredLogs = useMemo(() => {
    return timeLogs.filter((entry) => {
      const matchesSearch =
        entry.taskTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.comment.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMember =
        selectedMember === "all" || entry.member === selectedMember;

      return matchesSearch && matchesMember;
    });
  }, [searchQuery, selectedMember]);

  return {
    state: {
      PROJECT_TABS,
      PERIOD_OPTIONS,
      MEMBER_OPTIONS,
      TIME_STATS,
      selectedMember,
      selectedPeriod,
      filteredLogs,
      searchQuery
    },
    functions: {
      setSelectedMember,
      setSelectedPeriod,
      setSearchQuery,
    },
  };
};
