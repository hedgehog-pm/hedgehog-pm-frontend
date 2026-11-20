import { useState } from 'react'
import { Drawer, Input, Layout } from 'antd'
import { observer } from 'mobx-react-lite'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import SideMenu from '../../Menu/SideMenu'
import { useStore } from '../../stores/MobxStoreProvider'
import Button from '../../ui/atoms/button/Button'
import { CreateProjectDialog } from './CreateProjectDialog'
import { useOverview } from './useOverview'
import styles from './WorkspaceOverview.module.scss'

export const WorkspaceOverview = observer(function WorkspaceOverview({ name }: { name: string }) {
  const { t, i18n } = useTranslation()
  const { themeStore } = useStore()
  const [revision, reload] = useState(0)
  const data = useOverview(revision)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [all, setAll] = useState(false)
  const [projectId, open] = useState<number>()
  const selected = data.list?.find(project => project.id === projectId)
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
    [t('myTasks'), '—'], [t('members'), '—'],
    [t('ws.week'), data.hours === undefined ? pending : t('ws.hours', { n: data.hours.toLocaleString(i18n.language, { maximumFractionDigits: 1 }) })],
  ]
  return <Layout className={styles.shell}>
    <SideMenu isDark={themeStore.isDarkMode} onToggleTheme={themeStore.onToggleTheme}
      overview={{ name, projects: data.list ?? [], open, showAll: () => { setQuery(''); setAll(true) } }} />
    <main className={styles.main}>
      <header className={styles.top}><span><Link to="/workspaces">{name}</Link> / {t('ws.title')}</span>
        <Input aria-label={t('ws.search')} placeholder={t('ws.search')} allowClear value={query} onChange={e => setQuery(e.target.value)} /></header>
      <section className={styles.body}>
        <div className={styles.heading}><div><h1>{t('ws.title')}</h1><p>{t('ws.subtitle', { name })}</p></div>
          <Button variant="accent" onClick={() => setCreating(true)}>{t('ws.create')}</Button></div>
        {data.failed && <div role="alert">{t('ws.fail.' + data.failed)} <Button onClick={() => reload(x => x + 1)}>{t('ws.retry')}</Button></div>}
        <div className={styles.cards}>{cards.map(([label, value]) => <section key={label}>
          <span>{label}</span><strong>{value}</strong>{value === '—' && <small>{t('ws.unavailable')}</small>}
        </section>)}</div>
        <div className={styles.columns}><section><h2>{t('ws.active')}</h2>
          <div className={styles.scroll}><table><thead><tr><th>{t('ws.project')}</th><th>{t('ws.progressLabel')}</th><th>{t('ws.access')}</th></tr></thead>
          <tbody>{filtered.slice(0, 3).map(project => {
            const stats = summaries.get(project.id)
            return <tr key={project.id}><td><button onClick={() => open(project.id)}>{project.name}</button><small>{project.key}</small></td>
              <td>{stats ? t('ws.progress', { done: stats.done, total: stats.tasks.length }) : pending}</td>
              <td title={t('ws.unavailable')}>—</td></tr>
          })}</tbody></table></div>
          {!filtered.length && <p role="status">{data.list ? t(query ? 'ws.noMatch' : 'ws.empty') : t(data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
          {!!filtered.length && <Button onClick={() => setAll(true)}>{t('ws.all')}</Button>}
        </section><aside className={styles.activity}><h2>{t('ws.recent')}</h2>
          {recent.map(({ project, task }) => <button key={task.key} onClick={() => open(project.id)}>
            {task.key} · {task.title}<small>{new Date(task.updated_at).toLocaleString(i18n.language)} · {project.name}</small></button>)}
          {!recent.length && <p>{t(data.summaries ? 'ws.noChanges' : data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
        </aside></div>
        <aside className={styles.note}><strong>{t('ws.teamAccess')}</strong><p>{t('ws.accessHint')}</p></aside>
      </section>
    </main>
    {creating && <CreateProjectDialog close={() => setCreating(false)} created={() => {
      setCreating(false)
      setQuery('')
      setAll(true)
      reload(value => value + 1)
    }} />}
    <Drawer open={all && !creating} title={t('projects')} onClose={() => setAll(false)}>
      {filtered.map(project => <Button key={project.id} onClick={() => { setAll(false); open(project.id) }}>
        {project.key} · {project.name}
      </Button>)}
      {!filtered.length && <p>{t(data.list ? 'ws.empty' : data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
    </Drawer>
    <Drawer open={!!selected} title={selected?.name} onClose={() => open(undefined)}>
      <p>{selected?.key}</p>
      {selected && (summaries.get(selected.id)?.tasks.map(task => <p key={task.id}>{task.key} · {task.title}</p>))}
      {selected && !summaries.get(selected.id)?.tasks.length && <p>{t(data.summaries ? 'ws.noTasks' : data.failed ? 'ws.unavailable' : 'ws.loading')}</p>}
      <Link to="/project_settings">{t('projectSettings')}</Link>
    </Drawer>
  </Layout>
})
