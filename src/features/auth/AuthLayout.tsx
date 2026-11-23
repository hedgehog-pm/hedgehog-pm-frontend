import { observer } from 'mobx-react-lite'
import { useStore } from '../../stores/MobxStoreProvider'
import { Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BoardPreview } from './BoardPreview'
import sun from '../../assets/auth/sun.svg'
import moon from '../../assets/auth/moon.svg'
import styles from './Auth.module.scss'

export const AuthLayout = observer(function AuthLayout() {
  const { t } = useTranslation()
  const { themeStore } = useStore()
  const dark = themeStore.isDarkMode

  return (
    <main className={styles.page}>
      <section className={styles.left}>
        <header className={styles.brand}>Hedgehog PM</header>
        <div className={styles.center}>
          <Outlet />
          <div className={styles.preferences}>
            <button aria-label={t(dark ? 'lightTheme' : 'darkTheme')} onClick={themeStore.onToggleTheme}>
              <img src={dark ? moon : sun} alt="" />
            </button>

          </div>
        </div>
        <footer className={styles.copyright}>© 2026 Hedgehog PM</footer>
      </section>
      <BoardPreview />
    </main>
  )
})
