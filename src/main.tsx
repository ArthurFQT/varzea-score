import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.tsx'
import EventApp from './EventApp.tsx'
import Landing from './Landing.tsx'
import PlayerApp from './PlayerApp.tsx'
import ResultsApp from './ResultsApp.tsx'
import ResultsLandingApp from './ResultsLandingApp.tsx'
import { LoginScreen } from './components/auth/LoginScreen.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { getMe } from './utils/authApi.ts'

const { pathname } = window.location
const resultsDetailMatch = pathname.match(/^\/resultados\/([^/]+)/)
const eventMatch = pathname.match(/^\/evento\/([^/]+)/)
const isResultsIndex = /^\/resultados\/?$/.test(pathname)
const isResultsRoute = Boolean(resultsDetailMatch) || isResultsIndex

function OrganizerArea() {
  const { user } = useAuth()
  const [view, setView] = useState<'landing' | 'auth'>('landing')

  if (!user) {
    return view === 'landing' ? (
      <Landing onEnter={() => setView('auth')} />
    ) : (
      <LoginScreen onBack={() => setView('landing')} />
    )
  }
  if (user.role === 'admin') return <App />
  return <PlayerApp />
}

async function bootstrap() {
  const root = createRoot(document.getElementById('root')!)

  // Link de convite: página própria do evento, aberta a quem não tem conta.
  if (eventMatch) {
    root.render(
      <StrictMode>
        <EventApp eventId={eventMatch[1]} />
        <Analytics />
      </StrictMode>,
    )
    return
  }

  if (isResultsRoute) {
    const page = resultsDetailMatch ? <ResultsApp drawEventId={resultsDetailMatch[1]} /> : <ResultsLandingApp />
    root.render(
      <StrictMode>
        {page}
        <Analytics />
      </StrictMode>,
    )
    return
  }

  root.render(
    <StrictMode>
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--ink-soft)]">
        Carregando...
      </div>
    </StrictMode>,
  )

  const initialUser = await getMe().catch(() => null)

  root.render(
    <StrictMode>
      <AuthProvider initialUser={initialUser}>
        <OrganizerArea />
      </AuthProvider>
      <Analytics />
    </StrictMode>,
  )
}

bootstrap()
