import { ProjectSelect } from '../project/ProjectSelect'
import { ProjectDateField } from '../project/ProjectDateField'
import { formatDate } from '../project/format'
import projectStyles from '../project/Project.module.scss'
import { useTrackerLabel } from './trackerLabel'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { TaskTransitions } from './TaskTransitions'
import { Drawer, Input, Modal, Pagination } from 'antd'
import Button from '../../ui/atoms/button/Button'
import { createTask, mapLimited, taskOptions, type Option, type Project } from './tracker'
import { DataTable, Heading, matches, useText } from './SectionUI'
import { selfId, type UpdateData, type WorkspaceData } from './workspaceData'
import type { Snapshot } from './useOverview'
import styles from './WorkspaceOverview.module.scss'

type Props = { data: Snapshot; local: WorkspaceData; update: UpdateData; query: string; reload: () => void }
const views = ['Назначены мне', 'Созданы мной', 'Наблюдаю', 'Все доступные'] as const

function NewTask({ projects, local, close, created }: { projects: Project[]; local: WorkspaceData; close: () => void; created: (key: string, assignee: string) => void }) {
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
        const task = await createTask(project, { title, description: String(form.get('description')), task_type_id: Number(form.get('type')), due_date: String(form.get('due')) || null })
        created(task.key, String(form.get('assignee')))
      } catch { setError('Не удалось создать задачу'); setBusy(false) }
    }}>
      <label>{l('Проект')}<ProjectSelect label={l('Проект')} value={String(project)} disabled={busy} onChange={value => setProject(Number(value))}
        options={projects.map(p => ({value:String(p.id), label:p.name}))}/></label>
      <label>{l('Название')}<Input name="title" required pattern=".*\S.*" autoFocus /></label>
      <label>{l('Описание')}<Input.TextArea name="description" /></label>
      <label>{l('Тип задачи')}<ProjectSelect key={project} label={l('Тип задачи')} name="type" required disabled={busy || !options.length}
        options={options.map(o => ({value:String(o.id), label:label(o.name)}))}/></label>
      <label>{l('Исполнитель')}<ProjectSelect name="assignee" label={l('Исполнитель')} initial={selfId} disabled={busy}
        options={local.members.map(m => ({value:m.id, label:m.name}))}/></label>
      <label>{l('Срок')}<ProjectDateField name="due" label="Срок" disabled={busy}/></label>
      {error && <p role="alert">{l(error)} {!options.length && <Button onClick={() => setRetry(n => n+1)}>{l('Повторить')}</Button>}</p>}
      {!project && <p>{l('Сначала создайте проект')}</p>}
      <Button variant="accent" htmlType="submit" disabled={busy || !options.length}>{l('Создать задачу')}</Button>
    </form>
  </Modal>
}

export function TaskDirectory({ data, local, update, query, reload }: Props) {
  const l = useText(), label=useTrackerLabel()
  const [view, setView] = useState<number>(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [person, setPerson] = useState('')
  const [page, setPage] = useState(1)
  const workspaceId='studio'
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
    link: local.taskLinks[task.key] ?? {},
  })))
  const visible = rows.filter(r => [r.link.assignee === selfId, r.link.created, r.link.watching, true][view]
    && (!status || r.statusName === status) && (!person || r.link.assignee === person)
    && [query, search].every(q => matches(q, r.project.name, r.task.key, r.task.title)))
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / 5)))
  const pageRows = visible.slice((currentPage-1)*5, currentPage*5)
  const row = rows.find(r => r.task.key === selected)
  function patch(key: string, fields: Partial<WorkspaceData['taskLinks'][string]>) {
    update(d => ({ ...d, taskLinks: { ...d.taskLinks, [key]: { ...d.taskLinks[key], ...fields } } }))
  }
  return <><Heading title={l('Мои задачи')} subtitle={l('Задачи, назначенные вам в доступных проектах')} action={l('Создать задачу')} onAction={() => create(true)} />
    <div className={styles.tabs}>{views.map((label, i) => <button key={label} aria-pressed={i === view} onClick={() => { setPage(1); setView(i) }}>{l(label)}</button>)}</div>
    <div className={styles.tools}><Input allowClear placeholder={l('Поиск задач')} aria-label={l('Поиск задач')} value={search} onChange={e => setSearch(e.target.value)} />
      <select aria-label={l('Все статусы')} value={status} onChange={e => setStatus(e.target.value)}><option value="">{l('Все статусы')}</option>{[...new Set(rows.map(r => r.statusName))].map(s => <option key={s} value={s}>{label(s)}</option>)}</select>
      <select aria-label={l('Исполнитель')} value={person} onChange={e => setPerson(e.target.value)}><option value="">{l('Исполнитель')}</option>{local.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
    </div>
    {(data.failed || priorityError) && <p role="alert">{l('Ошибка загрузки данных')} <Button onClick={reload}>{l('Повторить')}</Button></p>}
    <DataTable headers={['Ключ','Задача','Статус','Приоритет','Исполнитель','Срок'].map(l)} empty={!visible.length ? l(data.summaries || data.failed ? 'Нет подходящих задач' : 'Загрузка…') : undefined}>
      {pageRows.map(r => <tr key={r.task.key}><td>{r.task.key}</td><td><button onClick={() => select(r.task.key)}>{r.task.title}</button></td>
        <td><span className={styles.badge}>{label(r.statusName)}</span></td><td>{label(r.priority)}</td><td>{local.members.find(m => m.id === r.link.assignee)?.name ?? '—'}</td><td>{formatDate(r.task.due_date)}</td></tr>)}
    </DataTable><small>{l('Показано задач')} · {pageRows.length} / {visible.length}</small>
    {visible.length > 5 && <Pagination current={currentPage} total={visible.length} pageSize={5} showSizeChanger={false} onChange={setPage} />}
    {creating && <NewTask projects={data.list ?? []} local={local} close={() => create(false)} created={(key, assignee) => {
      patch(key, { created: true, assignee }); create(false); setView(1); setStatus(''); setPerson(''); setSearch(''); reload()
    }} />}
    <Drawer rootClassName={projectStyles.workspaceDrawer} width="min(920px,100vw)" open={!!row} title={row?.task.key} onClose={() => select('')}>{row && <div className={styles.form}>
      <h2>{row.task.title}</h2><p>{row.task.description}</p><p>{row.project.name} · {label(row.statusName)}</p>
      <label>{l('Исполнитель')}<select value={row.link.assignee ?? ''} onChange={e => patch(selected,{ assignee: e.target.value })}><option value="">—</option>{local.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      <Link to={'/workspaces/'+workspaceId+'/projects/'+row.project.id+'/task/'+row.task.id}>{l('Открыть полную страницу')}</Link>
      <TaskTransitions key={selected} project={row.project.id} task={row.task.id} changed={reload} />
      <Button onClick={() => patch(selected,{ watching: !row.link.watching })}>{l(row.link.watching ? 'Перестать наблюдать' : 'Наблюдать')}</Button>
    </div>}</Drawer>
  </>
}
