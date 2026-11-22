import { useState } from 'react'
import { Input, Modal } from 'antd'
import { Link } from 'react-router'
import Button from '../../ui/atoms/button/Button'
import { Heading, useText } from './SectionUI'
import type { Workspace } from './WorkspaceFlow'
import styles from './WorkspaceOverview.module.scss'

export type WorkspaceActions = { save: (space: Workspace) => void; remove: (id: string) => void }
export function WorkspaceSettings({ space, save, remove }: WorkspaceActions & { space: Workspace }) {
  const l = useText()
  const [name, setName] = useState(space.name)
  const [description, setDescription] = useState(space.description)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const base = '/workspaces/' + space.id
  return <><Heading title={l('Настройки пространства')} subtitle={l('Название, описание и параметры рабочего пространства')} />
    <form className={styles.form} onChange={() => setSaved(false)} onSubmit={e => {
      e.preventDefault()
      if (name.trim()) { save({ ...space,name:name.trim(),description:description.trim() }); setName(name.trim()); setSaved(true) }
    }}><label>{l('Название')}<Input required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
      <label>{l('Описание')}<Input.TextArea maxLength={400} value={description} onChange={e => setDescription(e.target.value)} /></label>
      <Button variant="accent" htmlType="submit" disabled={!name.trim()}>{l('Сохранить')}</Button>
      {saved && <span role="status">{l('Изменения сохранены')}</span>}
    </form>
    <nav className={styles.tabs}><Link to={base+'/roles'}>{l('Роли и разрешения')}</Link><Link to={base+'/invitations'}>{l('Управление приглашениями')}</Link></nav>
    <aside className={styles.note}><strong>{l('Удаление рабочего пространства')}</strong><p>{l('Будут удалены настройки и данные этого пространства в браузере. Проекты Tracker сохранятся.')}</p>
      <Button onClick={() => setDeleting(true)}>{l('Удалить пространство')}</Button></aside>
    <Modal open={deleting} title={l('Удалить пространство')} okText={l('Удалить')} cancelText={l('Отмена')}
      okButtonProps={{ danger:true }} onOk={() => remove(space.id)} onCancel={() => setDeleting(false)}><p>{space.name}</p></Modal>
  </>
}
