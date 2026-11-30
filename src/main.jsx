import './polyfills.js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { preloadFor } from './pages/lazy-pages'
import { normalise } from './router/routes'
import './fonts.js'
import './index.css'

// A tab opened before a deploy still asks for the old build's page chunks,
// which GitHub Pages no longer serves. Reload once onto the new build. The
// guard is keyed to the build that failed (this module's hashed URL), so a
// chunk missing from the current build cannot reload in a loop, while the
// next deploy can still recover the same tab.
const RELOADED_KEY = 'nafsah.reloaded'
window.addEventListener('vite:preloadError', (event) => {
  const build = import.meta.url
  try {
    if (sessionStorage.getItem(RELOADED_KEY) === build) return
    sessionStorage.setItem(RELOADED_KEY, build)
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

// The page arrives with its words already in the HTML (scripts/prerender.mjs).
// Fetch the code the page shows first, so the app replaces it with the same
// page in one step rather than through a loading placeholder.
const start = () =>
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
preloadFor(normalise(window.location.pathname)).then(start, start)

// The installable app: the service worker (written by scripts/prerender.mjs)
// keeps pages and files for offline use. The built site only, never the
// development server or the admin.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.location.pathname.startsWith('/admin')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
