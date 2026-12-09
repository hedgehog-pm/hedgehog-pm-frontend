import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useState } from "react";

export const useSideMenu = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const currentLanguage = i18n.language === "en" ? "English" : t("language");
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("hedgehog.sidebar") === "compact",
  );
  const toggleLabel = collapsed ? t("expandMenu") : t("collapseMenu");

  const logout = () => navigate("/sign-in");

  const changeLanguage = () => {
    if (i18n.language === "en") {
      i18n.changeLanguage("ru");
    } else {
      i18n.changeLanguage("en");
    }
  };

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(
        "hedgehog.sidebar",
        collapsed ? "expanded" : "compact",
      );
      return next;
    });
  };

  return {
    state: {
      currentLanguage,
      collapsed,
      toggleLabel,
    },
    functions: {
      logout,
      changeLanguage,
      toggleCollapsed,
    },
  };
};
