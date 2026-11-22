import { useTrackerLabel } from '../workspaces/trackerLabel'
import { useCallback,useState } from 'react'
import { Drawer,Input } from 'antd'
import { Link } from 'react-router'
import Button from '../../ui/atoms/button/Button'
import { pages,type Task,type Worklog } from '../workspaces/tracker'
import { TaskTransitions } from '../workspaces/TaskTransitions'
import { useText } from '../workspaces/SectionUI'
import { useProject } from './context'
import { pathFor,save } from './api'
import { ProjectDialog } from './ProjectDialog'
import { useLoad } from './useLoad'
import styles from './Project.module.scss'

export function TaskView({task,full,close}:{task:Task; full?:boolean; close:()=>void}){
  const l=useText(), label=useTrackerLabel()
  const {data,local,update,base,refresh,editTask,logTime}=useProject()
  const [deleting,setDeleting]=useState(false)
  const url=pathFor(data.project.id)+'/tasks/'+task.id
  const logs=useLoad(useCallback(signal=>pages<Worklog>(url+'/worklogs',signal),[url,task]))
  const title=task.key+' · '+task.title
  const checks=local.checks?.[task.key] ?? []
  const [text,setText]=useState('')
  const [check,setCheck]=useState('')
  const status=data.statuses.find(s=>s.id===task.status_id)?.name
  const detail=<div className={styles.stack}>
    <div><span className="statusBadge">{label(status)}</span><h3>{l('Описание')}</h3><p className={styles.detail}>{task.description || '—'}</p></div>
    {full && <><section><h3>{l('Подзадачи')} · {checks.filter(c=>c.done).length} / {checks.length}</h3>
      {checks.map(c=><div key={c.id}><label><input type="checkbox" checked={c.done} onChange={()=>update(d=>({...d,checks:{...d.checks,[task.key]:(d.checks?.[task.key]??[]).map(i=>i.id===c.id?{...i,done:!i.done}:i)}}))}/> {c.title}</label></div>)}
      <form onSubmit={e=>{e.preventDefault();if(!check.trim())return;update(d=>({...d,checks:{...d.checks,[task.key]:[...d.checks?.[task.key]??[],{id:crypto.randomUUID(),title:check.trim(),done:false}]}}));setCheck('')}}>
        <Input aria-label={l('Подзадача')} value={check} onChange={e=>setCheck(e.target.value)} /><Button htmlType="submit" disabled={!check.trim()}>{l('Добавить')}</Button></form></section>
      <section><h3>{l('Обсуждение')}</h3>{local.comments?.[task.key]?.map((c,i)=><p key={i}>{c}</p>)}
        <form onSubmit={e=>{e.preventDefault();if(!text.trim())return;update(d=>({...d,comments:{...d.comments,[task.key]:[...d.comments?.[task.key]??[],text.trim()]}}));setText('')}}>
          <Input.TextArea aria-label={l('Комментарий')} value={text} onChange={e=>setText(e.target.value)}/><Button htmlType="submit" disabled={!text.trim()}>{l('Отправить')}</Button></form></section></>}
  </div>
  const controls=<div className={styles.pair}>
    <TaskTransitions project={data.project.id} task={task.id} current={label(status)} changed={refresh}/>
    <label>{l('Исполнитель')} <select aria-label={l('Исполнитель')} className={styles.control} value={local.taskLinks[task.key]?.assignee??''} onChange={e=>update(d=>({...d,taskLinks:{...d.taskLinks,[task.key]:{...d.taskLinks[task.key],assignee:e.target.value}}}))}>
      <option value="">—</option>{local.members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
  </div>
  const fields=<div className={styles.stack}>
    {controls}
    {[[l('Тип задачи'),label(data.types.find(o=>o.id===task.task_type_id)?.name)],[l('Модуль'),data.modules.find(o=>o.id===task.module_id)?.name],[l('Приоритет'),label(data.priorities.find(o=>o.id===task.priority_id)?.name)],[l('Срок'),task.due_date],[l('Оценка, ч'),task.estimate_seconds==null?'—':task.estimate_seconds/3600]].map(([label,value])=><div key={label}><small>{label}</small>{value??'—'}</div>)}
    <div>{l('Учтено, ч')} · {logs.value ? +(logs.value.reduce((n,i)=>n+i.time_spent_seconds,0)/3600).toFixed(2) : '—'}</div>
    {logs.error && <Button onClick={logs.refresh}>{l('Повторить')}</Button>}
    <Button onClick={()=>logTime(task.id)}>{l('Записать время')}</Button>
    {full ? <Button variant="error" onClick={()=>setDeleting(true)}>{l('Удалить задачу')}</Button> : <Link to={base+'/task/'+task.id}>{l('Открыть полную страницу')}</Link>}
  </div>
  return full ? <><div className="titleRow"><div><h1>{task.title}</h1><Link to={base+'/list'}>{task.key} · {data.project.name}</Link></div><Button onClick={()=>editTask(task.id)}>{l('Редактировать')}</Button></div>
    <div className={styles.summary}><section className={styles.panel}>{detail}</section><aside className={styles.panel}>{fields}</aside></div>
    {deleting && <ProjectDialog title={l('Удалить задачу')} submit={l('Удалить')} danger close={()=>setDeleting(false)} onSave={async()=>{await save(url,'DELETE');refresh();close()}}>{title}</ProjectDialog>}
  </> : <Drawer open width="min(920px, 100vw)" rootClassName={styles.drawer} title={title} closable={false} onClose={close}>
    <div className={styles.preview}><Button onClick={close}>{l('Закрыть')}</Button>
      <h2>{title}</h2><p className={styles.subtitle}>{l('Быстрый просмотр задачи')}</p>
      <span className={styles.badge}>{label(status)}</span>
      <p className={styles.detail}>{task.description || '—'}</p>
      {controls}
      <p className={styles.meta}>{l('Модуль')} · {data.modules.find(o=>o.id===task.module_id)?.name??'—'} · {label(data.priorities.find(o=>o.id===task.priority_id)?.name)}</p>
      <p className={styles.meta}>{l('Учтено, ч')} · {logs.value ? +(logs.value.reduce((n,i)=>n+i.time_spent_seconds,0)/3600).toFixed(2) : '—'} · {l('Оценка, ч')} · {task.estimate_seconds==null?'—':task.estimate_seconds/3600}</p>
      {logs.error && <Button onClick={logs.refresh}>{l('Повторить')}</Button>}
      <Link className={styles.primaryLink} to={base+'/task/'+task.id}>{l('Открыть полную страницу')}</Link>
      <Button onClick={()=>logTime(task.id)}>{l('Записать время')}</Button>
    </div></Drawer>
}
