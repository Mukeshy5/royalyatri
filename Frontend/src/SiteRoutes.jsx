import React from 'react'
import { Route, Routes } from 'react-router-dom'
import LandingIntro from './components/seo-pages/LandingIntro.jsx'
import HotelPage from './components/seo-pages/HotelPage.jsx'
import {
  AboutPage, ContactPage, FAQPage, HomePage, NotFoundPage, SiteLayout, ToursPage,
} from './components/TravelSite.jsx'
import { packagesPath, travelPages } from './seo/travelPages.js'
import { isHotelPage } from './seo/hotelPages.js'
import { LocalizationProvider } from './i18n/Localized.jsx'
import { VisitorPreferences } from './i18n/VisitorPreferences.jsx'

export default function SiteRoutes({ pathname, language = 'en', captureLanguage, locationSearch = '',
  tourResults, apiUrl = '/api', onMessage, preferredLanguage = language, hasSavedLanguage, onLanguageChange }) {
  const search = new URLSearchParams(locationSearch)
  return (
    <LocalizationProvider path={pathname} language={language} captureLanguage={captureLanguage} onMessage={onMessage}>
      <VisitorPreferences apiUrl={apiUrl} preferredLanguage={preferredLanguage}
        hasSavedLanguage={hasSavedLanguage} onLanguageChange={onLanguageChange}>
        <SiteLayout pathname={pathname} apiUrl={apiUrl}>
          <Routes location={pathname}>
        <Route path="/" element={<HomePage {...tourResults} apiUrl={apiUrl} />} />
        <Route path={packagesPath} caseSensitive element={<ToursPage {...tourResults} search={search} />} />
        <Route path="/about" caseSensitive element={<AboutPage />} />
        <Route path="/contact" caseSensitive element={<ContactPage key={locationSearch} search={search} apiUrl={apiUrl} />} />
        <Route path="/faq" caseSensitive element={<FAQPage />} />
        {travelPages.filter(({ path }) => path !== packagesPath).map((page) => (
          <Route key={page.path} path={page.path} caseSensitive element={
            isHotelPage(page)
              ? <HotelPage key={pathname + locationSearch} page={page} search={search} apiUrl={apiUrl} />
              : <LandingIntro page={page} {...(page.path === '/destinations-in-india' || page.catalogueIds?.length ? tourResults : {})} />
          } />
        ))}
        <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </SiteLayout>
      </VisitorPreferences>
    </LocalizationProvider>
  )
}
