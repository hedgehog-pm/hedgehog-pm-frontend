import { ProjectArea } from '../project/ProjectArea'
import { useState } from 'react'
import { AutoComplete, Drawer, Input, Layout } from 'antd'
import { observer } from 'mobx-react-lite'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import SideMenu from '../../Menu/SideMenu'
import { useStore } from '../../stores/MobxStoreProvider'
import { CreateProjectDialog } from './CreateProjectDialog'
import type { Workspace } from './WorkspaceFlow'
import { WorkspaceOverview } from './WorkspaceOverview'
import { ProjectDirectory } from './ProjectDirectory'
import { useOverview } from './useOverview'
import styles from './WorkspaceOverview.module.scss'
import { TaskDirectory } from './TaskDirectory'
import { selfId, useWorkspaceData } from './workspaceData'
import { People, Teams } from './PeopleDirectory'
import Button from '../../ui/atoms/button/Button'
import { useText } from './SectionUI'
import { FeedbackPages } from './FeedbackPages'
import { WorkspaceSettings, type WorkspaceActions } from './WorkspaceSettings'

const sections: Record<string, string> = { overview: 'ws.title', projects: 'projects', 'my-tasks': 'myTasks', teams: 'teams', members: 'members', roles: 'rolesAndAccess', invitations: 'invitations', requests: 'requestsAndSuggestions', proposals: 'requestsAndSuggestions', settings: 'settings' }

export const WorkspacePages = observer(function WorkspacePages({ space, save, remove }: WorkspaceActions & { space: Workspace }) {
  const l = useText()
  const path = useParams()['*'] || 'overview'
  const [section,projectSegment,tab='overview',fullId] = path.split('/')
  const inProject = section === 'projects' && /^[1-9][0-9]*$/.test(projectSegment ?? '')
  const base = '/workspaces/' + space.id
  const [local, update] = useWorkspaceData(space.id)
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { t } = useTranslation()
  const { themeStore } = useStore()
  const [revision, setRevision] = useState(0)
  const reload = () => setRevision(value => value + 1)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState({ section, value: '' })
  const query = search.section === section ? search.value : ''
  const selectedId = Number(params.get('project'))
  const data = useOverview(revision, section === 'overview' ? 'overview' : section === 'projects' && !inProject || section === 'my-tasks' || selectedId || query.trim().length >= 2 ? 'tasks' : 'projects')
  const selected = data.list?.find(p => p.id === selectedId)
  const summary = data.summaries?.find(s => s.project.id === selectedId)
  const requestedTab = params.get('tab') ?? ''
  const projectTab = ['overview','board','list','modules','wiki','time','members','settings'].includes(requestedTab) ? requestedTab : 'overview'
  const open = (id: number) => navigate(base + '/projects/' + id + '/' + projectTab)
  const directory = { local, update, projects: data.list ?? [], query, base }
  const destinations = [
    ...Object.entries(sections).map(([slug,key]) => ({ label: slug === 'requests' ? l('Заявки') : slug === 'proposals' ? l('Предложения') : t(key), value: base + '/' + slug })),
    ...(data.list ?? []).map(p => ({ label: p.key + ' · ' + p.name, value: base + '/projects/' + p.id + '/overview' })),
    ...(data.summaries ?? []).flatMap(s => s.tasks.map(task => ({ label: task.key + ' · ' + task.title, value: base + '/my-tasks?task=' + encodeURIComponent(task.key) }))),
  ]
  const options = query.trim() ? destinations.filter(d => d.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).slice(0,12) : []
  if (!Object.hasOwn(sections, section)) return <Navigate to={base} replace />
  return <Layout className={styles.shell}>
    <SideMenu isDark={themeStore.isDarkMode} onToggleTheme={themeStore.onToggleTheme}
      overview={{ name: space.name, projects: data.list || [], open, base, section }} />
    <main className={styles.main}>
      <header className={styles.top}><span><Link to="/workspaces">{space.name}</Link> / {inProject ? data.list?.find(p=>p.id===Number(projectSegment))?.name ?? t("projects") : t(sections[section])}</span>
        <AutoComplete value={query} options={options} onSearch={value => setSearch({ section, value })} onClear={() => setSearch({ section, value: '' })}
          onSelect={path => { setSearch({ section, value: '' }); navigate(path) }} allowClear>
          <Input aria-label={t('ws.search')} placeholder={t('ws.search')} /></AutoComplete></header>
      <section className={inProject ? styles.project : styles.body}>
        {section === 'overview' && <WorkspaceOverview local={local} name={space.name} query={query} data={data} create={() => setCreating(true)}
          reload={reload} open={open} directory={() => navigate(base + '/projects')} />}
        {['requests','proposals'].includes(section) && <FeedbackPages key={section} {...directory} section={section} />}
        {section === 'settings' && <WorkspaceSettings space={space} save={save} remove={remove} />}
        {section === 'teams' && <Teams {...directory} />}
        {['members','roles','invitations'].includes(section) && <People key={section} {...directory} section={section} />}
        {section === 'my-tasks' && <TaskDirectory local={local} update={update} data={data} query={query} reload={reload} />}
        {inProject && <ProjectArea key={projectSegment} id={Number(projectSegment)} tab={tab} fullId={Number(fullId)} workspace={base} query={query} local={local} update={update} changed={reload} />}
        {section === 'projects' && !inProject && <ProjectDirectory local={local} data={data} query={query} open={open} create={() => setCreating(true)} reload={reload} />}
      </section>
    </main>
    {creating && <CreateProjectDialog space={space.name} close={() => setCreating(false)} created={(project,notes) => {
      update(d => ({ ...d, projectNotes:{...d.projectNotes,[project.id]:notes}, members: d.members.map(m => m.id === selfId ? { ...m, access: { ...m.access, [project.key]: 'Администратор' } } : m) }))
      setCreating(false); setSearch({ section: 'projects', value: '' }); reload(); navigate(base + '/projects')
    }} />}
    <Drawer open={!!selectedId} title={selected?.name ?? t('projects')} onClose={() => setParams({})}>
      {selected && <><strong>{selected.key}</strong>
        {!local.members.find(m => m.id === selfId)?.access[selected.key] && <p><Button
          disabled={local.requests.some(r => r.member === selfId && r.project === selected.key)}
          onClick={() => update(d => ({ ...d, requests: [...d.requests, { id: crypto.randomUUID(), member: selfId, project: selected.key, role: 'Наблюдатель' }] }))}>
          {l(local.requests.some(r => r.member === selfId && r.project === selected.key) ? 'Заявка подана' : 'Запросить доступ')}</Button></p>}
        <Link to={base+'/projects/'+selected.id+'/settings'}>{t('projectSettings')}</Link></>}
      {summary?.tasks.map(task => <p key={task.id}>{task.key} · {task.title}</p>)}
      {!summary?.tasks.length && <p>{t(data.failed ? 'ws.unavailable' : !data.list || selected && !summary ? 'ws.loading' : selected ? 'ws.noTasks' : 'ws.noMatch')}</p>}
    </Drawer>
  </Layout>
})
