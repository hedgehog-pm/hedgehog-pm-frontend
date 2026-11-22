import { useTranslation } from "react-i18next";
import Button from "../../../ui/atoms/button/Button";
import "../ProjectModulesPage.scss";

interface ProjectModule {
  id: string;
  name: string;
  description: string;
  tasks: string;
}

interface ProjectModuleItemProps {
  module: ProjectModule; open:()=>void; edit:()=>void;
}

const ProjectModuleItem: React.FC<ProjectModuleItemProps> = ({ module,open,edit }) => {
  const { t } = useTranslation();

  return (
    <div className="moduleItem">
      <div className="moduleTitle">{module.name}</div>
      <div className="moduleDescription">{module.description}</div>
      <div className="moduleTasks">{module.tasks}</div>
      <Button variant="secondary" className="openButton" onClick={open}>
        {t("openTasks")}
      </Button>
      <Button variant="secondary" className="editModuleButton" onClick={edit}>
        {t("edit")}
      </Button>
    </div>
  );
};

export default ProjectModuleItem;
