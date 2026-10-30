import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { currentLocale, setLocale } from './lib/i18n'
import { ProductInfoBar, UserManualProvider } from './components/Information'
import { PetCompanion } from './components/PetCompanion'
import { AuthorFooter } from './components/AuthorFooter'

setLocale(currentLocale())
createRoot(document.getElementById('root')!).render(<StrictMode><UserManualProvider><ProductInfoBar /><App /><AuthorFooter /><PetCompanion /></UserManualProvider></StrictMode>)
