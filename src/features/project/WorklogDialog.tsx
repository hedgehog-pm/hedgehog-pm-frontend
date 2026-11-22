import { useProject } from './context'
import { Input } from 'antd'
import { useText } from '../workspaces/SectionUI'
import type { Task, Worklog } from '../workspaces/tracker'
import { ProjectDialog } from './ProjectDialog'
import { pathFor,save } from './api'
import styles from './Project.module.scss'

function localDate(value: Date) {
  return new Date(value.getTime()-value.getTimezoneOffset()*60000).toISOString().slice(0,19)
}
export function WorklogDialog({ id,tasks,taskId,entry,saved,close }:{ id:number; tasks:Task[]; taskId?:number; entry?:Worklog; saved:()=>void; close:()=>void }) {
  const l=useText()
  const {update}=useProject()
  return <ProjectDialog title={l('Записать время')} close={close} submit={l('Сохранить')} onSave={async fields=>{
    const task=entry?.task_id ?? Number(fields.get('task'))
    const url=pathFor(id)+'/tasks/'+task+'/worklogs'
    const seconds=Math.round(Number(fields.get('minutes'))*60)
    const values={ started_at:new Date(String(fields.get('start'))).toISOString(),time_spent_seconds:seconds,comment:String(fields.get('comment')??'').trim() || null }
    if (seconds<1) throw new Error(l('Введите длительность'))
    const result=await save<Worklog>(entry ? url+'/'+entry.id : url,entry?'PUT':'POST',values)
    const key=tasks.find(t=>t.id===task)?.key
    if(!entry&&key)update(d=>({...d,logAuthors:{...d.logAuthors,[key+':'+result.id]:'self'}}))
    saved()
  }}>
    <label>{l('Задача')}<select required name="task" defaultValue={entry?.task_id ?? taskId} disabled={!!entry}>
      {tasks.map(t=><option key={t.id} value={t.id}>{t.key} · {t.title}</option>)}</select></label>
    <div className={styles.pair}><label>{l('Дата и время')}<input type="datetime-local" step="1" required name="start" defaultValue={localDate(entry?new Date(entry.started_at):new Date())} /></label>
      <label>{l('Длительность, мин')}<input required type="number" step="any" min={1/60} max={35791394} name="minutes" defaultValue={entry ? entry.time_spent_seconds/60 : ''} /></label></div>
    <label>{l('Комментарий')}<Input.TextArea name="comment" defaultValue={entry?.comment ?? ''} /></label>
  </ProjectDialog>
}
