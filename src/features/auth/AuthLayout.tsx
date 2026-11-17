import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BoardPreview } from './BoardPreview'
import sun from '../../assets/auth/sun.svg'
import moon from '../../assets/auth/moon.svg'
import styles from './Auth.module.scss'

export function AuthLayout() {
  const { t, i18n } = useTranslation()
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('hedgehog.theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <main className={styles.page}>
      <section className={styles.left}>
        <header className={styles.brand}>Hedgehog PM</header>
        <div className={styles.center}>
          <Outlet />
          <div className={styles.preferences}>
            <button aria-label={t(dark ? 'lightTheme' : 'darkTheme')} onClick={() => setDark(!dark)}>
              <img src={dark ? moon : sun} alt="" />
            </button>
            <button className={styles.language} aria-label={i18n.language === 'ru' ? 'Switch to English' : 'Переключить на русский'}
              onClick={() => void i18n.changeLanguage(i18n.language === 'ru' ? 'en' : 'ru')}>
              {i18n.language.toUpperCase()}
            </button>
          </div>
        </div>
        <footer className={styles.copyright}>© 2026 Hedgehog PM</footer>
      </section>
      <BoardPreview />
    </main>
  )
}
