import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { enablePatches } from 'immer'
import './index.css'
import App from './App.tsx'

enablePatches()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
