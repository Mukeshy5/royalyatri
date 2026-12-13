# Royal Yatri

The active frontend is a Vite + React site. Its navigation leads to destinations, India tour packages, international tours, our story and travel enquiries.

## Run locally

Start the API from `Backend`:

```sh
npm run dev
```

In another terminal, start the frontend from `Frontend`:

```sh
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000`. The API reads the tour catalogue and saves contact enquiries in MongoDB.

Production builds use `https://royalyatri.onrender.com/api` by default; local development keeps using the Vite `/api` proxy. Set `VITE_API_BASE_URL` in the frontend environment to override the production API URL. The backend must allow the exact frontend origin in `CORS_ORIGIN`.

Run `npm run build` in the frontend directory to create a production build.

Pages use clean URLs such as `/destinations-in-india`. The header and footer language controls update the current page and save the preference in localStorage. Pages awaiting translation display their English content and keep the saved preference for the next translated page.

## Search and deployment

Production builds prerender one English HTML document per public route, including its metadata and structured data. The canonical origin is `https://www.royalyatri.com`. Vite generates a clean-URL sitemap, a branded 404 and 301 mappings for former language paths and translated slugs. For example, `/en/` redirects to `/` and `/fr/a-propos` redirects to `/about`. Verify the redirects on the Vercel preview before release. [Google site moves with URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

Build and validate the Vercel artifact from `Frontend`. Link the CLI to the existing project and pull its production environment before preparing a release.

```powershell
npm ci
npx vercel link
npx vercel env pull .env.production.local --environment=production
npm run build:vercel
npm run test:seo
npx vercel deploy --prebuilt
```

Check the preview, then release with `npx vercel deploy --prebuilt --prod`. The build generates `.vercel/output` with static route mappings, redirects, a real HTTP 404 and cache headers. Use this prebuilt step in the release pipeline so each publication carries its current routes. In Vercel **Settings → Domains**, keep `www.royalyatri.com` as the production host and redirect the apex to it. Confirm HTTPS and public crawler access on the production domain. [Vercel Build Output API](https://vercel.com/docs/build-output-api) · [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)

On hosts that use `_redirects` and `_headers`, publish the complete `dist` output with the supplied rules. Configure equivalent host routing, HTTPS, compression, 404 responses and asset caching on other platforms. Allow `https://www.royalyatri.com` in the separate API's `CORS_ORIGIN` and set `VITE_API_BASE_URL` if the API hostname differs from the default.

`GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` add optional verification meta tags. `VITE_GA4_MEASUREMENT_ID` enables footer opt-in analytics, including the `generate_lead` event for successful trip and hotel enquiries.

See the [SEO delivery report](../SEO_REPORT.md) for query targeting, verification results and production search setup.

See the [international implementation report](../INTERNATIONAL.md) for locale coverage, deployment, and testing.

## Tourism SEO publication

The **Tourism SEO** tab in `/admin` manages destinations, temples, Jyotirlingas, state and seasonal pages, editorial guides, and enquiry-led packages. The backend seeds the initial pages in MongoDB by stable key. A restart preserves editorial edits, drafts, and URL history.

Build the public website from the current MongoDB edition before deploying content changes. From the project root in PowerShell, run:

```powershell
npm --prefix Backend run tourism:export -- ../Frontend/tourism-publication.local
$env:TOURISM_PUBLICATION = 'tourism-publication.local'
npm --prefix Frontend run build:vercel
npm --prefix Frontend run test:seo
```

The export uses the configured backend database. The prebuilt output includes prerendered HTML, indexable URLs in `sitemap.xml`, permanent redirects from older paths, and locally served WebP images. A draft is omitted from the public build. Published pages marked **noindex** still have a public URL. The existing India directory stays published at `/places-to-visit-in-india` because it is a primary navigation destination. Its content and index setting are editable.

Local builds without `TOURISM_PUBLICATION` use the initial editorial content. In production, set the export as a build input so the deployment uses the CMS edition. The Char Dham pages link directly to official registration and shrine notices for travel dates and access updates.

The package directory links destinations by region and travel style. In **Tourism SEO**, use **Tour package collection** for a page that compares itineraries. Add existing catalogue IDs to show live indicative INR rates. Collections without a catalogue listing take enquiries for custom quotes. The editorial keyword list lives in [tourKeywordTargets.json](../Backend/tourism/tourKeywordTargets.json). It covers 36 destination pages and 15 tour categories with 10 search-intent targets each; it makes no search-volume or ranking claims. Equivalent category URLs redirect to the relevant canonical landing page.
See the [hotel booking guide](../HOTEL_BOOKING.md) for the hotel routes, catalogue publication, availability data and SEO setup.
