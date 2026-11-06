import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { initializeLocale } from './lib/i18n'
import { ProductInfoBar, UserManualProvider } from './components/Information'
import { PetCompanion } from './components/PetCompanion'

const root = createRoot(document.getElementById('root')!)
root.render(<main className="mode-page" aria-busy="true"><p role="status">Flamescion…</p></main>)
// TEMP-10043 removal hook: remove this branch, retaining the original initialization below.
if (window.location.pathname.replace(/\/$/, '') === '/10043') {
  void import('../_temp_10043/client/Page').then(({ default: PetitionPage }) => root.render(<StrictMode><PetitionPage /></StrictMode>)).catch(() => root.render(<main><p role="alert">临时联名加载失败，请刷新重试。 / Petition failed to load. Please reload.</p><a href="/">返回首页 / Home</a></main>))
} else void initializeLocale().then(() => root.render(<StrictMode><UserManualProvider><ProductInfoBar /><App /><PetCompanion /></UserManualProvider></StrictMode>))
