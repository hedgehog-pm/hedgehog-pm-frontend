import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { useProject } from "./model/context";
import { useText } from "../workspaces/components/SectionUI";

export function ProjectTabs() {
  const { base } = useProject();
  const { t } = useTranslation();
  const l = useText();
  const tabs = [
    ["overview", t("overview")],
    ["board", t("board")],
    ["list", t("tasks")],
    ["modules", t("modules")],
    ["time", t("timeTracking")],
  ];

  return (
    <div className="projectNavigation">
      <nav className="projectRail" aria-label={l("Разделы проекта")}>
        {tabs.map(([path, label]) => (
          <NavLink key={path} to={base + "/" + path}>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
