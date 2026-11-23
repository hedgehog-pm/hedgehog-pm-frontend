import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '../../ui/atoms/button/Button'
import { FormField } from '../../ui/molecules/formField/FormField'
import styles from './Auth.module.scss'

export function AuthForm() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    if (!String(fields.get('email')).trim().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) return setError('email')
    if (String(fields.get('password')).length < 8) return setError('password')
    navigate('/workspaces')
  }
  return <><h1>{t('welcome')}</h1>
    <p className={styles.hint}>Демонстрационный вход. Используйте тестовый email и пароль от 8 символов.</p>
    <form className={styles.form} onSubmit={submit} noValidate onChange={() => setError('')}>
      <FormField name="email" label="Email" type="email" autoComplete="username" defaultValue="anna@example.com" required error={error==='email' ? t('emailError') : undefined}/>
      <FormField name="password" label={t('password')} type="password" autoComplete="current-password" placeholder={t('minLength')} required error={error==='password' ? t('passwordError') : undefined}/>
      <Button htmlType="submit" variant="accent">{t('login')}</Button>
    </form></>
}
