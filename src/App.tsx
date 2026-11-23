import { ProjectRedirect } from './features/project/ProjectRedirect'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthLayout } from './features/auth/AuthLayout'
import { AuthForm } from './features/auth/AuthForm'
import ThemeProviderAnt from './theme/ThemeProviderAnt'

import { WorkspaceFlow } from './features/workspaces/WorkspaceFlow'

function App() {
  return (
    <ThemeProviderAnt>
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route index element={<Navigate to="/sign-in" replace />} />
            <Route path="sign-in" element={<AuthForm />} />
          </Route>
          <Route path="overview" element={<Navigate to="/workspaces" replace />} />
          <Route path="workspaces/*" element={<WorkspaceFlow />} />
          <Route path="*" element={<ProjectRedirect />} />
        </Routes>
      </BrowserRouter>
    </ThemeProviderAnt>
  )
}

export default App
