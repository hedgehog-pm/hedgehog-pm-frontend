import { useTranslation } from 'react-i18next'
import Button from '../../ui/atoms/button/Button'
import type { Snapshot } from './useOverview'
import styles from './WorkspaceOverview.module.scss'

import { selfId, type WorkspaceData } from './workspaceData'

type Props = {
  local: WorkspaceData
  name: string; query: string; data: Snapshot; create: () => void; reload: () => void
  open: (id: number) => void; directory: () => void
}
export function WorkspaceOverview({ local, name, query, data, create, reload, open, directory }: Props) {
  const { t, i18n } = useTranslation()
  const keyword = query.trim().toLocaleLowerCase()
  const matches = (text: string) => text.toLocaleLowerCase().includes(keyword)
  const filtered = data.list?.filter(p => matches(p.name + ' ' + p.key)) ?? []
  const summaries = new Map(data.summaries?.map(s => [s.project.id, s]))
  const recent = (data.summaries ?? []).flatMap(s => s.tasks.map(task => ({ project: s.project, task })))
    .filter(({ project, task }) => matches([project.name, task.key, task.title].join(' ')))
    .sort((a, b) => Date.parse(b.task.updated_at) - Date.parse(a.task.updated_at)).slice(0, 3)
  const pending = data.failed ? '—' : '…'
  const cards = [
    [t('projects'), data.list?.length ?? pending],
    [t('myTasks'), data.summaries?.reduce((n,s) => n + s.tasks.filter(task => local.taskLinks[task.key]?.assignee === selfId).length, 0) ?? pending], [t('members'), local.members.length],
    [t('ws.week'), data.hours === undefined ? pending : t('ws.hours', { n: data.hours.toLocaleString(i18n.language, { maximumFractionDigits: 1 }) })],
  ]
  return <>
        <div className={styles.heading}><div><h1>{t('ws.title')}</h1><p>{t('ws.subtitle', { name })}</p></div>
          <Button variant="accent" onClick={() => create()}>{t('ws.create')}</Button></div>
        {data.failed && <div role="alert">{t('ws.fail.' + data.failed)} <Button onClick={() => reload()}>{t('ws.retry')}</Button></div>}
        <div className={styles.cards}>{cards.map(([label, value]) => <section key={label}>
          <span>{label}</span><strong>{value}</strong>{value === '—' && <small>{t('ws.unavailable')}</small>}
        </section>)}</div>
        <div className={styles.columns}><section><h2>{t('ws.active')}</h2>
          <div className={styles.scroll}><table><thead><tr><th>{t('ws.project')}</th><th>{t('ws.progressLabel')}</th><th>{t('ws.access')}</th></tr></thead>
          <tbody>{filtered.slice(0, 3).map(project => {
            const stats = summaries.get(project.id)
            return <tr key={project.id}><td><button onClick={() => open(project.id)}>{project.name}</button><small>{project.key}</small></td>
              <td>{stats ? t('ws.progress', { done: stats.done, total: stats.tasks.length }) : pending}</td>
              <td>{local.members.find(m => m.id === selfId)?.access[project.key] ? t('member') : '—'}</td></tr>
          })}</tbody></table></div>
          {!filtered.length && <p role="status">{data.list ? t(query ? 'ws.noMatch' : 'ws.empty') : t(data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
          {!!filtered.length && <Button onClick={() => directory()}>{t('ws.all')}</Button>}
        </section><aside className={styles.activity}><h2>{t('ws.recent')}</h2>
          {recent.map(({ project, task }) => <button key={task.key} onClick={() => open(project.id)}>
            {task.key} · {task.title}<small>{new Date(task.updated_at).toLocaleString(i18n.language)} · {project.name}</small></button>)}
          {!recent.length && <p>{t(data.summaries ? 'ws.noChanges' : data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
        </aside></div>
        <aside className={styles.note}><strong>{t('ws.teamAccess')}</strong><p>{t('ws.accessHint')}</p></aside>
  </>
}
