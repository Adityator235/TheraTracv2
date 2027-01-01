import { useState } from 'react'
import { useAnonymousToken } from './hooks/useAnonymousToken'
import Settings from './pages/Settings'

function App() {
  // FR-007: the token is initialized on mount but never rendered, logged, or sent anywhere.
  useAnonymousToken()
  const [showSettings, setShowSettings] = useState(false)

  if (showSettings) {
    return <Settings onBack={() => setShowSettings(false)} />
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background-primary text-text-primary">
      <h1 className="text-4xl font-bold">TheraTrac</h1>
      <button
        type="button"
        onClick={() => setShowSettings(true)}
        className="min-h-12 rounded bg-background-elevated px-8 py-3 text-lg font-semibold text-text-primary"
      >
        Health settings
      </button>
    </main>
  )
}

export default App