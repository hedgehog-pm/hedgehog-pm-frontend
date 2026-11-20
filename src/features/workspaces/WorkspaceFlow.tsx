import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '../../ui/atoms/button/Button'
import { FormField as Input } from '../../ui/molecules/formField/FormField'
import { LinkRouter as Link } from '../../ui/atoms/link/LinkRouter'
import styles from './WorkspaceFlow.module.scss'

type Workspace = { id: string; name: string; description: string }
const storageKey = 'hedgehog.demo.workspaces'

function loadWorkspaces(): Workspace[] {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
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
    setCount(new Set(emails).size)
  }
  return (
    <Panel title={t('inviteTeam')}>
      <p className={styles.muted}>{t('chooseRole')}</p>
      <form onSubmit={submit} onChange={() => { setError(false); setCount(0) }} className={styles.stack} noValidate>
        <Input label={t('teamEmails')} name="emails" placeholder="alex@example.com, sam@example.com"
          error={error ? t('emailError') : undefined} required />
        <label className={styles.select}>{t('role')}
          <select defaultValue="member"><option value="member">{t('member')}</option><option value="viewer">{t('viewer')}</option></select>
        </label>
        <label className={styles.select}>{t('expires')}
          <select defaultValue="7"><option value="1">{t('oneDay')}</option><option value="7">{t('week')}</option><option value="30">{t('month')}</option></select>
        </label>
        <Button htmlType="submit" variant="accent">{t('sendInvites')}</Button>
        {count > 0 && <p className={styles.info} role="status">{t('inviteDemo', { count })}</p>}
      </form>
      <Button onClick={() => navigate('/workspaces/' + space.id)}>{t(count ? 'openSpace' : 'later')}</Button>
    </Panel>
  )
}

function SelectedWorkspace({ spaces, step }: { spaces: Workspace[]; step: 'open' | 'ready' | 'invite' }) {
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
  return (
    <Panel title={space.name}>
      {space.description && <p>{space.description}</p>}
      <p className={styles.muted}>{t('demoWorkspace')}</p>
      <Link to="/project_settings">{t('projectSettings')}</Link>
      <Link to="/workspaces">{t('allSpaces')}</Link>
      <Link to="/sign-in">{t('backToSignIn')}</Link>
    </Panel>
  )
}

export function WorkspaceFlow() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [created, setCreated] = useState(loadWorkspaces)
  const spaces = [
    { id: 'studio', name: t('studio'), description: '' },
    { id: 'personal', name: t('personal'), description: '' },
    ...created,
  ]
  function create(name: string, description: string) {
    const space = { id: crypto.randomUUID(), name, description }
    const next = [...created, space]
    sessionStorage.setItem(storageKey, JSON.stringify(next))
    setCreated(next)
    navigate('/workspaces/' + space.id + '/ready', { replace: true })
  }
  return (
    <main className={styles.page}>
      <header>Hedgehog PM</header>
      <Routes>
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
        <Route path=":id/ready" element={<SelectedWorkspace spaces={spaces} step="ready" />} />
        <Route path=":id/invite" element={<SelectedWorkspace spaces={spaces} step="invite" />} />
        <Route path=":id" element={<SelectedWorkspace spaces={spaces} step="open" />} />
        <Route path="*" element={<Navigate to="/workspaces" replace />} />
      </Routes>
    </main>
  )
}
