import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import SiteRoutes from './SiteRoutes.jsx'
import { fetchPackages } from './services/api.js'
import { applyPageHead } from './seo/head.js'
import { findTravelPage, packagesPath } from './seo/travelPages.js'
import {
  getDefaultLanguage, getSavedLanguage, getTranslation, loadPageCopy, needsPageCopy, resolvePublicPath, saveLanguage,
} from './i18n/publication.js'
import { trackPageView } from './services/analytics.js'

const apiUrl = import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? 'https://royalyatri-wm1w.onrender.com/api' : '/api')
const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'))

export default function App() {
  const location = useLocation()
  const { path: pathname, redirect } = resolvePublicPath(location.pathname)
  const [savedLanguage, setSavedLanguage] = useState(getSavedLanguage)
  const [loadedCopy, setLoadedCopy] = useState(null)
  const preferredLanguage = savedLanguage ?? getDefaultLanguage()
  const language = getTranslation(preferredLanguage, pathname) ? preferredLanguage : 'en'
  const needsTours = pathname === '/' || pathname === packagesPath || pathname === '/destinations-in-india' ||
    Boolean(findTravelPage(pathname)?.catalogueIds?.length)
  const [catalog, setCatalog] = useState(null)
  const results = catalog?.language === language ? catalog : null
  const tourResults = {
    tours: results?.tours ?? [],
    error: results?.error ?? '',
    loading: results === null,
  }

  function chooseLanguage(code) {
    saveLanguage(code)
    setSavedLanguage(code)
  }

  useEffect(() => {
    if (redirect || !needsPageCopy(pathname)) return
    const controller = new AbortController()
    loadPageCopy(pathname, controller.signal).then((loaded) => {
      if (loaded && !controller.signal.aborted) setLoadedCopy(pathname)
    }).catch(() => {})
    return () => controller.abort()
  }, [pathname, redirect])

  useEffect(() => {
    if (redirect) return
    applyPageHead(pathname, language)
    if (pathname !== '/404' && pathname !== '/admin') trackPageView(pathname)
  }, [pathname, language, redirect, loadedCopy])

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

  return <SiteRoutes pathname={pathname} language={language} preferredLanguage={preferredLanguage}
    hasSavedLanguage={Boolean(savedLanguage)} onLanguageChange={chooseLanguage}
    locationSearch={location.search} tourResults={tourResults} apiUrl={apiUrl} />
}
