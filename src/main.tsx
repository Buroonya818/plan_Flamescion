import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { currentLocale, setLocale } from './lib/i18n'
import { ProductInfoBar } from './components/Information'
import { PetCompanion } from './components/PetCompanion'

setLocale(currentLocale())
createRoot(document.getElementById('root')!).render(<StrictMode><ProductInfoBar /><App /><PetCompanion /></StrictMode>)
