import { useTranslation } from "react-i18next";
import Button from "../../../ui/atoms/button/Button";
import "../ProjectMembersPage.scss";

interface ProjectMember {
  id: string;
  name: string;
  email: string;
  projectRole: string;
  workspaceRole: string;
}

interface ProjectMemberItemProps {
  member: ProjectMember; edit:()=>void;
}

const ProjectMemberItem: React.FC<ProjectMemberItemProps> = ({ member,edit }) => {
  const { t } = useTranslation();

  return (
    <div key={member.id} className="memberCard">
      <div className="memberInfo">
        <div className="memberName">{member.name}</div>
        <div className="memberEmail">{member.email}</div>
      </div>

      <div className="roleCell">{member.projectRole}</div>

      <div className="roleCell">{member.workspaceRole}</div>

      <div className="actionCell">
        <Button variant="secondary" className="configureBtn" onClick={edit}>
          {t("configure")}
        </Button>
      </div>
    </div>
  );
};

export default ProjectMemberItem;
