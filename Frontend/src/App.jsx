import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import SiteRoutes from './SiteRoutes.jsx'
import { fetchPackages } from './services/api.js'
import { applyPageHead } from './seo/head.js'
import { packagesPath } from './seo/travelPages.js'
import { localizedPath, resolvePublicPath } from './i18n/publication.js'
import { trackPageView } from './services/analytics.js'

const apiUrl = import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? 'https://royalyatri.onrender.com/api' : '/api')
const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'))

export default function App() {
  const location = useLocation()
  const { path: pathname, language, redirect } = resolvePublicPath(location.pathname)
  const needsTours = pathname === '/' || pathname === packagesPath || pathname === '/destinations-in-india'
  const [catalog, setCatalog] = useState(null)
  const results = catalog?.language === language ? catalog : null
  const tourResults = {
    tours: results?.tours ?? [],
    error: results?.error ?? '',
    loading: results === null,
  }

  useEffect(() => {
    if (!redirect && pathname !== '/admin') {
      applyPageHead(pathname, language)
      if (pathname !== '/404') trackPageView(localizedPath(language, pathname))
    }
  }, [pathname, language, redirect])

  useEffect(() => {
    if (!needsTours || redirect) return
    const controller = new AbortController()
    fetchPackages(apiUrl, { language, signal: controller.signal })
      .then((tours) => {
        if (!controller.signal.aborted) setCatalog({ language, tours })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCatalog({ language, error: 'Tour listings are temporarily unavailable.' })
        }
      })
    return () => controller.abort()
  }, [language, needsTours, redirect])

  if (redirect) {
    return <Navigate replace to={{ pathname: redirect, search: location.search, hash: location.hash }} />
  }

  if (pathname === '/admin') return <Suspense fallback={<p role="status">Loading admin workspace…</p>}>
    <AdminPanel apiUrl={apiUrl} />
  </Suspense>

  return <SiteRoutes pathname={pathname} language={language} locationSearch={location.search} tourResults={tourResults} apiUrl={apiUrl} />
}
