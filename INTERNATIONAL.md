# Royal Yatri international implementation

## What the build includes

- The homepage offers a dismissible first-visit chooser for English, French, German, Spanish or Hindi. The header and footer controls change the current page in place. The browser saves the selection in localStorage for other pages and future visits.
- The home, about, contact and enquiry, FAQ, payment instructions, tour catalogue, travel-guide index, and seasonal travel article offer all five languages on the same URLs. The non-English home and catalogue use shorter versions of the existing layouts. The four catalogue records supplied with the repository have translated descriptions, durations, and labels. Other tours appear in a non-English catalogue once their complete translation is saved. A page awaiting translation displays its English copy and retains the visitor's language preference.
- The build prerenders English at each clean URL and makes published translations available to the browser. Former language prefixes and translated slugs return 301 to their clean destinations. The sitemap lists the indexable canonical URLs, and missing pages return 404.
- The original destination guides now have route suggestions for the priority destinations. Delhi, Sarnath, and Kushinagar have dedicated guides. The travel-guide index connects six existing guides and two new articles about travel seasons and planning the Buddhist circuit.
- The package enquiry form displays INR, USD, GBP, or EUR estimates using dated Frankfurter reference rates. The API keeps the last available rates for up to seven days, then uses INR if live data is unavailable. The selected display currency and an API-signed price snapshot can be stored with a package enquiry. Prices stay indicative while the team prepares a confirmed quote. [Frankfurter API documentation](https://frankfurter.dev/)
- The existing admin dashboard has an International workspace for language settings, currencies, rate status, tour translations, page copy, and search metadata. Currency settings and catalogue translations use the API immediately. Page copy, language settings, and SEO metadata go live with the next frontend publication.

## Configuration and publishing

1. Keep the existing MongoDB and admin JWT configuration. Set the backend's outbound HTTPS access to `api.frankfurter.dev`. Frankfurter requires no API key. `FX_FRANKFURTER_PROVIDERS` optionally narrows the reference-rate sources. The base stays INR because existing package prices are INR.
2. For location-based currency selection, set `FX_COUNTRY_HEADER` to a header overwritten by your trusted proxy, such as `CF-IPCountry`. Without it, the browser uses the region in its locale. An explicit user preference overrides either result.
3. Set `DEEPL_API_KEY` in the backend secret store if admins should be able to generate translation drafts. DeepL receives the selected page’s public source copy. The key stays on the server. Review the saved translations before publishing them. [DeepL API documentation](https://www.deepl.com/en/developers)
4. Generate the source catalogue from the repository, then load it into MongoDB. The import seeds the already translated pages if MongoDB has no corresponding entries. It preserves previous edits.

   ```powershell
   Set-Location Frontend
   $env:INTL_EXPORT_SOURCE = 'translation-source.local'
   npm run build
   Remove-Item Env:INTL_EXPORT_SOURCE
   Set-Location ../Backend
   node scripts/localizations.js import ../Frontend/translation-source.local
   ```

5. Save edits under **Admin → International**. Export the current publication and build it. The build validates published translations and flags conflicting legacy slugs. The English entry controls canonical and indexing settings for the shared URL. The generated data files are local build inputs.

   ```powershell
   # From Backend
   node scripts/localizations.js export ../Frontend/publication.local
   Set-Location ../Frontend
   $env:INTL_PUBLICATION = 'publication.local'
   npm run build
   npm run test:seo
   ```

6. Deploy the complete `Frontend/dist` build alongside the updated backend. Preserve `/api` proxying or set `VITE_API_BASE_URL`. Verify that the host serves the generated per-route HTML, honours `_redirects`, and sends HTTP 404 for missing pages. See [Frontend README](Frontend/README.md) and [Backend README](Backend/README.md).

## Database and dependencies

No npm dependencies were added. Frontend localization uses React context and the browser’s `Intl` formatters. The backend uses the existing Mongoose and JWT dependencies.

| Data | Change |
| --- | --- |
| Tour packages | Existing `price` remains the INR base amount. Packages can have a language-keyed translation map. |
| Enquiries | Optional price snapshot stores catalogue ID, INR amount, displayed amount, display currency, exchange rate, and rate date. Enquiries also record preferred currency and language. |
| International settings | Stores enabled languages and currencies, the default language, and the rate refresh interval. |
| Exchange rates | Caches validated provider rates and timestamps in MongoDB. |
| Localized pages and source catalogue | Stores English source strings, reviewed translations, legacy slug mappings, canonical and indexing settings, and editorial metadata. |

Existing packages and enquiries remain readable without a migration. Page localization records are loaded with the import command above.

## Search intent and Google setup

Commercial searches lead to the relevant tour, package, or enquiry page. The Golden Triangle and Taj Mahal pages serve route and day-trip planning. Rajasthan, Kerala, and Kashmir serve destination comparisons and package enquiries. The Buddhist circuit guide serves pilgrimage planning across Bodh Gaya, Sarnath, and Kushinagar. Travel-season and first-trip planning queries lead to guide content. This mapping uses observed result types instead of estimated keyword volumes. [India tourism training material](https://bharatskills.gov.in/pdf/E_Books/CTS/137/English/TT/Travel%20_%20Tour%20Assistant%20TT.pdf#page=188) · [IRCTC destination guide](https://www.irctctourism.com/irtourism/top-tourist-places-india/) · [Ministry of Tourism Buddhist sites](https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=160178&id=160178&lang=1&reg=5)

Search crawlers receive the English documents at the shared URLs. Language selection serves visitors in the browser. Separate search listings for translated editions depend on separately crawlable URLs, so the shared URLs carry a single canonical without per-language hreflang. [Google guidance for locale-adaptive pages](https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages)

1. Verify the `royalyatri.com` domain property in Google Search Console and submit `https://www.royalyatri.com/sitemap.xml`. The build accepts an optional `GOOGLE_SITE_VERIFICATION` meta token for the HTTPS URL-prefix property.
2. Inspect the home page, a priority destination, and a guide article. Check the live HTML, indexed canonical, crawl status, and redirects from former URLs such as `/en/` and `/fr/a-propos`.
3. Validate structured data and review mobile PageSpeed Insights or Search Console’s field data after the public release. The production build was checked locally. Public indexing and field Core Web Vitals require a deployed release. [Google developer SEO guide](https://developers.google.com/search/docs/fundamentals/get-started-developers)

## Verification and remaining work

- The backend suite passed 32 tests, including the local MongoDB hotel integration. Earlier isolated checks also confirmed admin login, catalogue translation persistence, INR quoting, currency mismatch rejection and an enquiry price snapshot.
- The frontend production build verified 381 indexable URLs and 2,129 redirect mappings. Local HTTP checks confirmed 200 for clean pages, 301 with query parameters for legacy URLs and 404 for unknown paths.
- Live Frankfurter fetches were unavailable during the local API smoke test. The automated tests cover conversion, coalesced refreshes, stale data, and INR fallback. Live foreign-currency display on the production host remains to be verified.
- The remaining destination, itinerary, service, and blog pages need approved translations. Drafts can be created in the admin workspace and published using the workflow above.
- This repository records enquiries and admin invoices. It has no live hotel inventory, customer checkout, or payment gateway to price or exercise. Those require a production inventory and payment integration.

## Changed files

| Area | Files |
| --- | --- |
| API setup | `Backend/.env.example`, `Backend/app.js`, `Backend/config/database.js`, `Backend/routes/adminRoutes.js`, `Backend/routes/internationalRoutes.js` |
| Controllers | `Backend/controllers/enquiryController.js`, `Backend/controllers/packageController.js`, `Backend/controllers/internationalAdminController.js` |
| Database | `Backend/models/Enquiry.js`, `Backend/models/TourPackage.js`, `Backend/models/ExchangeRates.js`, `Backend/models/InternationalSettings.js`, `Backend/models/LocalizedPage.js`, `Backend/models/TranslationSource.js` |
| Backend services and tools | `Backend/services/exchangeRateService.js`, `Backend/services/internationalSettings.js`, `Backend/services/priceSnapshot.js`, `Backend/scripts/localizations.js`, `Backend/test/internationalPricing.test.js` |
| Frontend entry points and build | `Frontend/.env.example`, `Frontend/README.md`, `Frontend/package.json`, `Frontend/vite.config.js`, `Frontend/scripts/check-international.js`, `Frontend/src/App.jsx`, `Frontend/src/SiteRoutes.jsx`, `Frontend/src/services/api.js` |
| Frontend components | `Frontend/src/components/AdminPanel.jsx`, `Frontend/src/components/HomeSupport.jsx`, `Frontend/src/components/InternationalAdmin.jsx`, `Frontend/src/components/TravelSite.jsx` |
| Menus | `Frontend/src/components/layout/DestinationMenu.jsx`, `Frontend/src/components/layout/IndiaMenu.jsx`, `Frontend/src/components/layout/NavigationMenu.jsx`, `Frontend/src/components/layout/TourPackageMenu.jsx` |
| Search and guide components | `Frontend/src/components/seo-pages/Breadcrumbs.jsx`, `Frontend/src/components/seo-pages/DestinationDirectory.jsx`, `Frontend/src/components/seo-pages/LandingIntro.jsx`, `Frontend/src/components/seo-pages/LandingPages.jsx`, `Frontend/src/components/seo-pages/PageMasthead.jsx`, `Frontend/src/components/seo-pages/TourPackageLanding.jsx`, `Frontend/src/components/seo-pages/TravelGuide.jsx`, `Frontend/src/components/seo-pages/TravelPhoto.jsx` |
| Search and guide data | `Frontend/src/seo/destinationItineraries.js`, `Frontend/src/seo/head.js`, `Frontend/src/seo/metadata.js`, `Frontend/src/seo/prerender.jsx`, `Frontend/src/seo/structuredData.js`, `Frontend/src/seo/travelBlog.js`, `Frontend/src/seo/travelPages.js` |
| Localization | `Frontend/src/i18n/LocalHome.jsx`, `Frontend/src/i18n/Localized.jsx`, `Frontend/src/i18n/VisitorPreferences.jsx`, `Frontend/src/i18n/catalogueTranslations.js`, `Frontend/src/i18n/commonCopy.js`, `Frontend/src/i18n/pageCopy.js`, `Frontend/src/i18n/publication.js`, `Frontend/src/i18n/translations.js` |
| Styling and report | `Frontend/src/css/international.css`, `Frontend/src/css/layout.css`, `Frontend/src/index.css`, `INTERNATIONAL.md` |
