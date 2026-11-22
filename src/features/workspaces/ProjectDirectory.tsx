import { useState } from 'react'
import { Input } from 'antd'
import Button from '../../ui/atoms/button/Button'
import type { Snapshot } from './useOverview'
import { Heading, matches, useText } from './SectionUI'
import styles from './WorkspaceOverview.module.scss'

type Props = { data: Snapshot; query: string; open: (id: number) => void; create: () => void; reload: () => void }
export function ProjectDirectory({ data, query, open, create, reload }: Props) {
  const l = useText()
  const [search, setSearch] = useState('')
  const list = data.list?.filter(p => matches(search, p.name, p.key) && matches(query, p.name, p.key)) ?? []
  return <><Heading title={l('Проекты')} subtitle={l('Организуйте работу команды и управляйте доступом')} action={l('Создать проект')} onAction={create} />
    <div className={styles.tools}><Input aria-label={l('Найти проект')} placeholder={l('Найти проект')} value={search} allowClear onChange={e => setSearch(e.target.value)} /></div>
    {data.failed && <p role="alert">{l('Ошибка загрузки данных')} <Button onClick={reload}>{l('Повторить')}</Button></p>}
    <div className={styles.directory}>{list.map(project => {
      const summary = data.summaries?.find(s => s.project.id === project.id)
      return <article key={project.id}><small>{project.key}</small><h2>{project.name}</h2>
        <p>{l('Задач')} · {summary?.tasks.length ?? '—'}</p><Button onClick={() => open(project.id)}>{l('Открыть проект')}</Button></article>
    })}</div>
    {!list.length && !data.failed && <p role="status">{l(data.list ? 'Проекты не найдены' : 'Загрузка…')}</p>}
    <aside className={styles.note}><strong>{l('Приватные проекты')}</strong><p>{l('В списке отображаются проекты, доступные через Tracker.')}</p></aside>
  </>
}
