# Royal Yatri hotel booking and SEO

Royal Yatri now has an English hotel directory with 15 destination guides, six booking and planning pages, and 20 real properties from official hotel websites. The directory supports two ways to continue. Travellers can book through the linked property's own website or send a hotel enquiry to the Royal Yatri team. The existing admin Enquiries workspace displays the property, dates and number of rooms.

## Public routes

| English route | Search intent and content |
| --- | --- |
| `/en/hotel-booking-india` | Hotel booking enquiry form, destination guides and follow-up from the Royal Yatri team |
| `/en/hotels-in-india` | Where to stay in India by route, destination and neighbourhood |
| `/en/luxury-hotels-in-india` | Luxury resorts and palace stays, with room and inclusions guidance |
| `/en/budget-hotels-in-india` | Affordable rooms and total-stay cost for domestic and overseas travellers |
| `/en/heritage-hotels-in-rajasthan` | Palace and haveli stays in Jaipur, Jodhpur and Udaipur |
| `/en/travel-guides/hotel-booking-india` | India hotel planning for overseas travellers, including arrival dates, INR totals, documents and cancellations |
| `/en/hotels-in-{destination}` | Delhi, Agra, Jaipur, Varanasi, Lucknow, Mumbai, Goa, Kerala, Udaipur, Jodhpur, Rishikesh, Amritsar, Ayodhya, Srinagar and Manali |
| `/en/hotels/{slug}` | A published property's profile, locality, amenities, direct website and quote enquiry |

The destination pages cover decisions such as staying near a Taj Mahal gate in Agra, choosing between a ghat and a road-accessible hotel in Varanasi, and comparing Kerala's backwater and inland resorts. Airport, railway, family, boutique and star-classification terms are used where the subject fits. Hotel pages link to destination guides, private and Buddhist tours, tour packages, travel planning and the existing payment instructions for confirmed bookings. Destination guides and several booking entry points link back.

## Keyword research

Techmagnate's India FY25 report, based on Google Keyword Planner, reports 673.51 lakh searches in its Hotel Booking bucket, 479.56 lakh in Popular Destination, and 9.76 lakh in Luxury Hotel. These are historical topic totals. The reviewed results for Delhi hotel searches include large booking sites with city, station, airport and landmark pages. The site therefore uses the national pages for broad demand and gives more specific searches their own editorial sections, such as Taj East Gate access, Aerocity transfer timing, or boat access to a Kerala resort. Exact current volume and organic difficulty by phrase and origin market were unavailable. Google Ads competition counts advertisers. [FY25 volume report](https://www.techmagnate.com/wp-content/uploads/2025/06/Hotels-Industry-Trends-India-FY_25new.pdf#page=8) · [Booking.com Delhi listings](https://www.booking.com/city/in/delhi.html) · [MakeMyTrip Delhi listings](https://www.makemytrip.com/hotels/delhi-hotels.html) · [Google Keyword Planner metrics](https://support.google.com/google-ads/answer/3022575)

English serves India and English-language searches from the US, UK, Canada, Australia, Germany, France, UAE and Singapore. Publish reviewed translations through the existing International workflow. The build includes hreflang only between published, indexable, self-canonical translations. See [INTERNATIONAL.md](INTERNATIONAL.md). [Google's localized versions guidance](https://developers.google.com/search/docs/specialty/international/localized-versions)

## Catalogue and availability

The backend uses the Atlas URI in the ignored `Backend/.env` file (`MONGODB_URI`) and the `royalyatri` database by default. Allow the server's IP in Atlas Network Access and use a database user scoped to this application. Never commit the URI or put credentials in `.env.example`. The API seeds missing properties from `Backend/hotelDirectory.json` on startup. It preserves existing MongoDB records. Each source link leads to an official property website. The data includes published hotel categories and amenities. When a team supplies a sourced guest rating or official classification, the listing can display it. Keep the sources and validity dates current. [India Ministry of Tourism classification guidance](https://nidhi.tourism.gov.in/home/page/guidelines)

To maintain the catalogue, use the backend's normal MongoDB configuration and run `node scripts/hotels.js import <file>` from `Backend`. Each JSON record includes the hotel slug, market, location, description, official HTTPS website, categories, amenities and a `published` flag. Use an existing destination market from `Frontend/src/seo/hotelPages.js` or add a complete destination guide before publishing a new market. Preserve the slug when updating a property. Mark it `published: false` to withdraw it, then build and deploy the new snapshot.

The optional `inventory` array belongs to the backend import. Each room plan takes `name`, `guestsPerRoom`, `validUntil` as an ISO timestamp, and `nights` entries with `date` (local hotel date), `rooms` (available count) and `priceInr` (whole INR per room including compulsory taxes and fees). Import only operator-approved counts and rates. An omitted inventory field preserves the existing plans. An empty array clears them. The API compares available nights in the same room plan, returns the cheapest matching plan per property, and displays the stay total and average nightly price. Browse results can be cached for a minute. Dated results use `no-store`.

The seed includes no room rates, inventory or guest reviews. Royal Yatri enquiries are requests for a quote. Instant confirmation and checkout at Royal Yatri require a contracted inventory and reservation provider plus a payment integration.

The hotel booking, destination and category directory pages collect a name, email address, contact number and hotel address, then send the request to `POST /api/enquiries`. Hotel addresses are searchable and visible in the Admin Enquiries workspace. The on-page hotel search filters and hotel listings section have been removed; property detail routes remain available through the sitemap. `GET /api/hotels` remains available for integrations and returns 12 results per page; use both dates for stays up to 30 nights and supply guests and rooms to match room capacity. Structured hotel-stay enquiries from property detail routes use the same endpoint, with MongoDB preventing repeat submissions for the same email, stay and occupancy.

## Build and submit

1. Export the published catalogue from MongoDB and build the frontend. The build can also use the repository's initial directory if `HOTEL_PUBLICATION` is unset.

   ```powershell
   Set-Location Backend
   node scripts/hotels.js export ../Frontend/hotels.local
   Set-Location ../Frontend
   $env:HOTEL_PUBLICATION = 'hotels.local'
   npm run build
   npm run test:seo
   ```

2. Publish the complete `Frontend/dist` directory and deploy the API. The route registry supplies pages, redirects, canonical tags, social metadata and `sitemap.xml` at each build. Newly published properties enter the sitemap after export and rebuild. Configure the host to serve the per-route HTML, preserve 301s, return HTTP 404 for missing URLs, and connect `/api` or set `VITE_API_BASE_URL`. Set the backend's `CORS_ORIGIN` to the browser-facing frontend origin for enquiry submissions.

3. Verify `royalyatri.com` in Google Search Console using DNS, or verify the HTTPS URL-prefix property with `GOOGLE_SITE_VERIFICATION`. Submit `https://www.royalyatri.com/sitemap.xml` in **Sitemaps**. Use **URL Inspection** on the booking hub, one destination and one property to verify the live canonical and crawl status. Query-string filters use the page's clean canonical. [Google sitemap instructions](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Search Console setup](https://developers.google.com/search/docs/monitor-debug/search-console-start/)

4. To enable GA4, set `VITE_GA4_MEASUREMENT_ID` in the frontend build to the site's web stream ID. The footer's **Optional analytics** checkbox enables page views. Disable automatic browser-history page views and automatic enhanced events in the web data stream when using the site's manual page views. The manual events send the path and title with query strings and fragments excluded. Use GA4 DebugView to verify collection with the production stream. [Google GA4 page view documentation](https://developers.google.com/analytics/devguides/collection/ga4/views)

5. Check a live destination and property in Schema Markup Validator. The property graph uses Hotel, which is a type of LodgingBusiness, and uses the official website and locality displayed on the page. The visible FAQs stay in the editorial content. The site uses no Product or Offer markup for enquiry-based or third-party rates. Check live mobile speed and field Core Web Vitals after release. [Schema.org Hotel](https://schema.org/Hotel) · [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)

## Files

| Area | Added | Updated |
| --- | --- | --- |
| Catalogue, API and enquiry | `Backend/hotelDirectory.json`, `Backend/models/Hotel.js`, `Backend/routes/hotelRoutes.js`, `Backend/scripts/hotels.js`, `Backend/services/hotelSearch.js` | `Backend/app.js`, `Backend/config/database.js`, `Backend/controllers/enquiryController.js`, `Backend/models/Enquiry.js` |
| Hotel and travel UI | `Frontend/src/components/seo-pages/HotelPage.jsx`, `Frontend/src/css/hotels.css`, `Frontend/src/assets/logo.webp` | `Frontend/index.html`, `Frontend/src/SiteRoutes.jsx`, `Frontend/src/assetLibrary.js`, `Frontend/src/components/AdminPanel.jsx`, `Frontend/src/components/TravelSite.jsx`, `Frontend/src/components/seo-pages/DestinationDirectory.jsx`, `Frontend/src/components/seo-pages/LandingIntro.jsx`, `Frontend/src/components/seo-pages/TravelGuide.jsx`, `Frontend/src/i18n/VisitorPreferences.jsx`, `Frontend/src/index.css`, `Frontend/src/travelPhotography.js` |
| SEO, locale and analytics | `Frontend/src/seo/hotelPages.js`, `Frontend/src/services/analytics.js` | `Frontend/.env.example`, `Frontend/public/robots.txt`, `Frontend/src/App.jsx`, `Frontend/src/css/layout.css`, `Frontend/src/i18n/commonCopy.js`, `Frontend/src/i18n/Localized.jsx`, `Frontend/src/i18n/publication.js`, `Frontend/src/seo/metadata.js`, `Frontend/src/seo/structuredData.js`, `Frontend/src/seo/travelPages.js`, `Frontend/src/services/api.js`, `Frontend/vite.config.js` |
| Verification and documentation | `Backend/test/hotelBooking.test.js`, `HOTEL_BOOKING.md` | `Frontend/scripts/check-international.js`, `Frontend/README.md` |
