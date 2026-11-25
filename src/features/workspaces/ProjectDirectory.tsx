import { useState } from 'react'
import { AppstoreOutlined, BarsOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { Link } from 'react-router'
import Input from '../../ui/atoms/input/Input'
import Segmented from '../../ui/atoms/segmented/Segmented'
import Button from '../../ui/atoms/button/Button'
import { EmptyState } from './EmptyState'
import { matches, useText } from './SectionUI'
import type { WorkspaceData } from './workspaceData'
import type { Snapshot } from './useOverview'
import styles from './ProjectDirectory.module.scss'

type Props = { local: Pick<WorkspaceData,'projectNotes'>; data: Snapshot; query: string; base: string; create: () => void; reload: () => void }
export function ProjectDirectory({ local, data, query, base, create, reload }: Props) {
  const l = useText()
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')
  const list = data.list?.filter(project => [search, query].every(value => matches(value, project.name, project.key))) ?? []
  const summaries = new Map(data.summaries?.map(summary => [summary.project.id, summary]))
  return <div className={styles.catalog}>
    <header className={styles.toolbar}>
      <h1>{l('Проекты')}</h1>
      <Input type="search" prefix={<SearchOutlined />} aria-label={l('Поиск проектов')} placeholder={l('Поиск проектов')} value={search} onChange={setSearch} allowClear/>
      <Segmented value={view} onChange={value=>setView(String(value))} options={[
        {value:'grid', label:<span aria-label={l('Карточки')} title={l('Карточки')} role="img"><AppstoreOutlined /></span>},
        {value:'list', label:<span aria-label={l('Список')} title={l('Список')} role="img"><BarsOutlined /></span>},
      ]}/>
      <Button variant="accent-alt" icon={<PlusOutlined />} onClick={create}>{l('Создать проект')}</Button>
    </header>
    {data.failed && <p role="alert">{l('Ошибка загрузки данных')} <Button onClick={reload}>{l('Повторить')}</Button></p>}
    <div className={styles.projects} data-view={view}>{list.map(project => {
      const summary = summaries.get(project.id)
      const counts = { todo:0, in_progress:0, done:0 }
      if (summary) {
        const categories = new Map(summary.statuses.map(status => [status.id, status.category]))
        for (const task of summary.tasks) {
          const category = categories.get(task.status_id)
          if (category) counts[category]++
        }
      }
      const description = local.projectNotes?.[project.id]?.description
      const metrics = [[l('В работе'),counts.in_progress], [l('К выполнению'),counts.todo], [l('Завершено'),counts.done], [l('Всего'),summary?.tasks.length]]
      return <article className={styles.project} key={project.id}>
        <div className={styles.copy}><h2><i aria-hidden="true" data-color={project.id % 3}/><Link to={base+'/'+project.id+'/overview'}>{project.name}</Link></h2>
          <code>{project.key}</code>{description && <p>{description}</p>}</div>
        <dl>{metrics.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{summary ? value : '—'}</dd></div>)}</dl>
      </article>
    })}</div>
    {!list.length && !data.failed && (data.list ? <EmptyState kind={data.list.length ? 'search' : 'folder'} title={l(data.list.length ? 'Проекты не найдены' : 'Проектов пока нет')}
      hint={l(data.list.length ? 'Попробуйте другое название или ключ проекта.' : 'Создайте первый проект, чтобы начать работу с задачами.')}/> : <p role="status">{l('Загрузка…')}</p>)}
  </div>
}
