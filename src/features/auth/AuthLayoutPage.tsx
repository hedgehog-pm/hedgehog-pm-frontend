import { observer } from "mobx-react-lite";
import { useStore } from "../../stores/MobxStoreProvider";
import { useTranslation } from "react-i18next";
import BoardPreview from "./components/BoardPreview";
import sun from "../../assets/auth/sun.svg";
import moon from "../../assets/auth/moon.svg";
import styles from "./styles/Auth.module.scss";
import AuthForm from "./components/AuthForm";

const AuthLayoutPage = observer(function AuthLayout() {
  const { t, i18n } = useTranslation();
  const { themeStore } = useStore();
  const dark = themeStore.isDarkMode;

  const currentLanguage = i18n.language === "en" ? "EN" : "RU";
  const changeLanguage = () => {
    if (i18n.language === "en") {
      i18n.changeLanguage("ru");
    } else {
      i18n.changeLanguage("en");
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.left}>
        <header className={styles.brand}>Hedgehog PM</header>
        <div className={styles.center}>
          <AuthForm />
          <div className={styles.preferences}>
            <button
              aria-label={t(dark ? "lightTheme" : "darkTheme")}
              onClick={themeStore.onToggleTheme}
            >
              <img src={dark ? moon : sun} alt="" />
            </button>
            <button aria-label={currentLanguage} onClick={changeLanguage}>
              {currentLanguage}
            </button>
          </div>
        </div>
        <footer className={styles.copyright}>© 2026 Hedgehog PM</footer>
      </section>
      <BoardPreview />
    </main>
  );
});

export default AuthLayoutPage;
