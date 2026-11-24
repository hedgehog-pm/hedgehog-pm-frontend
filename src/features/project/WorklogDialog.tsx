import { ProjectDateField } from './ProjectDateField'
import { ProjectSelect } from './ProjectSelect'
import { useProject } from './context'
import { Input } from 'antd'
import { useText } from '../workspaces/SectionUI'
import type { Task, Worklog } from '../workspaces/tracker'
import { ProjectDialog } from './ProjectDialog'
import { pathFor,save } from './api'
import styles from './Project.module.scss'

export function WorklogDialog({ id,tasks,taskId,entry,saved,close }:{ id:number; tasks:Task[]; taskId?:number; entry?:Worklog; saved:()=>void; close:()=>void }) {
  const l=useText()
  const {update}=useProject()
  return <ProjectDialog title={l(entry?'Изменить запись времени':'Записать время')} close={close} submit={l('Сохранить')} onSave={async fields=>{
    const task=entry?.task_id ?? Number(fields.get('task'))
    const url=pathFor(id)+'/tasks/'+task+'/worklogs'
    const seconds=Math.round(Number(fields.get('minutes'))*60)
    const values={ started_at:new Date(String(fields.get('start'))).toISOString(),time_spent_seconds:seconds,comment:String(fields.get('comment')??'').trim() || null }
    if (!Number.isSafeInteger(seconds) || seconds<1 || seconds>2147483647) throw new Error(l('Введите длительность'))
    const result=await save<Worklog>(entry ? url+'/'+entry.id : url,entry?'PUT':'POST',values)
    const key=tasks.find(t=>t.id===task)?.key
    if(!entry&&key)update(d=>({...d,logAuthors:{...d.logAuthors,[key+':'+result.id]:'self'}}))
    saved()
  }}>
    <label>{l('Задача')}<ProjectSelect name="task" label="Задача" required disabled={!!entry}
      initial={String(entry?.task_id || taskId || tasks[0]?.id || '')} options={tasks.map(t=>({value:String(t.id),label:t.key+' · '+t.title}))}/></label>
    <div className={styles.pair}><label>{l('Дата и время')}<ProjectDateField name="start" label="Дата и время" initial={entry?.started_at} withTime/></label>
      <label>{l('Длительность, мин')}<input required type="number" step="any" min={1/60} max={35791394} name="minutes" defaultValue={entry ? entry.time_spent_seconds/60 : ''} /></label></div>
    <label>{l('Комментарий')}<Input.TextArea name="comment" defaultValue={entry?.comment ?? ''} /></label>
  </ProjectDialog>
}
