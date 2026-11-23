import { Link, Navigate, Route, Routes } from 'react-router'
import { useTranslation } from 'react-i18next'
import { WorkspacePages } from './WorkspacePages'
import styles from './WorkspaceFlow.module.scss'

export type Workspace = { id: string; name: string; description: string }
export function WorkspaceFlow() {
  const { t } = useTranslation()
  const space = { id: 'studio', name: t('studio'), description: '' }
  return <Routes>
    <Route index element={<main className={styles.page}><header>Hedgehog PM</header>
      <section className={styles.card}><h1>{t('workspaces')}</h1><ul className={styles.list}>
        <li><strong>{space.name}</strong><Link to="studio">{t('open')}</Link></li>
      </ul><Link to="/sign-in">{t('backToSignIn')}</Link></section></main>}/>
    <Route path="studio/*" element={<WorkspacePages space={space}/>}/>
    <Route path="*" element={<Navigate to="/workspaces" replace/>}/>
  </Routes>
}
