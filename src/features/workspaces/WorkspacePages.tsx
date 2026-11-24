import { ProjectArea } from '../project/ProjectArea'
import { useState } from 'react'
import { AutoComplete, Input } from 'antd'
import { observer } from 'mobx-react-lite'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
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

const sections: Record<string,string> = { overview:'ws.title', projects:'projects', 'my-tasks':'myTasks' }

export const WorkspacePages = observer(function WorkspacePages({ space }: { space: Workspace }) {
  const path = useParams()['*'] || 'overview'
  const [section,projectSegment,tab='overview',fullId] = path.split('/')
  const inProject = section === 'projects' && /^[1-9][0-9]*$/.test(projectSegment ?? '')
  const base = '/workspaces/' + space.id
  const [local, update] = useWorkspaceData(space.id)
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { themeStore } = useStore()
  const [revision, setRevision] = useState(0)
  const reload = () => setRevision(value => value + 1)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState({ section, value: '' })
  const query = search.section === section ? search.value : ''
  const data = useOverview(revision, inProject ? 'projects' : section === 'overview' ? 'overview' : 'tasks')
  const open = (id: number) => navigate(base + '/projects/' + id + '/overview')
  const destinations = [
    ...Object.entries(sections).map(([slug,key]) => ({ label: t(key), value: base + '/' + slug })),
    ...(data.list ?? []).map(p => ({ label: p.key + ' · ' + p.name, value: base + '/projects/' + p.id + '/overview' })),
    ...(data.summaries ?? []).flatMap(s => s.tasks.map(task => ({ label: task.key + ' · ' + task.title, value: base + '/projects/' + s.project.id + '/task/' + task.id }))),
  ]
  const options = query.trim() ? destinations.filter(d => d.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).slice(0,12) : []
  if (!Object.hasOwn(sections, section)) return <Navigate to={base} replace />
  return <div className={styles.shell}>
    <SideMenu isDark={themeStore.isDarkMode} onToggleTheme={themeStore.onToggleTheme}
      overview={{ name: space.name, currentProject: inProject ? data.list?.find(p=>p.id===Number(projectSegment)) : undefined, base }} />
    <main className={styles.main}>
      <header className={styles.top}><span><Link to="/workspaces">{space.name}</Link> / {inProject ? data.list?.find(p=>p.id===Number(projectSegment))?.name ?? t("projects") : t(sections[section])}</span>
        <AutoComplete value={query} options={options} onSearch={value => setSearch({ section, value })} onClear={() => setSearch({ section, value: '' })}
          onSelect={path => { setSearch({ section, value: '' }); navigate(path) }} allowClear>
          <Input aria-label={t('ws.search')} placeholder={t('ws.search')} /></AutoComplete></header>
      <section className={inProject ? styles.project : styles.body}>
        {section === 'overview' && <WorkspaceOverview local={local} name={space.name} query={query} data={data} create={() => setCreating(true)}
          reload={reload} open={open} openTask={(pid,tid)=>navigate(base+'/projects/'+pid+'/task/'+tid)} directory={() => navigate(base + '/projects')} />}
        {section === 'my-tasks' && <TaskDirectory local={local} update={update} data={data} query={query} reload={reload} />}
        {inProject && <ProjectArea key={projectSegment} id={Number(projectSegment)} tab={tab} fullId={Number(fullId)} workspace={base} query="" local={local} update={update} />}
        {section === 'projects' && !inProject && <ProjectDirectory local={local} data={data} query={query} open={open} create={() => setCreating(true)} reload={reload} />}
      </section>
    </main>
    {creating && <CreateProjectDialog space={space.name} close={() => setCreating(false)} created={(project,notes) => {
      update(d => ({ ...d, projectNotes:{...d.projectNotes,[project.id]:notes}, members: d.members.map(m => m.id === selfId ? { ...m, access: { ...m.access, [project.key]: 'Администратор' } } : m) }))
      setCreating(false); setSearch({ section: 'projects', value: '' }); reload(); open(project.id)
    }} />}
  </div>
})
