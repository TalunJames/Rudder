import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import ErrorBoundary from './components/shared/ErrorBoundary'
import { JurisdictionsProvider } from './data/JurisdictionsContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary onReset={() => window.location.reload()}>
      <JurisdictionsProvider>
        <App />
      </JurisdictionsProvider>
    </ErrorBoundary>
  </StrictMode>,
)
