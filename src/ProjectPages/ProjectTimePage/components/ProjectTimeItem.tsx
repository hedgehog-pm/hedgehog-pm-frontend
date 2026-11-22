import "../ProjectTimePage.scss";

interface ProjectTime {
  id: string;
  taskTitle: string;
  member: string;
  date: string;
  duration: string;
  comment: string;
  period: "current_week" | "last_week" | "month";
}

interface ProjectTimeProps {
  time: ProjectTime;
}

const ProjectTimeItem: React.FC<ProjectTimeProps> = ({ time }) => {
  return (
    <div key={time.id} className="tableTimeRow">
      <div className={"cellText"}>{time.taskTitle}</div>
      <div className={"cellText"}>{time.member}</div>
      <div className={"cellText"}>{time.date}</div>
      <div className={"cellText"}>{time.duration}</div>
      <div className={"cellText"}>{time.comment}</div>
    </div>
  );
};

export default ProjectTimeItem;
