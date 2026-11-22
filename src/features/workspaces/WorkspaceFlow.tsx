import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '../../ui/atoms/button/Button'
import { FormField as Input } from '../../ui/molecules/formField/FormField'
import { LinkRouter as Link } from '../../ui/atoms/link/LinkRouter'
import styles from './WorkspaceFlow.module.scss'

import { dataKey, readWorkspace, type Role } from './workspaceData'
import type { WorkspaceActions } from './WorkspaceSettings'
import { WorkspacePages } from './WorkspacePages'

export type Workspace = { id: string; name: string; description: string }
const storageKey = 'hedgehog.demo.workspaces'

function loadWorkspaces(): Workspace[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? sessionStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(stored) ? stored.filter((item): item is Workspace =>
      item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.description === 'string') : []
  } catch {
    return []
  }
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className={styles.card}><h1>{title}</h1>{children}</section>
}

function CreateWorkspace({ onCreate }: { onCreate: (name: string, description: string) => void }) {
  const { t } = useTranslation()
  const [invalid, setInvalid] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    if (!name) {
      setInvalid(true)
      form.querySelector('input')?.focus()
      return
    }
    onCreate(name, String(data.get('description') ?? '').trim())
  }
  return (
    <Panel title={t('newSpace')}>
      <p className={styles.muted}>{t('combine')}</p>
      <form onSubmit={submit} className={styles.stack} noValidate>
        <Input label={t('name')} name="name" placeholder={t('studio')} maxLength={100} required
          error={invalid ? t('spaceError') : undefined} onChange={() => setInvalid(false)} />
        <Input label={t('description')} name="description" placeholder={t('spaceExample')} maxLength={400} />
        <div className={styles.info}><strong>{t('adminTitle')}</strong><p>{t('adminBody')}</p></div>
        <Button variant="accent" htmlType="submit">{t('createSpace')}</Button>
      </form>
      <Link to="/workspaces">{t('back')}</Link>
    </Panel>
  )
}

function InviteTeam({ space }: { space: Workspace }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [error, setError] = useState(false)
  const [count, setCount] = useState(0)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('emails') as HTMLInputElement
    const emails = field.value.trim().split(/[,;\s]+/).filter(Boolean)
    if (!emails.length || emails.some(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      setError(true)
      field.focus()
      return
    }
    const fields = new FormData(event.currentTarget)
    const role: Role = fields.get('role') === 'viewer' ? 'Наблюдатель' : 'Участник'
    const expires = new Date(Date.now() + Number(fields.get('days')) * 86400000).toISOString()
    const data = readWorkspace(space.id)
    const incoming = [...new Set(emails.map(email => email.toLowerCase()))].filter(email =>
      !data.members.some(m => m.email === email) && !data.invitations.some(i => i.email === email && Date.parse(i.expires) > Date.now()))
    const invitations = incoming.map(email => ({ id: crypto.randomUUID(), email, role, expires }))
    localStorage.setItem(dataKey(space.id), JSON.stringify({ ...data, invitations: [...data.invitations,...invitations] }))
    setCount(invitations.length)
  }
  return (
    <Panel title={t('inviteTeam')}>
      <p className={styles.muted}>{t('chooseRole')}</p>
      <form onSubmit={submit} onChange={() => { setError(false); setCount(0) }} className={styles.stack} noValidate>
        <Input label={t('teamEmails')} name="emails" placeholder="alex@example.com, sam@example.com"
          error={error ? t('emailError') : undefined} required />
        <label className={styles.select}>{t('role')}
          <select name="role" defaultValue="member"><option value="member">{t('member')}</option><option value="viewer">{t('viewer')}</option></select>
        </label>
        <label className={styles.select}>{t('expires')}
          <select name="days" defaultValue="7"><option value="1">{t('oneDay')}</option><option value="7">{t('week')}</option><option value="30">{t('month')}</option></select>
        </label>
        <Button htmlType="submit" variant="accent">{t('sendInvites')}</Button>
        {count > 0 && <p className={styles.info} role="status">{t('inviteDemo', { count })}</p>}
      </form>
      <Button onClick={() => navigate('/workspaces/' + space.id)}>{t(count ? 'openSpace' : 'later')}</Button>
    </Panel>
  )
}

function SelectedWorkspace({ spaces, step, save, remove }: WorkspaceActions & { spaces: Workspace[]; step: 'open' | 'ready' | 'invite' }) {
  const { id } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const space = spaces.find(item => item.id === id)
  if (!space) return <Navigate to="/workspaces" replace />
  const url = '/workspaces/' + space.id
  if (step === 'invite') return <InviteTeam space={space} />
  if (step === 'ready') return (
    <Panel title={t('spaceReady')}>
      <p className={styles.muted}>{t('spaceCreated', { name: space.name })}</p>
      <span className={styles.badge}>{t('admin')}</span>
      <p>{t('rolesHint')}</p>
      <Button variant="accent" onClick={() => navigate(url + '/invite')}>{t('inviteTeam')}</Button>
      <Button onClick={() => navigate(url)}>{t('openSpace')}</Button>
    </Panel>
  )
  return <WorkspacePages key={space.id} space={space} save={save} remove={remove} />
}

export function WorkspaceFlow() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [created, setCreated] = useState(loadWorkspaces)
  const [hidden, setHidden] = useState<string[]>(() => JSON.parse(localStorage.getItem(storageKey + '.hidden') ?? '[]'))
  const defaults = [
    { id: 'studio', name: t('studio'), description: '' },
    { id: 'personal', name: t('personal'), description: '' },
  ]
  const spaces = [...defaults.filter(s => !created.some(c => c.id === s.id)), ...created].filter(s => !hidden.includes(s.id))
  function persist(next: Workspace[]) {
    localStorage.setItem(storageKey, JSON.stringify(next))
    setCreated(next)
  }
  const actions: WorkspaceActions = {
    save: space => persist([...created.filter(s => s.id !== space.id), space]),
    remove: id => {
      const nextHidden = [...hidden,id]
      localStorage.setItem(storageKey + '.hidden', JSON.stringify(nextHidden))
      setHidden(nextHidden)
      persist(created.filter(s => s.id !== id))
      localStorage.removeItem(dataKey(id))
      navigate('/workspaces', { replace:true })
    },
  }
  function create(name: string, description: string) {
    const space = { id: crypto.randomUUID(), name, description }
    const next = [...created, space]
    persist(next)
    navigate('/workspaces/' + space.id + '/ready', { replace: true })
  }
  return (
    <Routes>
        <Route path=":id/*" element={<SelectedWorkspace {...actions} spaces={spaces} step="open" />} />
        <Route element={<main className={styles.page}><header>Hedgehog PM</header><Outlet /></main>}>
        <Route index element={
          <Panel title={t('workspaces')}>
            <p className={styles.muted}>{t('pickSpace')}</p>
            <ul className={styles.list}>{spaces.map(space => (
              <li key={space.id}><strong>{space.name}</strong>
                <Button variant="accent" aria-label={t('openNamed', { name: space.name })} onClick={() => navigate('/workspaces/' + space.id)}>{t('open')}</Button>
              </li>
            ))}</ul>
            <Button onClick={() => navigate('/workspaces/new')}>{t('createSpace')}</Button>
            <Link to="/sign-in">{t('backToSignIn')}</Link>
          </Panel>
        } />
        <Route path="new" element={<CreateWorkspace onCreate={create} />} />
        <Route path=":id/ready" element={<SelectedWorkspace {...actions} spaces={spaces} step="ready" />} />
        <Route path=":id/invite" element={<SelectedWorkspace {...actions} spaces={spaces} step="invite" />} />
        <Route path="*" element={<Navigate to="/workspaces" replace />} />
        </Route>
    </Routes>
  )
}
