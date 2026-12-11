import { useEffect, useState } from 'react'

const root = '/international'
const currencies = ['INR', 'USD', 'GBP', 'EUR']
const fields = [
  ['title', 'Meta title'], ['description', 'Meta description'], ['focusKeyword', 'Focus keyword'],
  ['slug', 'Legacy localized slug'], ['canonicalPath', 'Canonical path'], ['imageAlt', 'Social image alt text'],
]
const tourFields = ['name', 'region', 'duration', 'tag', 'summary']
const put = (body) => ({ method: 'PUT', body: JSON.stringify(body) })
const decodeMessage = (key) => new TextDecoder().decode(Uint8Array.from(
  atob(key.replaceAll('-', '+').replaceAll('_', '/')), (character) => character.charCodeAt(0),
))

export default function InternationalAdmin({ apiRequest }) {
  const [settings, setSettings] = useState(null)
  const [rates, setRates] = useState(null)
  const [providers, setProviders] = useState('')
  const [canDraft, setCanDraft] = useState(false)
  const [pages, setPages] = useState([])
  const [tours, setTours] = useState([])
  const [language, setLanguage] = useState('fr')
  const [path, setPath] = useState('')
  const [catalogueId, setCatalogueId] = useState('')
  const [source, setSource] = useState(null)
  const [page, setPage] = useState(null)
  const [tour, setTour] = useState({})
  const [newLanguage, setNewLanguage] = useState({ code: '', name: '', flag: '' })
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([apiRequest(root), apiRequest(root + '/pages'), apiRequest(root + '/tours')])
      .then(([settingsResponse, pageResponse, tourResponse]) => {
        if (!active) return
        setSettings(settingsResponse.data)
        setRates(settingsResponse.rates)
        setProviders(settingsResponse.providers)
        setCanDraft(settingsResponse.translationProviderConfigured)
        setPages(pageResponse.data)
        setTours(tourResponse.data)
        setLanguage(settingsResponse.data.languages.find(({ code }) => code !== 'en')?.code ?? 'en')
      })
      .catch((error) => { if (active) setStatus(error.message) })
    return () => { active = false }
  }, [apiRequest])

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    apiRequest(root + '/page?' + new URLSearchParams({ language, path }), { signal: controller.signal })
      .then(({ source: original, data }) => {
        if (controller.signal.aborted) return
        setSource(original)
        const messages = Object.fromEntries(Object.entries(data?.messages ?? {}).map(([key, value]) => [decodeMessage(key), value]))
        setPage({ index: true, published: false, ...data, messages })
      })
      .catch((error) => { if (!controller.signal.aborted) setStatus(error.message) })
    return () => controller.abort()
  }, [apiRequest, language, path])

  async function perform(action, success) {
    setBusy(true)
    setStatus('')
    try {
      await action()
      setStatus(success)
    } catch (error) {
      setStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  if (!settings) return <p className="admin-empty" role="status">{status || 'Loading international settings…'}</p>
  const selectedTour = tours.find(({ catalogueId: id }) => id === catalogueId)
  const tourDraft = { ...selectedTour?.translations?.[language], ...tour }
  const changeSetting = (field, value) => setSettings({ ...settings, [field]: value })
  function selectPage(newPath) {
    setSource(null)
    setPage(null)
    setPath(newPath)
  }
  function selectLanguage(code) {
    if (code === language) return
    setSource(null)
    setPage(null)
    setTour({})
    setLanguage(code)
  }
  function updateLanguage(code, changes) {
    changeSetting('languages', settings.languages.map((entry) => entry.code === code ? { ...entry, ...changes } : entry))
  }

  return <div className="admin-international">
    {status && <p className="admin-alert" role="status">{status}</p>}
    <form className="admin-table-card" onSubmit={(event) => {
      event.preventDefault()
      perform(async () => setSettings((await apiRequest(root, put(settings))).data), 'International settings saved.')
    }}>
      <h2>Languages and currencies</h2>
      {settings.languages.map(({ code, name, flag, enabled }) => <div className="admin-international-row" key={code}>
        <span>{code}</span>
        <label>Native name<input required value={name} maxLength={60} onChange={(event) => updateLanguage(code, { name: event.target.value })} /></label>
        <label>Flag<input maxLength={12} value={flag} onChange={(event) => updateLanguage(code, { flag: event.target.value })} /></label>
        <label className="admin-inline-check"><input type="checkbox" checked={enabled}
          disabled={code === 'en' || code === settings.defaultLanguage}
          onChange={(event) => updateLanguage(code, { enabled: event.target.checked })} />Enabled</label>
        {code !== 'en' && code !== settings.defaultLanguage && <button type="button" className="admin-text-button"
          onClick={() => {
            changeSetting('languages', settings.languages.filter((entry) => entry.code !== code))
            if (language === code) selectLanguage('en')
          }}>Remove from site</button>}
      </div>)}
      <div className="admin-international-row">
        {Object.keys(newLanguage).map((field) => <label key={field}>{field === 'code' ? 'Language code' : field === 'name' ? 'New language name' : 'New flag'}
          <input value={newLanguage[field]} onChange={(event) => setNewLanguage({ ...newLanguage, [field]: event.target.value })} /></label>)}
        <button type="button" className="admin-text-button" disabled={!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(newLanguage.code) ||
          !newLanguage.name.trim() || settings.languages.some(({ code }) => code === newLanguage.code)}
          onClick={() => {
            changeSetting('languages', [...settings.languages, { ...newLanguage, enabled: true }])
            setNewLanguage({ code: '', name: '', flag: '' })
          }}>Add language</button>
      </div>
      <label>Default language<select value={settings.defaultLanguage} onChange={(event) => changeSetting('defaultLanguage', event.target.value)}>
        {settings.languages.filter(({ enabled }) => enabled).map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
      </select></label>
      <div className="admin-international-row">
        {currencies.map((code) => <label className="admin-inline-check" key={code}>
          <input type="checkbox" checked={settings.currencies.includes(code)} disabled={code === 'INR'}
            onChange={(event) => changeSetting('currencies', event.target.checked
              ? [...settings.currencies, code] : settings.currencies.filter((item) => item !== code))} />{code}
        </label>)}
      </div>
      <label>Rate refresh interval in hours<input type="number" min={1} max={48} required value={settings.exchangeRefreshHours}
        onChange={(event) => changeSetting('exchangeRefreshHours', event.target.valueAsNumber)} /></label>
      <p>Frankfurter{providers ? ' · ' + providers : ''} · INR base · {rates?.status ?? 'unavailable'}
        {rates?.date && ' · Reference date ' + rates.date}
        {rates?.fetchedAt && ' · Fetched ' + new Date(rates.fetchedAt).toLocaleString()}</p>
      <div className="admin-international-row">
        <button className="admin-button admin-button-primary" disabled={busy}>Save settings</button>
        <button type="button" className="admin-button admin-button-light" disabled={busy}
          onClick={() => perform(async () => setRates((await apiRequest(root + '/rates/refresh', { method: 'POST' })).data),
            'Rate status refreshed.')}>Refresh rate status</button>
      </div>
    </form>

    <section className="admin-table-card">
      <h2>Translations and SEO</h2>
      <label>Language<select value={language} onChange={(event) => selectLanguage(event.target.value)}>
        {settings.languages.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
      </select></label>
      <label>Page<select value={path} onChange={(event) => selectPage(event.target.value)}>
        <option value="">Choose a page</option>
        {pages.map(({ _id, title }) => <option key={_id} value={_id}>{title} ({_id})</option>)}
      </select></label>
      {!pages.length && <p>Import the frontend translation source to list supported pages.</p>}
      {source && page && <form onSubmit={(event) => {
        event.preventDefault()
        perform(() => apiRequest(root + '/page', put({ ...page, language, path, messages: Object.entries(page.messages) })),
          'Page saved. Export and deploy a frontend build to publish changes.')
      }}>
        {fields.filter(([field]) => language === 'en' || field !== 'canonicalPath').map(([field, label]) => <label key={field}>{label}
          <input value={page[field] ?? ''} disabled={field === 'slug' && path === '/'}
            placeholder={source[field] || ''} onChange={(event) => setPage({ ...page, [field]: event.target.value })} />
        </label>)}
        {language === 'en' && <label className="admin-inline-check"><input type="checkbox" checked={page.index}
          onChange={(event) => setPage({ ...page, index: event.target.checked })} />Allow indexing</label>}
        <label className="admin-inline-check"><input type="checkbox" checked={page.published}
          onChange={(event) => setPage({ ...page, published: event.target.checked })} />Include in next publication</label>
        {language !== 'en' && <details><summary>Page copy and image descriptions</summary>
          {source.messages.map((message) => <label key={message}>{message}
            <textarea rows="2" value={Object.hasOwn(page.messages, message) ? page.messages[message] : ''}
              onChange={(event) => setPage({ ...page, messages: { ...page.messages, [message]: event.target.value } })} />
          </label>)}
        </details>}
        <div className="admin-international-row">
          <button className="admin-button admin-button-primary" disabled={busy}>Save page</button>
          {canDraft && language !== 'en' && <button type="button" className="admin-button admin-button-light" disabled={busy}
            onClick={() => perform(async () => {
              const { data } = await apiRequest(root + '/page/draft', { method: 'POST', body: JSON.stringify({ language, path }) })
              setPage((previous) => ({ ...previous, ...data, published: false, messages: Object.fromEntries(data.messages) }))
            }, 'Draft loaded for review.')}>Generate translation draft</button>}
        </div>
      </form>}
    </section>

    {language !== 'en' && <form className="admin-table-card" onSubmit={(event) => {
      event.preventDefault()
      perform(async () => {
        const { data } = await apiRequest(root + '/tours/' + encodeURIComponent(catalogueId), put({ language,
          ...Object.fromEntries(tourFields.map((field) => [field, tourDraft[field] ?? ''])) }))
        setTours((previous) => previous.map((item) => item.catalogueId === catalogueId
          ? { ...item, translations: { ...item.translations, [language]: data } } : item))
      }, 'Package translation saved.')
    }}>
      <h2>Tour catalogue translation</h2>
      <label>Package<select value={catalogueId} onChange={(event) => { setTour({}); setCatalogueId(event.target.value) }}>
        <option value="">Choose a package</option>
        {tours.map((item) => <option key={item.catalogueId} value={item.catalogueId}>{item.name}</option>)}
      </select></label>
      {selectedTour && <>
        {tourFields.map((field) => <label key={field}>{field}
          <textarea required={field !== 'tag'} value={tourDraft[field] ?? ''} placeholder={selectedTour[field]}
            onChange={(event) => setTour({ ...tour, [field]: event.target.value })} />
        </label>)}
        <button className="admin-button admin-button-primary" disabled={busy}>Save package translation</button>
      </>}
    </form>}
  </div>
}
