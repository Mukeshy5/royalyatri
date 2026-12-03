import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import AdminPanel from './components/AdminPanel.jsx'
import SiteRoutes from './SiteRoutes.jsx'
import { fetchPackages } from './services/api.js'
import { applyPageHead } from './seo/head.js'
import { normalizePath, packagesPath, redirects } from './seo/travelPages.js'

const apiUrl = import.meta.env.VITE_API_BASE_URL || '/api'

export default function App() {
  const location = useLocation()
  const pathname = normalizePath(location.pathname)
  const redirect = redirects[pathname]
  const needsTours = pathname === '/' || pathname === packagesPath || pathname === '/destinations-in-india'
  const [catalog, setCatalog] = useState(null)
  const tourResults = {
    tours: catalog?.tours ?? [],
    error: catalog?.error ?? '',
    loading: catalog === null,
  }

  useEffect(() => {
    if (!redirect && pathname !== '/admin') applyPageHead(pathname)
  }, [pathname, redirect])

  useEffect(() => {
    if (!needsTours) return
    const controller = new AbortController()
    fetchPackages(apiUrl, { signal: controller.signal })
      .then((tours) => {
        if (!controller.signal.aborted) setCatalog({ tours })
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setCatalog({ error: error.message || 'Tour listings are temporarily unavailable.' })
        }
      })
    return () => controller.abort()
  }, [needsTours])

  if (redirect) {
    return <Navigate replace to={{ pathname: redirect, search: location.search, hash: location.hash }} />
  }

  if (pathname === '/admin') return <AdminPanel apiUrl={apiUrl} />

  return <SiteRoutes pathname={pathname} locationSearch={location.search} tourResults={tourResults} apiUrl={apiUrl} />
}
