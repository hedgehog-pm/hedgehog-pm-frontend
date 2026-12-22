import { useTranslation } from "react-i18next";

const russian: Record<string, string> = {
  Open: "Открыта",
  "In Progress": "В работе",
  Done: "Выполнена",
  todo: "К выполнению",
  in_progress: "В работе",
  done: "Выполнена",
  "Start progress": "Начать работу",
  Complete: "Завершить",
  "Return to open": "Вернуть в открытые",
  Reopen: "Открыть повторно",
  Task: "Задача",
  Bug: "Ошибка",
  Story: "История",
  Epic: "Эпик",
  Lowest: "Самый низкий",
  Low: "Низкий",
  Medium: "Средний",
  High: "Высокий",
  Highest: "Самый высокий",
};

export function trackerLabel(name: string | undefined, language: string) {
  if (!name) return "—";
  return language.startsWith("ru") && Object.hasOwn(russian, name)
    ? russian[name]
    : name;
}

export function useTrackerLabel() {
  const { i18n } = useTranslation();
  return (name?: string) =>
    trackerLabel(name, i18n.resolvedLanguage ?? i18n.language);
}
