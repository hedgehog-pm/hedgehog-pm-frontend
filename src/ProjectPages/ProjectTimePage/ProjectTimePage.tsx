import { duration, formatDate } from '../../features/project/format'
import { Skeleton } from '../../features/project/Skeleton'
import './ProjectTimePage.scss'
import { useState } from 'react'
import type { Worklog } from '../../features/workspaces/tracker'
import { WorklogDialog } from '../../features/project/WorklogDialog'
import { ProjectDialog } from '../../features/project/ProjectDialog'
import { pathFor,save } from '../../features/project/api'
import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import Button from "../../ui/atoms/button/Button";
import Title from "../../ui/atoms/typography/Title";
import { useProjectTimePage } from "./hooks/useProjectTimePage";
import { Input } from 'antd'
import ProjectTimeItem from "./components/ProjectTimeItem";
const ProjectTimePage = () => {
  const { t } = useTranslation();
  const { state, functions, logs } = useProjectTimePage();
  const ctx = useProject();

  const [grouped,setGrouped]=useState(false)
  const [entry,setEntry]=useState<Worklog>()
  const [deleting,remove]=useState(false)
  return (
    <div className="pageWrapper projectScreen projectTime">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("timeTracking")}
            </Title>
            <span className="pageSubtitle">{t("descriptionTimeTracking")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="recordTimeButton" disabled={!ctx.data.tasks.length} onClick={()=>ctx.logTime()}
          >
            {t("recordTime")}
          </Button>
        </div>

        <ProjectTabs />

        <section className="statsGrid">
          {state.TIME_STATS.map((stat) => (
            <div key={stat.label} className="statCard">
              <div className="statLabel">{stat.label}</div>
              <div className="statValue">{logs.value ? stat.value : '—'}</div>
              <div className="statSubtext">{stat.subtext}</div>
            </div>
          ))}
        </section>

        <section className="taskFilters" aria-label="Фильтры трудозатрат">
          <Input allowClear aria-label="Поиск задач" placeholder="Поиск по ключу или названию" value={state.searchQuery} onChange={e=>functions.setSearchQuery(e.target.value)}/>
          <select aria-label="Период" value={state.selectedPeriod} onChange={e=>functions.setSelectedPeriod(e.target.value)}>
            {state.PERIOD_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
          <select aria-label="Автор записи" value={state.selectedMember} onChange={e=>functions.setSelectedMember(e.target.value)}>
            {state.MEMBER_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
        </section>

        <div className="timeViews" aria-label="Вид отчёта">
          <button aria-pressed={!grouped} onClick={()=>setGrouped(false)}>Журнал</button>
          <button aria-pressed={grouped} onClick={()=>setGrouped(true)}>По задачам</button>
        </div>
        {logs.pending && !logs.value ? <Skeleton/> : grouped ? <section aria-label="Сумма по задачам" className="timeTotals">
          {state.byTask.map(item=><div key={item.id}><button className="taskLink" onClick={()=>ctx.openTask(item.id)}>{item.title}</button>
            <span>Записей: {item.count}</span><strong>{duration(item.seconds)}</strong></div>)}
        </section> : <section className="tableTimeWrapper">
          <div className="tableTimeHeader">
            <span>{t("task")}</span>
            <span>{t("participant")}</span>
            <span>{t("date")}</span>
            <span>{t("time")}</span>
            <span>{t("comment")}</span>
          </div>

          <div className="tableTimeBody">
            {state.filteredLogs.map((time) => (
              <ProjectTimeItem key={time.id} time={time} edit={()=>{setEntry(time.entry);remove(false)}} remove={()=>{setEntry(time.entry);remove(true)}} />
            ))}
          </div>
        </section>}
        {logs.error && <p role="alert">{logs.error} <Button onClick={logs.refresh}>{t('ws.retry')}</Button></p>}
        {!logs.pending&&!logs.error&&!state.filteredLogs.length&&<p>{logs.value?.length ? t('ws.noMatch') : ctx.data.tasks.length ? 'Трудозатрат пока нет. Запишите время по одной из задач.' : 'Сначала создайте задачу, чтобы записать время.'}</p>}
        {entry && (deleting ? <ProjectDialog title={t('delete')} submit={t('delete')} danger close={()=>setEntry(undefined)} onSave={async()=>{
          await save(pathFor(ctx.data.project.id)+'/tasks/'+entry.task_id+'/worklogs/'+entry.id,'DELETE');ctx.refresh()
        }}>{entry.comment || formatDate(entry.started_at,true)}</ProjectDialog> :
          <WorklogDialog id={ctx.data.project.id} tasks={ctx.data.tasks} entry={entry} saved={ctx.refresh} close={()=>setEntry(undefined)}/>)}
      </main>
    </div>
  );
};

export default ProjectTimePage;
