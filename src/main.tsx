import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.tsx'
import ResultsApp from './ResultsApp.tsx'

const resultsMatch = window.location.pathname.match(/^\/resultados\/([^/]+)/)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {resultsMatch ? <ResultsApp drawEventId={resultsMatch[1]} /> : <App />}
    <Analytics />
  </StrictMode>,
)
