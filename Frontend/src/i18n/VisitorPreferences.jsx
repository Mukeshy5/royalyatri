import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getBrandLogoUrl } from '../assetLibrary.js'
import { fetchMarket } from '../services/api.js'
import { Local, useLocalization } from './Localized.jsx'
import { getDefaultLanguage, getLanguages, getLocalePages, localizedPath } from './publication.js'

const base = 'INR'
const europeanRegions = new Set('AD AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT MC ME NL NO PL PT RO SM SK SI ES SE CH VA XK'.split(' '))
const PriceContext = createContext({ currency: base, effectiveCurrency: base, rates: { quotes: { INR: 1 } } })
const languagePreference = 'royalyatri-language'
const currencyPreference = 'royalyatri-currency'

function readPreference(name) {
  try { return window.localStorage.getItem(name) } catch { return null }
}

function savePreference(name, value) {
  try { window.localStorage.setItem(name, value) } catch { /* The current selection still works. */ }
}

function currencyForLocale(locale) {
  try {
    const region = new Intl.Locale(locale).region
    return region === 'US' ? 'USD' : region === 'GB' ? 'GBP' : europeanRegions.has(region) ? 'EUR' : base
  } catch {
    return base
  }
}

export function VisitorPreferences({ apiUrl, requireLanguageChoice = true, children }) {
  const { language, path, t } = useLocalization()
  const [needsInitialLanguage, setNeedsInitialLanguage] = useState(() => typeof window !== 'undefined' && !readPreference(languagePreference))
  const needsLanguage = requireLanguageChoice && needsInitialLanguage
  const [changingLanguage, setChangingLanguage] = useState(false)
  const [selected, setSelected] = useState(() => path === '/' && language === 'en' ? getDefaultLanguage() : language)
  const [currency, setCurrency] = useState(base)
  const [market, setMarket] = useState(null)
  const dialog = useRef(null)
  const languages = getLanguages()
  const open = needsLanguage || changingLanguage

  useEffect(() => {
    if (path !== '/contact') return
    const controller = new AbortController()
    fetchMarket(apiUrl, controller.signal).then((data) => {
      if (controller.signal.aborted) return
      const preferred = readPreference(currencyPreference)
      const detected = data.country ? data.suggestedCurrency : currencyForLocale(navigator.language)
      setMarket(data)
      setCurrency(data.currencies.includes(preferred) ? preferred : data.currencies.includes(detected) ? detected : base)
    }).catch(() => {})
    return () => controller.abort()
  }, [apiUrl, path])

  useLayoutEffect(() => {
    if (!needsLanguage) document.documentElement.removeAttribute('data-language-pending')
    const element = dialog.current
    if (open && element && !element.open) element.showModal()
    if (!open && element?.open) element.close()
  }, [needsLanguage, open])

  function changeLanguage() {
    setSelected(language)
    setChangingLanguage(true)
  }

  function continueInLanguage(event) {
    event.preventDefault()
    savePreference(languagePreference, selected)
    if (selected === language) {
      setNeedsInitialLanguage(false)
      setChangingLanguage(false)
      return
    }
    const pages = getLocalePages(selected)
    const samePage = pages.includes(path)
    const target = samePage ? path : pages.includes('/') ? '/' : pages[0]
    window.location.assign(localizedPath(selected, target) + (samePage ? window.location.search + window.location.hash : ''))
  }

  const rates = market?.rates ?? { quotes: { INR: 1 } }
  const effectiveCurrency = rates.quotes[currency] ? currency : base
  const value = {
    currency, effectiveCurrency, rates, changeLanguage,
    currencies: market?.currencies ?? [base],
    chooseCurrency(code) {
      savePreference(currencyPreference, code)
      setCurrency(code)
    },
  }

  return <PriceContext.Provider value={value}>
    {!needsLanguage && <div className="visitor-site">{children}</div>}
    <dialog className="language-dialog" ref={dialog} aria-labelledby="language-dialog-title"
      onCancel={(event) => {
        if (needsLanguage) event.preventDefault()
        else setChangingLanguage(false)
      }}>
      <form onSubmit={continueInLanguage}>
        <img src={getBrandLogoUrl()} width="144" height="48" alt="Royal Yatri" />
        <Local.h2 id="language-dialog-title">Welcome to Royal Yatri</Local.h2>
        <fieldset>
          <Local.legend>Choose your language</Local.legend>
          {languages.map(({ code, name, flag }) => <label key={code} lang={code}>
            <input type="radio" name="language" value={code} checked={selected === code} onChange={() => setSelected(code)} />
            <span aria-hidden="true">{flag}</span> {name}
          </label>)}
        </fieldset>
        <Local.button className="button button-dark" type="submit">Continue</Local.button>
        {!needsLanguage && <button className="language-dismiss" type="button" aria-label={t('Close language selection')}
          onClick={() => setChangingLanguage(false)}>×</button>}
      </form>
    </dialog>
  </PriceContext.Provider>
}

export function usePricing() {
  return useContext(PriceContext)
}

export function money(value, currency, language) {
  const locale = language === 'en' && currency === 'INR' ? 'en-IN' : language
  return new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'symbol' }).format(value)
}

export function LanguageButton() {
  const { changeLanguage } = usePricing()
  const { language } = useLocalization()
  const current = getLanguages().find(({ code }) => code === language)
  return <Local.button type="button" className="preference-button" onClick={changeLanguage} aria-label="Change language">
    <span aria-hidden="true">{current?.flag}</span> <span lang={language}>{current?.name}</span>
  </Local.button>
}

export function CurrencySelector() {
  const { currency, currencies = [base], chooseCurrency } = usePricing()
  return <Local.select className="preference-button" aria-label="Display currency" value={currency}
    onChange={(event) => chooseCurrency(event.target.value)}>
    {currencies.map((code) => <option value={code} key={code}>{code}</option>)}
  </Local.select>
}

export function PriceNote({ snapshotDate }) {
  const { currency, effectiveCurrency, rates } = usePricing()
  const { language } = useLocalization()
  const rateDate = snapshotDate ?? rates.date
  const date = effectiveCurrency !== base && rateDate
    ? new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(rateDate))
    : null
  return <div className="price-note">
    <Local.p>Prices are indicative. The confirmed booking and payment instructions determine the final amount and payment currency.</Local.p>
    {currency !== effectiveCurrency && <Local.p>Exchange rates are unavailable. Prices are shown in Indian rupees.</Local.p>}
    {date && <p><Local.span>Reference rates dated</Local.span> <time dateTime={rateDate}>{date}</time> · Frankfurter{rates.status === 'cached' && <> · <Local.span>Last available rates</Local.span></>}</p>}
  </div>
}

