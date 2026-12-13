# Royal Yatri search and launch report

## Production architecture

The Vite build prerenders page content, metadata and schema from the same React routes visitors use. The build automatically includes each published, self-canonical, indexable destination, tour, hotel and guide in the sitemap. It creates a sitemap index if the sitemap reaches the URL or file-size limit. English covers the full catalogue. French, German, Spanish and Hindi keep reciprocal alternates on their genuinely translated pages. The new articles and policy pages start in English.

The canonical host is `https://www.royalyatri.com`. The live Vercel apex already redirects there. The build puts that host in canonicals, social previews, structured data, hreflang, robots.txt and the sitemap. Public pages are available to search crawlers, and the API is excluded from crawling. The admin entry carries a noindex directive. Its existing API authentication governs access. [Google guidance for localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Google sitemap limits](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## Search intent and content

The search review looked at how India tour operators answer international queries about routes, trip length, private ground arrangements and quotes. Royal Yatri can cover those needs with a shared international planning page and topic-specific guides. The review used observable search result formats. Keyword volume and local discovery will come from verified search properties. [India tour search example](https://www.savitartours.com/india-tours) · [Private India tour search example](https://www.goldentriangletoursinindia.com/india-private-tours)

Paths below sit under `/en`.

| Visitor intent | Page |
| --- | --- |
| Royal Yatri Travel, India tour company and custom holidays | Home, `/about`, `/contact`, `/customized-tour-packages` |
| India tour packages, India holiday packages and booking enquiries | `/india-tour-packages`, `/india-holiday-packages`, `/book-a-tour-in-india` |
| India tours from the USA, UK, Canada, Australia, Europe, Japan, Singapore, UAE and New Zealand | `/india-tours-for-foreigners`, supported by the visa and first-trip guides |
| Private, luxury, family, budget and honeymoon travel | `/private-tours-in-india`, `/india-luxury-tours`, `/family-tour-packages-india`, `/packages/category/budget`, `/packages/category/honeymoon` |
| Delhi, Agra, Jaipur and Golden Triangle tours | `/golden-triangle-tour-india`, the three city guides and `/tour-packages/golden-triangle` |
| Rajasthan, Kerala, Kashmir, Goa, Himachal Pradesh and Uttarakhand | The regional and destination guides linked from `/destinations-in-india` |
| Heritage, pilgrimage and outdoor trips | `/india-heritage-tours`, `/india-spiritual-tours`, `/buddhist-tours-in-india`, `/adventure-tours-india` |
| What to see, when to travel, sample itineraries, visas and safety | `/travel-guides` and its supporting pages |
| Travel agency near me | Confirm eligibility for a Google Business Profile and publish verified business details if eligible. [Business Profile eligibility](https://support.google.com/business/answer/13763036) |

Seven original guides cover seven and ten days in India, tourist visa checks, trip safety, luxury and budget trade-offs, family destinations, and heritage travel. They link to relevant travel enquiries and use official sources where advice can change. An editorial byline links to the Royal Yatri About page. The new policy pages describe how enquiries, written quotes, privacy and booking changes work. [India e-Visa portal](https://indianvisaonline.gov.in/evisa/tvoa.html) · [Incredible India](https://www.incredibleindia.gov.in/en)

Answer-first summaries and crawlable HTML serve standard and AI search. The robots file permits the documented search crawlers, including OAI-SearchBot and PerplexityBot. Check bot restrictions at the production CDN after release. [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) · [Perplexity crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)

## Release checklist

1. Review the three policy pages against actual retention, booking and refund practices. Confirm the published contact and social details. Add testimonials only when the team can substantiate them and has permission to publish. The tour cards show indicative quotes, so they use trip schema without a binding price offer.
2. Build and preview the deployment using the [Vercel instructions](Frontend/README.md#search-and-deployment). In the existing project, confirm the apex redirects to `www`, the production domain is public over HTTPS and the Render API allows the browser's `https://www.royalyatri.com` origin. For preview enquiries backed by the API, use a test environment and configure its allowed origin.
3. Verify the `royalyatri.com` domain in Search Console and the `https://www.royalyatri.com/` site in Bing Webmaster Tools. Use `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` if choosing HTML-based verification. Submit `https://www.royalyatri.com/sitemap.xml`. Inspect a home page, translated page, destination, hotel and article. Confirm that legacy URLs redirect to the intended canonical, query parameters survive relevant redirects and unknown paths return 404. [Search Console setup](https://developers.google.com/search/docs/monitor-debug/search-console-start/) · [Bing Webmaster Tools](https://www.bing.com/webmasters/)
4. Set `VITE_GA4_MEASUREMENT_ID` to the web stream ID. The footer opt-in controls the tag. Disable enhanced form interactions and automatic page changes in the stream to avoid duplicate events and form URLs with query data. In DebugView, confirm that a successful enquiry emits `generate_lead` with `trip_enquiry` or `hotel_enquiry` as the source. Mark it as a key event. [GA4 event reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#generate_lead)
5. Validate the deployed Article or BlogPosting and BreadcrumbList with the Rich Results Test. Use the Schema Markup Validator for the broader graph, including TouristTrip, TouristDestination, TravelAgency and FAQPage. Then monitor mobile field data for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. [Google Rich Results Test](https://search.google.com/test/rich-results) · [Schema Markup Validator](https://validator.schema.org/) · [Google Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)

## Verification

- The production and Vercel artifact builds passed. Automated checks verified metadata, canonical and localized URLs, JSON-LD, heading counts, social images and internal links on 413 sitemap URLs, including 41 hotel pages. A 50,001-URL fixture verified sitemap splitting.
- The local HTTP preview returned 200 for published content and the admin entry, 301 with the query string for an explicit HTML alias, and 404 for an unpublished translation and the 404 document. The generated Vercel artifact mapped all 413 indexable pages and their explicit HTML aliases. The release still needs a preview deployment check.
- Headless Chrome checked 390, 768 and 1440 px layouts, the first-visit language chooser, French navigation, the admin entry and a missing translation. Intercepted test enquiries confirmed that failures emit zero lead events and successful trip and hotel requests emit their respective event after opt-in.
- All 32 backend tests passed with the local MongoDB hotel integration enabled. Frontend lint completed with four existing Fast Refresh warnings.
- The local schema audit checks emitted JSON-LD and FAQ text against the visible page. The Google and Schema.org code submissions timed out during browser testing. External validation remains a release check.

The Udaipur social image has 39 KB and 91 KB WebP variants, the shared logo fell from 186 KB to 72 KB, and the variable fonts load from the site. The homepage collage now uses responsive WebP files: 40 KB for a 390 px mobile viewport, 136 KB for an 834 px tablet viewport, and 297 KB for a 1440 px desktop viewport, replacing the 2.6 MB PNG request. The production preview confirmed that each viewport selected the matching image size. The Lighthouse results below are the pre-change baseline; rerun Lighthouse to measure the updated LCP and performance score. INP requires interaction measurements and field verification.

| Page | SEO | Performance | LCP | CLS | Total blocking time |
| --- | --- | --- | --- | --- | --- |
| Home | 100 | 81 | 3.8 s | 0 | 340 ms |
| Seven-day itinerary | 100 | 95 | 2.5 s | 0 | 180 ms |

## HTML template and link previews

`Frontend/index.html` contains the supplied homepage metadata, structured data, JavaScript-disabled message and React entry point. The homepage meta tags and JSON-LD sit together inside the SEO markers. Vite replaces that block with one route-specific head in development and production. The same code updates the metadata during React navigation.

The English home page uses the supplied title, descriptions and Udaipur WebP share image. Open Graph includes the secure URL, media type and dimensions. Alternate locales come from published translations. The admin entry retains its noindex directive. The WebP favicon comes from the existing square Royal Yatri icon. [Open Graph metadata specification](https://ogp.me/) · [Google favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search)

The Vercel build and SEO audit passed for 413 URLs. The checks verify a single JSON-LD block per indexable page, the WebP favicon in the build and the homepage share image settings. Recheck the deployed homepage in Facebook Sharing Debugger and Google Search Console after release. [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) · [Google URL Inspection](https://support.google.com/webmasters/answer/9012289)

## Modified files

| Area | Files under `Frontend/` unless noted |
| --- | --- |
| Deployment and audit | `.env.example`, `.gitignore`, `index.html`, `package.json`, `public/robots.txt`, `vite.config.js`, `scripts/build-vercel.js`, `scripts/check-international.js` |
| Canonicals and metadata | `src/seo/canonical.js`, `src/seo/head.js`, `src/seo/metadata.js`, `src/seo/planningFaqs.js`, `src/seo/sitemap.js`, `src/seo/structuredData.js` |
| Editorial and route data | `src/seo/seoLandingPages.js`, `src/seo/sitePolicies.js`, `src/seo/travelBlog.js`, `src/seo/travelPages.js` |
| Pages and visitor controls | `src/App.jsx`, `src/SiteRoutes.jsx`, `src/components/HomeHeroPhoto.jsx`, `src/components/HomeSupport.jsx`, `src/components/TravelSite.jsx`, `src/components/seo-pages/HotelPage.jsx`, `src/components/seo-pages/LandingIntro.jsx`, `src/components/seo-pages/TravelGuide.jsx`, `src/contactDetails.js`, `src/i18n/VisitorPreferences.jsx`, `src/i18n/commonCopy.js`, `src/i18n/publication.js`, `src/i18n/translations.js`, `src/services/analytics.js`, `src/travelPhotography.js` |
| Images and fonts | `public/favicon.webp`, `src/assets/logo.webp`, `src/css/fonts.css`, `src/index.css`, the two new `public/images/home/udaipur-lake-pichola-*.webp` sizes, `public/images/seo/udaipur-lake-pichola-social.jpg`, and the six WOFF2 subsets and two OFL licenses under `src/fonts/` |
| Documentation | `Frontend/README.md`, `INTERNATIONAL.md`, `HOTEL_BOOKING.md`, `SEO_REPORT.md` |
