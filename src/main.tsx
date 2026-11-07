import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { initializeLocale } from './lib/i18n'
import { ProductInfoBar, UserManualProvider } from './components/Information'
import { PetCompanion } from './components/PetCompanion'

const root = createRoot(document.getElementById('root')!)
root.render(<main className="mode-page" aria-busy="true"><p role="status">Flamescion…</p></main>)
void initializeLocale().then(() => root.render(<StrictMode><UserManualProvider><ProductInfoBar /><App /><PetCompanion /></UserManualProvider></StrictMode>))
