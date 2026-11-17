import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthLayout } from './features/auth/AuthLayout'
import { AuthForm } from './features/auth/AuthForm'
import { WorkspaceFlow } from './features/workspaces/WorkspaceFlow'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route index element={<Navigate to="/sign-in" replace />} />
          <Route path="sign-in" element={<AuthForm key="sign-in" mode="signIn" />} />
          <Route path="sign-up" element={<AuthForm key="sign-up" mode="signUp" />} />
          <Route path="forgot-password" element={<AuthForm key="reset" mode="reset" />} />
          <Route path="invite" element={<AuthForm key="invite" mode="invite" />} />
        </Route>
        <Route path="workspaces/*" element={<WorkspaceFlow />} />
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
