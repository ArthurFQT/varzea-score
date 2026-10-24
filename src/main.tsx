import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.tsx'
import ResultsApp from './ResultsApp.tsx'
import ResultsLandingApp from './ResultsLandingApp.tsx'

const { pathname } = window.location
const resultsDetailMatch = pathname.match(/^\/resultados\/([^/]+)/)
const isResultsIndex = /^\/resultados\/?$/.test(pathname)

const page = resultsDetailMatch
  ? <ResultsApp drawEventId={resultsDetailMatch[1]} />
  : isResultsIndex
    ? <ResultsLandingApp />
    : <App />

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {page}
    <Analytics />
  </StrictMode>,
)
