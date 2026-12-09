import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import workspaceEn from "./workspace.en.json";
import en from "./en.json";
import ru from "./ru.json";

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ru: { translation: ru, workspace: {} },
      en: { translation: en, workspace: workspaceEn },
    },
    supportedLngs: ["ru", "en"],
    fallbackLng: "ru",
    detection: {
      order: ["localStorage"],
      lookupLocalStorage: "hedgehog.language",
      caches: ["localStorage"],
    },
    interpolation: { escapeValue: false },
  });

export default i18n;
