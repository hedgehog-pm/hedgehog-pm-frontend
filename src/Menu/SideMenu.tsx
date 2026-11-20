import React, { useMemo } from "react";
import { Avatar, Layout, Menu, Typography } from "antd";
import type { MenuProps } from "antd";
import { useSideMenu } from "./hooks/useSideMenu";
import { useTranslation } from "react-i18next";
import { GlobalOutlined, MoonOutlined, SunOutlined } from "@ant-design/icons";
import "./SideMenu.scss";
import { useLocation, useNavigate } from "react-router";

const { Sider } = Layout;
const { Text } = Typography;

type MenuItem = Required<MenuProps>["items"][number];

interface SideMenuProps {
  overview?: {
    name: string;
    projects: { id: number; name: string }[];
    open: (id: number) => void;
    showAll: () => void;
  };
  isDark: boolean;
  onToggleTheme: () => void;
}

const SideMenu: React.FC<SideMenuProps> = ({ isDark, onToggleTheme, overview }) => {
  const { state, functions } = useSideMenu();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const items: MenuItem[] = useMemo(
    () => [
      { key: "/overview", label: t("overview") },
      { key: "/my-tasks", label: t("myTasks") },
      { key: "/projects", label: t("projects") },
      { key: "/teams", label: t("teams") },
      { key: "/members", label: t("members") },
      { key: "/requests", label: t("requestsAndSuggestions") },
      { key: "/roles", label: t("rolesAndAccess") },
      { key: "/invitations", label: t("invitations") },
      { key: "/project_settings", label: t("settings") },
      {
        type: "group",
        label: <span className="groupLabel">{t("projects")}</span>,
        children: [
          {
            key: "/site-relaunch",
            label: t("siteRelaunch", "Перезапуск сайта"),
          },
        ],
      },
    ],
    [t, i18n.language],
  );

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    if (overview && e.key === "/overview") return;
    if (overview && e.key === "/projects") return overview.showAll();
    if (overview && e.key.startsWith("project:")) return overview.open(Number(e.key.slice(8)));
    navigate(e.key);
  };

  return (
    <Sider theme={isDark ? "dark" : "light"} width={overview ? 288 : 275} className="sider">
      <div className="container">
        <div className="title">Hedgehog PM</div>
        <div className="workspace">
          <div className="workspaceLabel">{t("workspace")}</div>
          <div className="workspaceTitle">{overview?.name ?? "Название рабочего пространства"}</div>
        </div>

        <div className="menuWrapper">
          <Menu
            theme={isDark ? "dark" : "light"}
            mode="inline"
            selectedKeys={[overview ? "/overview" : location.pathname]}
            defaultSelectedKeys={["home"]}
            defaultOpenKeys={["users"]}
            items={overview ? [
              ...items.flatMap(item => item && item.type !== "group" && item.type !== "divider" ? [{
                ...item, disabled: !["/overview", "/projects", "/project_settings"].includes(String(item.key))
              }] : []),
              { type: "group", label: t("projects"), children: overview.projects.map(p => ({ key: "project:" + p.id, label: p.name })) }
            ] : items}
            onClick={handleMenuClick}
          />
          <Menu mode="inline" theme={isDark ? "dark" : "light"} />

          <div>
            <Menu mode="inline" theme={isDark ? "dark" : "light"} />
          </div>
        </div>

        <div className="footer">
          <div onClick={onToggleTheme} className="actionRow">
            {isDark ? <MoonOutlined /> : <SunOutlined />}
            <span>
              {isDark
                ? t("darkTheme", "Темная тема")
                : t("lightTheme", "Светлая тема")}
            </span>
          </div>

          <div className="actionRow" onClick={functions.changeLanguage}>
            <GlobalOutlined />
            <span>{state.currentLanguage}</span>
          </div>

          <div className="profileRow">
            <div className="profileInfo">
              <Avatar size={40} className="avatar" />
              <div className="userDetails">
                <div className="userName">Анна Смирнова</div>
                <Text className="userRole">Администратор пространства</Text>
              </div>
            </div>
            <div onClick={functions.logout} className="logoutButton">
              {t("logout")}
            </div>
          </div>
        </div>
      </div>
    </Sider>
  );
};

export default SideMenu;
