import { NavLink } from "react-router";
import {
  AppstoreOutlined,
  CheckSquareOutlined,
  FolderOutlined,
  GlobalOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MoonOutlined,
  SunOutlined,
} from "@ant-design/icons";
import "./SideMenu.scss";
import { useSideMenu } from "./hooks/useSideMenu";
import { useTranslation } from "react-i18next";

type SideMenuProps = {
  overview?: {
    name: string;
    currentProject?: { id: number; name: string };
    base: string;
  };
  isDark: boolean;
  onToggleTheme: () => void;
};

const SideMenu = ({ overview, isDark, onToggleTheme }: SideMenuProps) => {
  const { state, functions } = useSideMenu();
  const { t } = useTranslation();

  if (!overview) return null;

  const links = [
    { path: "", label: t("overview"), icon: <AppstoreOutlined /> },
    { path: "/my-tasks", label: t("tasks"), icon: <CheckSquareOutlined /> },
    { path: "/projects", label: t("projects"), icon: <FolderOutlined /> },
  ];

  return (
    <aside className={"demoSidebar" + (state.collapsed ? " compact" : "")}>
      <div className="sideBrand">
        <strong>{state.collapsed ? "H" : "Hedgehog PM"}</strong>
        <button
          aria-label={state.toggleLabel}
          title={state.toggleLabel}
          aria-expanded={!state.collapsed}
          onClick={() => functions.toggleCollapsed()}
        >
          {state.collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </button>
      </div>
      {!state.collapsed && (
        <div className="sideSpace">
          <small>{t("workspace")}</small>
          <strong>{overview.name}</strong>
        </div>
      )}
      <nav aria-label="Рабочее пространство">
        {links.map((item) => (
          <NavLink
            end={!item.path}
            key={item.label}
            to={overview.base + item.path}
            title={item.label}
            aria-label={item.label}
          >
            {item.icon}
            {!state.collapsed && item.label}
          </NavLink>
        ))}
      </nav>
      {!state.collapsed && overview.currentProject && (
        <div className="sideProjects">
          <small>{t("currentProject")}</small>
          <NavLink
            to={
              overview.base +
              "/projects/" +
              overview.currentProject.id +
              "/overview"
            }
          >
            {overview.currentProject.name}
          </NavLink>
        </div>
      )}
      <footer>
        <button
          onClick={onToggleTheme}
          aria-label={t("changeTheme")}
          title={t("changeTheme")}
        >
          {isDark ? <MoonOutlined /> : <SunOutlined />}
          {!state.collapsed && (isDark ? t("darkTheme") : t("lightTheme"))}
        </button>
        <button
          onClick={functions.changeLanguage}
          aria-label={t("changeLanguage")}
          title={t("changeLanguage")}
        >
          <GlobalOutlined />
          {!state.collapsed && state.currentLanguage}
        </button>
        <button
          onClick={functions.logout}
          title={t("logout")}
          aria-label={t("logout")}
        >
          <LogoutOutlined />
          {!state.collapsed && t("logout")}
        </button>
      </footer>
    </aside>
  );
};

export default SideMenu;
