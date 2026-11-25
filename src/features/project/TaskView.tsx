import { useCallback, useState } from 'react'
import { Drawer } from 'antd'
import { ArrowLeftOutlined, CloseOutlined, EditOutlined, ExportOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { Link, useLocation } from 'react-router'
import Button from '../../ui/atoms/button/Button'
import { pages, request, type Task, type Worklog } from '../workspaces/tracker'
import { TaskTransitions } from '../workspaces/TaskTransitions'
import { useText } from '../workspaces/SectionUI'
import { useTrackerLabel } from '../workspaces/trackerLabel'
import { useProject } from './context'
import { pathFor, save, type ProjectData } from './api'
import { ProjectDialog } from './ProjectDialog'
import { duration, formatDate } from './format'
import { useLoad } from './useLoad'
import styles from './TaskView.module.scss'
import priorityStyles from './PriorityBadge.module.scss'

type Props = { task: Task; full?: boolean; close: () => void }
type Actions = Pick<ReturnType<typeof useProject>, 'base' | 'data' | 'refresh' | 'editTask' | 'logTime'>
export function TaskView(props: Props) {
  const context = useProject()
  return <TaskSurface {...context} {...props} />
}

export function TaskSurface({ task, full, close, data, base, refresh, editTask, logTime }: Props & Actions) {
  const l = useText(), label = useTrackerLabel()
  const [deleting, setDeleting] = useState(false)
  const [savingPriority, setSavingPriority] = useState(false)
  const [priorityError, setPriorityError] = useState('')
  const location = useLocation()
  const search = new URLSearchParams(location.search)
  search.delete('dialog')
  search.delete('task')
  const returnTo = location.pathname + (search.size ? '?' + search : '')
  const url = pathFor(data.project.id) + '/tasks/' + task.id
  const logs = useLoad(useCallback(signal => pages<Worklog>(url + '/worklogs', signal), [url, task]))
  const spent = logs.value?.reduce((total, entry) => total + entry.time_spent_seconds, 0)
  const field = (items: ProjectData['priorities'], id: number) => label(items.find(i => i.id === id)?.name)
  async function updatePriority(priority_id: number) {
    setSavingPriority(true)
    setPriorityError('')
    try {
      const { title, description, module_id, estimate_seconds, due_date } = await request<Task>(url)
      await save(url, 'PUT', { title, description, module_id, estimate_seconds, due_date, priority_id })
      refresh()
    } catch (error) {
      setPriorityError(error instanceof Error ? error.message : String(error))
    } finally { setSavingPriority(false) }
  }
  const Heading = full ? 'h1' : 'h2'
  const content = <article className={styles.task} data-full={!!full}>
    <header className={styles.header}>
      <div className={styles.bar}><span className={styles.key}>{task.key}</span>
        <Button size="small" icon={<EditOutlined />} onClick={() => editTask(task.id)}>{l('Редактировать задачу')}</Button>
        {full ? <Button size="small" variant="ghost" icon={<ArrowLeftOutlined />} onClick={close}>{l('Назад')}</Button> :
          <><Link to={base + '/task/' + task.id} state={{returnTo}}><ExportOutlined /> {l('Открыть страницу')}</Link>
          <Button size="small" variant="ghost" aria-label={l('Закрыть')} icon={<CloseOutlined />} onClick={close}/></>}
      </div><Heading>{task.title}</Heading>
    </header>
    <div className={styles.columns}>
      <section className={styles.body}><h3>{l('Описание')}</h3>
        <p className={styles.description}>{task.description || l('Нет описания')}</p>
        {!!logs.value?.length && <section className={styles.journal}><h3>{l('Журнал времени')}</h3>
          <ul>{logs.value.map(entry => <li key={entry.id}><time dateTime={entry.started_at}>{formatDate(entry.started_at,true)}</time>
            <strong>{duration(entry.time_spent_seconds)}</strong>{entry.comment && <p>{entry.comment}</p>}</li>)}</ul>
        </section>}
      </section>
      <aside className={styles.details}>
        <TaskTransitions project={data.project.id} task={task.id} current={field(data.statuses,task.status_id)} changed={refresh}/>
        <label>{l('Приоритет')}<select className={priorityStyles.picker} data-priority={data.priorities.find(p=>p.id===task.priority_id)?.name.toLowerCase()} value={task.priority_id} disabled={savingPriority}
          onChange={e=>void updatePriority(Number(e.target.value))}>
          {data.priorities.map(p=><option key={p.id} value={p.id}>{label(p.name)}</option>)}
        </select></label>
        {priorityError && <p role="alert">{priorityError}</p>}
        <dl>{[[l('Тип задачи'), field(data.types,task.task_type_id)],
          [l('Срок'), formatDate(task.due_date)], [l('Проект'), data.project.name],
          [l('Модуль'), data.modules.find(m=>m.id===task.module_id)?.name], [l('Дата создания'), formatDate(task.created_at)]].map(([name,value]) =>
          <div key={name}><dt>{name}</dt><dd>{value || '—'}</dd></div>)}</dl>
        <section className={styles.budget}><h3>{l('Учёт времени')}</h3>
          <dl><div><dt>{l('Оценка')}</dt><dd>{task.estimate_seconds == null ? '—' : duration(task.estimate_seconds)}</dd></div>
          <div><dt>{l('Затрачено')}</dt><dd>{spent == null ? '—' : duration(spent)}</dd></div></dl>
          {logs.error && <p role="alert">{logs.error} <Button onClick={logs.refresh}>{l('Повторить')}</Button></p>}
          <Button size="small" icon={<ClockCircleOutlined />} onClick={()=>logTime(task.id)}>{l('Записать время')}</Button>
        </section>
        {full && <Button size="small" variant="ghost" onClick={()=>setDeleting(true)}>{l('Удалить задачу')}</Button>}
      </aside>
    </div>
  </article>
  return full ? <>{content}{deleting && <ProjectDialog title={l('Удалить задачу')} submit={l('Удалить')} danger close={()=>setDeleting(false)}
    onSave={async()=>{await save(url,'DELETE');refresh();close()}}>{task.key} · {task.title}</ProjectDialog>}</> :
    <Drawer open placement="right" size="min(900px, 100vw)" title={task.key+' · '+task.title} rootClassName={styles.drawer} closable={false} onClose={close}>{content}</Drawer>
}
