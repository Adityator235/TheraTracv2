import { useAnonymousToken } from './hooks/useAnonymousToken'

function App() {
  // FR-007: the token is initialized on mount but never rendered, logged, or sent anywhere.
  useAnonymousToken()

  return (
    <main className="flex items-center justify-center min-h-screen bg-background-primary text-text-primary">
      <h1 className="text-4xl font-bold">TheraTrac</h1>
    </main>
  )
}

export default App