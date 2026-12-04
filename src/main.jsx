import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './style.css'

const ReasonsPage = React.lazy(() => import('./reasons/ReasonsPage.jsx'))
const isReasonsPage = /^\/25-motivos\/?$/.test(window.location.pathname)
const RecordingPage = import.meta.env.DEV && /^\/25-motivos\/gravar\/?$/.test(window.location.pathname)
  ? React.lazy(() => import('./reasons/recorder/RecordingPage.jsx'))
  : null
const Page = RecordingPage || (isReasonsPage ? ReasonsPage : App)

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <React.Suspense fallback={null}><Page /></React.Suspense>
  </React.StrictMode>,
)

