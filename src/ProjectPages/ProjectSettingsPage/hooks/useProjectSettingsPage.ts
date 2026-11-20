import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ProjectSettingsFormValues {
  name: string;
  description: string;
  visibility: "members_only" | "workspace" | "public";
}

export const useProjectSettingsPage = () => {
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

  const VISIBILITY_OPTIONS = [
    {
      value: "members_only",
      label: t("onlyParticipations"),
    },
    {
      value: "workspace",
      label: t("entireWorkspace"),
    },
    {
      value: "public",
      label: t("publicAccess"),
    },
  ];

  const methods = useForm<ProjectSettingsFormValues>({
    defaultValues: {
      name: "Перезапуск сайта",
      description: "Новый сайт и удобная авторизация",
      visibility: "members_only",
    },
  });

  const handleSaveProject: SubmitHandler<ProjectSettingsFormValues> = (
    data,
  ) => {
    console.log("Сохраненные данные из react-hook-form:", data);
  };

  const handleDeleteProject = () => {
    console.log("Удаление проекта");
  };

  return {
    state: {
      PROJECT_TABS,
      VISIBILITY_OPTIONS,
      methods,
    },
    functions: {
      handleSaveProject,
      handleDeleteProject,
    },
  };
};
