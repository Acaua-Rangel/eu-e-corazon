import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './style.css'

const ReasonsPage = React.lazy(() => import('./reasons/ReasonsPage.jsx'))
const isReasonsPage = /^\/25-motivos\/?$/.test(window.location.pathname)

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isReasonsPage
      ? <React.Suspense fallback={null}><ReasonsPage /></React.Suspense>
      : <App />}
  </React.StrictMode>,
)

