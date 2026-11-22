import "../ProjectDetailPage.scss";

interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  value: string;
}

interface ProjectDetailProps {
  project: ProjectDetail;
}

const ProjectDetailItem: React.FC<ProjectDetailProps> = ({ project }) => {
  return (
    <div className="projectDetailItem">
      <div className="projectDetailItemName">{project.name}</div>
      <div className="projectDetailItemValue">{project.value}</div>
      <div className="projectDetailItemDescription">{project.description}</div>
    </div>
  );
};

export default ProjectDetailItem;
