import { useCallback } from 'react'
import dayjs from 'dayjs'
import { duration } from '../../features/project/format'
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
import ProjectTaskItem from "../ProjectTasksPage/components/ProjectTasksItem";

const ProjectDetailPage = () => {
  const { t } = useTranslation();
  const { row } = useTaskRows();
  const navigate = useNavigate();
  const ctx = useProject();

  const {data,local}=ctx
  const l = useText()
  const logs = useLoad(useCallback(signal => projectTime(data.project.id, data.tasks, signal), [data.project.id, data.tasks]))
  const completed = new Set(data.statuses.filter(status => status.category === 'done').map(status => status.id))
  const open = data.tasks.filter(task => !completed.has(task.status_id))
  const scheduled = open.flatMap(task => task.due_date ? [{ task, date: task.due_date }] : [])
    .sort((a, b) => a.date.localeCompare(b.date) || a.task.id - b.task.id)
  const today = dayjs().format('YYYY-MM-DD')
  const weekEnd = dayjs(today).add(6, 'day').format('YYYY-MM-DD')
  const overdue = scheduled.filter(({date}) => date < today).length
  const dueThisWeek = scheduled.filter(({date}) => date >= today && date <= weekEnd).length
  const upcoming = scheduled.slice(0, 5).map(({task}) => row(task))
  const tracked = logs.value?.reduce((total, entry) => total + entry.time_spent_seconds, 0)
  const estimates = data.tasks.flatMap(task => task.estimate_seconds === null ? [] : [task.estimate_seconds])
  const estimated = estimates.reduce((total, seconds) => total + seconds, 0)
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

        <dl className="overviewSummary" aria-label="Сводка проекта">
          <div>
            <dt>Открытые задачи</dt>
            <dd><strong>{open.length}</strong><span>из {data.tasks.length} всего</span></dd>
          </div>
          <div>
            <dt>Срок в ближайшие 7 дней</dt>
            <dd><strong>{dueThisWeek}</strong>{overdue > 0 && <span className="overdueCount">Просрочено · {overdue}</span>}</dd>
          </div>
          <div>
            <dt>Учтено времени</dt>
            <dd><strong>{logs.error ? 'Недоступно' : tracked === undefined ? '…' : duration(tracked)}</strong>
              <span>{estimates.length ? 'Оценка · ' + duration(estimated) : 'Без оценки'}</span>
            </dd>
          </div>
        </dl>

        {logs.error && <p role="alert">{logs.error} <Button onClick={logs.refresh}>{l('Повторить')}</Button></p>}
        <h2 className="upcomingTasksTitle">Ближайшие сроки</h2>

        {upcoming.length === 0 ? (
          <p className="overviewEmpty">{open.length ? 'У открытых задач пока нет сроков.' : 'Открытых задач пока нет.'}</p>
        ) : <section className="tableTaskWrapper">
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
        </section>}

        <div className="bottomActions">
          <Button variant="secondary" className="openBoardBtn" onClick={()=>navigate(ctx.base+"/board")}>
            {t("openBoard")}
          </Button>

        </div>
      </main>
    </div>
  );
};

export default ProjectDetailPage;
