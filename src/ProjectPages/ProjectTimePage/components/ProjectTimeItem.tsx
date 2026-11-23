import { Dropdown } from 'antd'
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
      <div className="cellText timeComment"><span>{time.comment || '—'}</span><Dropdown trigger={['click']} menu={{items:[
        {key:'edit',label:l('Редактировать'),onClick:edit},
        {key:'delete',label:l('Удалить'),danger:true,onClick:remove},
      ]}}><button className="timeMenu" aria-label={'Действия с записью '+time.taskTitle}>⋯</button></Dropdown></div>
    </div>
  );
};

export default ProjectTimeItem;
