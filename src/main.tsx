import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { currentLocale, LanguageSelector, setLocale } from './lib/i18n'

setLocale(currentLocale())
createRoot(document.getElementById('root')!).render(<StrictMode><LanguageSelector /><App /></StrictMode>)
