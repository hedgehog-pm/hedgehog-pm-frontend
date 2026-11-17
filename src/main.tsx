import { ConfigProvider } from 'antd'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.scss'
import './i18n'
import App from './App.tsx'

document.documentElement.dataset.theme = localStorage.getItem('hedgehog.theme') === 'dark' ? 'dark' : 'light'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider theme={{ token: { fontFamily: "Manrope, 'Segoe UI', sans-serif" } }}>
      <App />
    </ConfigProvider>
  </StrictMode>,
)
