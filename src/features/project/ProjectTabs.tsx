import Button from "../../ui/atoms/button/Button";
import { PlusOutlined } from "@ant-design/icons";
import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { useProject } from "./context";
import { useText } from "../workspaces/components/SectionUI";

export function ProjectTabs() {
  const { base, createTask } = useProject();
  const { t } = useTranslation();
  const l = useText();
  const tabs = [
    ["overview", t("overview")],
    ["board", t("board")],
    ["list", l("Задачи")],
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
      <Button
        className="projectCreateTask"
        variant="accent-alt"
        icon={<PlusOutlined />}
        onClick={createTask}
      >
        {t("createTask")}
      </Button>
    </div>
  );
}
