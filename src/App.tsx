import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthLayout } from './features/auth/AuthLayout'
import { AuthForm } from './features/auth/AuthForm'
import ThemeProviderAnt from './theme/ThemeProviderAnt'
import Router from './Router/Router'
import { useStore } from './stores/MobxStoreProvider'
import { observer } from 'mobx-react-lite'
import { WorkspaceFlow } from './features/workspaces/WorkspaceFlow'

const App = observer(function App() {
  const { themeStore } = useStore()
  return (
    <ThemeProviderAnt>
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route index element={<Navigate to="/sign-in" replace />} />
            <Route path="sign-in" element={<AuthForm key="sign-in" mode="signIn" />} />
            <Route path="sign-up" element={<AuthForm key="sign-up" mode="signUp" />} />
            <Route path="forgot-password" element={<AuthForm key="reset" mode="reset" />} />
            <Route path="invite" element={<AuthForm key="invite" mode="invite" />} />
          </Route>
          <Route path="overview" element={<Navigate to="/workspaces" replace />} />
          <Route path="workspaces/*" element={<WorkspaceFlow />} />
          <Route path="*" element={<Router onToggleTheme={themeStore.onToggleTheme} isDark={themeStore.isDarkMode} />} />
        </Routes>
      </BrowserRouter>
    </ThemeProviderAnt>
  )
})

export default App
