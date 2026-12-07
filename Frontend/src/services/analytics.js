const measurementId = import.meta.env?.VITE_GA4_MEASUREMENT_ID
const preferenceKey = 'royalyatri.analytics'
let preference
let initialized = false
let lastPage = ''

export const analyticsConfigured = /^G-[A-Z0-9]+$/.test(measurementId ?? '')

export function analyticsAllowed() {
  if (preference !== undefined) return preference
  try {
    return window.localStorage.getItem(preferenceKey) === 'allowed'
  } catch {
    return false
  }
}

export function setAnalyticsAllowed(allowed) {
  preference = allowed
  try {
    window.localStorage.setItem(preferenceKey, allowed ? 'allowed' : 'declined')
  } catch {
    // Keep the preference for this visit if storage is blocked.
  }
  window['ga-disable-' + measurementId] = !allowed
  if (allowed) trackPageView(window.location.pathname)
  else lastPage = ''
}

export function trackPageView(path) {
  if (!analyticsConfigured || !analyticsAllowed() || path === lastPage || path.startsWith('/admin')) return
  const pageLocation = new URL(path, window.location.origin).href
  if (!initialized) {
    initialized = true
    window.dataLayer ||= []
    window.gtag ||= function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      send_page_view: false, page_location: pageLocation, allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
    document.head.append(script)
  }
  let referrer = ''
  if (lastPage) referrer = new URL(lastPage, window.location.origin).href
  else if (document.referrer) {
    const source = new URL(document.referrer)
    referrer = source.origin + source.pathname
  }
  window.gtag('event', 'page_view', {
    send_to: measurementId, page_location: pageLocation, page_referrer: referrer, page_title: document.title,
  })
  lastPage = path
}
