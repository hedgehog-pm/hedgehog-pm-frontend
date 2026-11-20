import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '../../ui/atoms/button/Button'
import { FormField as Input } from '../../ui/molecules/formField/FormField'
import { LinkRouter as Link } from '../../ui/atoms/link/LinkRouter'
import styles from './Auth.module.scss'

type Mode = 'signIn' | 'signUp' | 'reset' | 'invite'
type Field = 'name' | 'email' | 'password' | 'code'
const titles = { signIn: 'welcome', signUp: 'createAccount', reset: 'recover', invite: 'join' }
const actions = { signIn: 'login', signUp: 'register', reset: 'requestLink', invite: 'checkInvite' }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AuthForm({ mode }: { mode: Mode }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const needsPassword = mode === 'signIn' || mode === 'signUp'
  const fieldProps = (name: Field) => ({
    name,
    required: true,
    error: errors[name] && t(errors[name]),
    onChange: () => {
      if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }))
      setNotice('')
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (field: Field) => String(data.get(field) ?? '')
    const invalid: Partial<Record<Field, string>> = {}
    if (mode === 'signUp' && !value('name').trim()) invalid.name = 'nameError'
    if (mode !== 'invite' && !emailPattern.test(value('email').trim())) invalid.email = 'emailError'
    if (needsPassword && value('password').length < 8) invalid.password = 'passwordError'
    if (mode === 'invite' && !value('code').trim()) invalid.code = 'inviteError'
    setErrors(invalid)
    const firstError = Object.keys(invalid)[0]
    if (firstError) {
      const first = form.elements.namedItem(firstError)
      if (first instanceof HTMLInputElement) first.focus()
      return
    }
    if (needsPassword) {
      navigate('/workspaces')
    } else {
      setNotice(mode === 'reset' ? 'resetNotice' : 'inviteNotice')
    }
  }

  return (
    <>
      <h1>{t(titles[mode])}</h1>
      <p className={styles.hint}>{t('demoHint')}</p>
      <form className={styles.form} onSubmit={submit} noValidate>
        {mode === 'signUp' && <Input {...fieldProps('name')} label={t('fullName')} autoComplete="name" />}
        {mode === 'invite'
          ? <Input {...fieldProps('code')} label={t('inviteCode')} autoComplete="off" />
          : <Input {...fieldProps('email')} label="Email" type="email" autoComplete="email" placeholder="anna@studio.ru" />}
        {needsPassword && (
          <Input {...fieldProps('password')} label={t('password')} type="password"
            autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} placeholder={t('minLength')} />
        )}
        {mode === 'signIn' && <Link className={styles.forgot} to="/forgot-password">{t('forgot')}</Link>}
        <div className={styles.actions}>
          <Button htmlType="submit" variant="accent-alt">{t(actions[mode])}</Button>
          {mode === 'signIn' && <>
            <span>{t('or')}</span>
            <Button variant="accent" onClick={() => setNotice('tsuNotice')}>{t('tsu')}</Button>
          </>}
        </div>
        {notice && <p role="status" className={styles.notice}>{t(notice)}</p>}
      </form>
      <nav className={styles.links} aria-label={t('accountActions')}>
        {mode === 'signIn' ? <>
          <span>{t('noAccount')} <Link to="/sign-up">{t('registerLink')}</Link></span>
          <Link to="/invite">{t('haveInvite')}</Link>
        </> : <Link to="/sign-in">{t('backToSignIn')}</Link>}
      </nav>
    </>
  )
}
