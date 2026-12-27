import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anek-devanagari/wght.css'
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
import './index.css'
import './style.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
