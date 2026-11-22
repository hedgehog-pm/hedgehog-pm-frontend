import { useCallback } from 'react'
import { projectTime } from '../../features/project/api'
import { useLoad } from '../../features/project/useLoad'
import { useText } from '../../features/workspaces/SectionUI'
import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import { useTaskRows } from '../../features/project/useTaskRows'
import { useNavigate } from 'react-router'
import "./ProjectDetailPage.scss";
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import ProjectDetailItem from "./components/ProjectDetailItem";
import ProjectTaskItem from "../ProjectTasksPage/components/ProjectTasksItem";

const ProjectDetailPage = () => {
  const { t } = useTranslation();
  const { row } = useTaskRows();
  const navigate = useNavigate();
  const ctx = useProject();

  const {data,local}=ctx
  const done=data.tasks.filter(task=>data.statuses.some(s=>s.id===task.status_id&&s.category==='done')).length
  const l=useText()
  const logs=useLoad(useCallback(signal=>projectTime(data.project.id,data.tasks,signal),[data.project.id,data.tasks]))
  const active=data.tasks.filter(task=>data.statuses.some(s=>s.id===task.status_id&&s.category==='in_progress'))
  const members=local.members.filter(m=>m.access[data.project.key])
  const projectDetail=[
    {id:'done',name:l('Выполнено'),value:done+' / '+data.tasks.length,description:(data.tasks.length?Math.round(done*100/data.tasks.length):0)+'%'},
    {id:'active',name:l('В работе'),value:String(active.length),description:l('Исполнители')+' · '+new Set(active.map(task=>local.taskLinks[task.key]?.assignee).filter(Boolean)).size},
    {id:'members',name:t('members'),value:String(members.length),description:l('Роли')+' · '+new Set(members.map(m=>m.access[data.project.key])).size},
    {id:'time',name:l('Трудозатраты'),value:logs.value ? +(logs.value.reduce((n,r)=>n+r.time_spent_seconds,0)/3600).toFixed(2)+' '+l('ч') : '—',
      description:l('Оценка, ч')+' · '+ +(data.tasks.reduce((n,t)=>n+(t.estimate_seconds??0),0)/3600).toFixed(2)}
  ]
  const upcoming=[...data.tasks].sort((a,b)=>(a.due_date??'9999').localeCompare(b.due_date??'9999')).slice(0,5).map(row)
  return (
    <div className="pageWrapper projectScreen projectDetail">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {data.project.name}
            </Title>
            <span className="pageSubtitle">
              {local.projectNotes?.[data.project.id]?.description || data.project.key}
            </span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="createTaskButton" onClick={ctx.createTask}
          >
            {t("createTask")}
          </Button>
        </div>

        <ProjectTabs />

        <div className="projectDetailList">
          {projectDetail.map((project) => (
            <ProjectDetailItem key={project.id} project={project} />
          ))}
        </div>

        {logs.error && <p role="alert">{logs.error} <Button onClick={logs.refresh}>{l('Повторить')}</Button></p>}
        <div className="upcomingTasksTitle">{t("upcomingTasks")}</div>

        <section className="tableTaskWrapper">
          <div className="tableTaskHeader">
            <span>{t("key")}</span>
            <span>{t("task")}</span>
            <span>{t("status")}</span>
            <span>{t("priority")}</span>
            <span>{t("executor")}</span>
            <span>{t("deadline")}</span>
          </div>

          <div className="tableTaskBody">
            {upcoming.map((task) => (
              <ProjectTaskItem key={task.id} task={task} open={ctx.openTask} />
            ))}
          </div>
        </section>

        <div className="bottomActions">
          <Button variant="secondary" className="openBoardBtn" onClick={()=>navigate(ctx.base+"/board")}>
            {t("openBoard")}
          </Button>
          <Button variant="secondary" className="accessControlBtn" onClick={()=>navigate(ctx.base+"/members")}>
            {t("accessControl")}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetailPage;
