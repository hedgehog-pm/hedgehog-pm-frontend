import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

export const useSideMenu = () => {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.language === "en" ? "English" : "Р СѓСЃСЃРєРёР№";

  const navigate = useNavigate();
  const logout = () => navigate("/sign-in");
  
  const changeLanguage = () => {
    if (i18n.language === "en") {
      i18n.changeLanguage("ru");
    } else {
      i18n.changeLanguage("en");
    }
  };

  return {
    state: {
      currentLanguage,
    },
    functions: {
      logout,
      changeLanguage,
    },
  };
};
