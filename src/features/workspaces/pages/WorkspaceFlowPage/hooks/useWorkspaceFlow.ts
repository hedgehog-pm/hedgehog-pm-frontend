import { useTranslation } from "react-i18next";
import type { Workspace } from "../WorkspaceFlow";

export const useWorkspaceFlow = () => {
  const { t, i18n } = useTranslation();

  const currentLanguage = i18n.language === "en" ? "English" : t("language");

  const changeLanguage = () => {
    if (i18n.language === "en") {
      i18n.changeLanguage("ru");
    } else {
      i18n.changeLanguage("en");
    }
  };

  const workspaces: Workspace[] = [
    {
      id: "studio",
      name: t("studio", "Северная студия"),
      description: "Основное рабочее пространство разработки",
    },
    {
      id: "marketing",
      name: t("marketing", "Маркетинг и контент"),
      description: "Запуск рекламных кампаний и дизайн",
    },
  ];

  return {
    state: {
      currentLanguage,
      workspaces,
    },
    functions: {
      changeLanguage,
    },
  };
};
