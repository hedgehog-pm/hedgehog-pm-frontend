import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import styles from "./WorkspaceFlow.module.scss";
import {
  GlobalOutlined,
  LoginOutlined,
  MoonOutlined,
  SunOutlined,
} from "@ant-design/icons";
import { useWorkspaceFlow } from "./hooks/useWorkspaceFlow";

export type Workspace = { id: string; name: string; description: string };

interface WorkspaceFlowProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const WorkspaceFlow = ({ isDark, onToggleTheme }: WorkspaceFlowProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { state, functions } = useWorkspaceFlow();

  return (
    <main className={styles.page}>
      <header>Hedgehog PM</header>
      <section className={styles.card}>
        <h1>{t("workspaces")}</h1>
        <ul className={styles.list}>
          {state.workspaces.map((space) => (
            <li key={space.id}>
              <div>
                <strong>{space.name}</strong>
                {space.description && <p>{space.description}</p>}
              </div>
              <Link to={`/workspaces/${space.id}/overview`}>{t("open")}</Link>
            </li>
          ))}
        </ul>
      </section>
      <footer className={styles.cornerControls}>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={t("changeTheme")}
        >
          {isDark ? <MoonOutlined /> : <SunOutlined />}
          <span>{isDark ? t("darkTheme") : t("lightTheme")}</span>
        </button>

        <button
          type="button"
          onClick={functions.changeLanguage}
          aria-label={t("changeLanguage")}
        >
          <GlobalOutlined />
          <span>{state.currentLanguage}</span>
        </button>
        <button
          onClick={() => navigate("/sign-in")}
          title={t("logout")}
          aria-label={t("logout")}
        >
          <LoginOutlined />
          <span>{t("backToSignIn")}</span>
        </button>
      </footer>
    </main>
  );
};

export default WorkspaceFlow;
