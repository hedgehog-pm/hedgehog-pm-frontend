import { PriorityBadge } from '../project/PriorityBadge'
import { ProjectSelect } from '../project/ProjectSelect'
import { ProjectDateField } from '../project/ProjectDateField'
import { formatDate } from '../project/format'
import projectStyles from '../project/Project.module.scss'
import { useTrackerLabel } from './trackerLabel'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { TaskSurface } from '../project/TaskView'
import { projectData } from '../project/api'
import { useLoad } from '../project/useLoad'
import { TaskEditor } from '../project/TaskEditor'
import { WorklogDialog } from '../project/WorklogDialog'
import { Drawer, Input, Modal, Pagination } from 'antd'
import Button from '../../ui/atoms/button/Button'
import { createTask, mapLimited, taskOptions, type Option, type Project } from './tracker'
import { DataTable, Heading, matches, useText } from './SectionUI'
import type { Snapshot } from './useOverview'
import styles from './WorkspaceOverview.module.scss'

type Props = { data: Snapshot; workspace: string; query: string; reload: () => void }

function NewTask({ projects, close, created }: { projects: Project[]; close: () => void; created: () => void }) {
  const l = useText(), label=useTrackerLabel()
  const [chosen, setProject] = useState<number>()
  const project = chosen ?? projects[0]?.id ?? 0
  const [options, setOptions] = useState<Option[]>([])
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const ctrl = new AbortController()
    setOptions([]); setError('')
    if (project) taskOptions(project, 'task-types', ctrl.signal).then(r => { if (!ctrl.signal.aborted) setOptions(r.items) })
      .catch(() => { if (!ctrl.signal.aborted) setError('Ошибка загрузки данных') })
    return () => ctrl.abort()
  }, [project, retry])
  return <Modal open centered width={920} rootClassName={projectStyles.dialog} title={l('Создать задачу')} footer={null} onCancel={busy ? undefined : close} closable={!busy} maskClosable={!busy}>
    <form className={projectStyles.form} onSubmit={async e => {
      e.preventDefault()
      const form = new FormData(e.currentTarget)
      const title = String(form.get('title')).trim()
      if (!title || busy) return
      setBusy(true); setError('')
      try {
        await createTask(project, { title, description: String(form.get('description')), task_type_id: Number(form.get('type')), due_date: String(form.get('due')) || null })
        created()
      } catch { setError('Не удалось создать задачу'); setBusy(false) }
    }}>
      <label>{l('Проект')}<ProjectSelect label={l('Проект')} value={String(project)} disabled={busy} onChange={value => setProject(Number(value))}
        options={projects.map(p => ({value:String(p.id), label:p.name}))}/></label>
      <label>{l('Название')}<Input name="title" required pattern=".*\S.*" autoFocus /></label>
      <label>{l('Описание')}<Input.TextArea name="description" /></label>
      <label>{l('Тип задачи')}<ProjectSelect key={project} label={l('Тип задачи')} name="type" required disabled={busy || !options.length}
        options={options.map(o => ({value:String(o.id), label:label(o.name)}))}/></label>
      <label>{l('Срок')}<ProjectDateField name="due" label="Срок" disabled={busy}/></label>
      {error && <p role="alert">{l(error)} {!options.length && <Button onClick={() => setRetry(n => n+1)}>{l('Повторить')}</Button>}</p>}
      {!project && <p>{l('Сначала создайте проект')}</p>}
      <Button variant="accent" htmlType="submit" disabled={busy || !options.length}>{l('Создать задачу')}</Button>
    </form>
  </Modal>
}

export function TaskDirectory({ data, workspace, query, reload }: Props) {
  const l = useText(), label=useTrackerLabel()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [params, setParams] = useSearchParams()
  const selected = params.get('task') ?? ''
  const select = (task: string) => setParams(task ? { task } : {})
  const [creating, create] = useState(false)
  const [priorities, setPriorities] = useState<Record<number,Option[]>>({})
  const [priorityError, setPriorityError] = useState(false)
  useEffect(() => {
    const ctrl = new AbortController()
    setPriorityError(false)
    if (data.list) mapLimited(data.list, async p => [p.id, (await taskOptions(p.id,'priorities',ctrl.signal)).items] as const, ctrl.signal)
      .then(items => { if (!ctrl.signal.aborted) setPriorities(Object.fromEntries(items)) })
      .catch(() => { if (!ctrl.signal.aborted) setPriorityError(true) })
    return () => ctrl.abort()
  }, [data.list])
  const rows = (data.summaries ?? []).flatMap(s => s.tasks.map(task => ({
    task, project: s.project, statusName: s.statuses.find(i => i.id === task.status_id)?.name ?? '—',
    priority: priorities[s.project.id]?.find(i => i.id === task.priority_id)?.name ?? '—',
  })))
  const visible = rows.filter(r => (!status || r.statusName === status) && [query, search].every(q => matches(q, r.project.name, r.task.key, r.task.title)))
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / 5)))
  const pageRows = visible.slice((currentPage-1)*5, currentPage*5)
  const row = rows.find(r => r.task.key === selected)
  return <><Heading title={l('Задачи')} subtitle={l('Задачи всех проектов рабочего пространства')} action={l('Создать задачу')} onAction={() => create(true)} />
    <div className={styles.tools}><Input allowClear placeholder={l('Поиск задач')} aria-label={l('Поиск задач')} value={search} onChange={e => setSearch(e.target.value)} />
      <select aria-label={l('Все статусы')} value={status} onChange={e => setStatus(e.target.value)}><option value="">{l('Все статусы')}</option>{[...new Set(rows.map(r => r.statusName))].map(s => <option key={s} value={s}>{label(s)}</option>)}</select>
    </div>
    {(data.failed || priorityError) && <p role="alert">{l('Ошибка загрузки данных')} <Button onClick={reload}>{l('Повторить')}</Button></p>}
    {!data.summaries && !data.failed && <p role="status">{l('Загрузка…')}</p>}
    <DataTable headers={['Ключ','Задача','Статус','Приоритет','Срок'].map(l)} empty={data.summaries && !visible.length ? l(rows.length ? 'Нет подходящих задач' : 'Задач пока нет') : undefined}>
      {pageRows.map(r => <tr key={r.task.key}><td>{r.task.key}</td><td><button onClick={() => select(r.task.key)}>{r.task.title}</button></td>
        <td><span className={styles.badge}>{label(r.statusName)}</span></td><td><PriorityBadge name={r.priority}/></td><td>{formatDate(r.task.due_date)}</td></tr>)}
    </DataTable><small>{l('Показано задач')} · {pageRows.length} / {visible.length}</small>
    {visible.length > 5 && <Pagination current={currentPage} total={visible.length} pageSize={5} showSizeChanger={false} onChange={setPage} />}
    {creating && <NewTask projects={data.list ?? []} close={() => create(false)} created={() => {
      create(false); setPage(1); setStatus(''); setSearch(''); reload()
    }} />}
    {row && <DirectoryPreview key={selected} project={row.project.id} id={row.task.id}
      workspace={workspace} close={()=>select('')} reload={reload}/>}
  </>
}

function DirectoryPreview({project,id,workspace,close,reload}: {
  project:number; id:number; workspace:string; close:()=>void; reload:()=>void
}) {
  const l=useText()
  const load=useLoad(useCallback(signal=>projectData(project,signal),[project]))
  const [action,setAction]=useState<'edit'|'time'>()
  const data=load.value
  const task=data?.tasks.find(item=>item.id===id)
  function refresh(){ load.refresh(); reload() }
  if(!data || !task) return <Drawer open title={l('Задача')} onClose={close}>
    {load.error ? <p role="alert">{load.error} <Button onClick={load.refresh}>{l('Повторить')}</Button></p> :
      l(data ? 'Задача не найдена' : 'Загрузка…')}
  </Drawer>
  return <><TaskSurface data={data} task={task} base={workspace+'/projects/'+project} close={close}
    refresh={refresh} editTask={()=>setAction('edit')} logTime={()=>setAction('time')}/>
    {action==='edit' && <TaskEditor data={data} task={task} close={()=>setAction(undefined)} saved={refresh}/>}
    {action==='time' && <WorklogDialog id={project} tasks={data.tasks} taskId={id} close={()=>setAction(undefined)} saved={refresh}/>}
  </>
}
