import Button from '../../../ui/atoms/button/Button'
import { useText } from '../../../features/workspaces/SectionUI'
import "../ProjectTimePage.scss";

interface ProjectTime {
  id: string;
  taskTitle: string;
  member: string;
  date: string;
  duration: string;
  comment: string;
}

interface ProjectTimeProps {
  time: ProjectTime; edit:()=>void; remove:()=>void;
}

const ProjectTimeItem: React.FC<ProjectTimeProps> = ({ time,edit,remove }) => {
  const l=useText()
  return (
    <div key={time.id} className="tableTimeRow">
      <div className={"cellText"}>{time.taskTitle}</div>
      <div className={"cellText"}>{time.member}</div>
      <div className={"cellText"}>{time.date}</div>
      <div className={"cellText"}>{time.duration}</div>
      <div className={"cellText"}>{time.comment}<div><Button onClick={edit}>{l("Редактировать")}</Button> <Button onClick={remove}>{l("Удалить")}</Button></div></div>
    </div>
  );
};

export default ProjectTimeItem;
