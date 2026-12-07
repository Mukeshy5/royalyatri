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

The Destinations in India directory uses `/en/destinations-in-india`. The previous URL redirects permanently to the English route.

## Search and deployment

Production builds prerender the registered React routes, including their page metadata and structured data. The canonical origin is https://royalyatri.com. Vite generates sitemap.xml, 404.html and permanent legacy redirects at build time. The public robots.txt points to the production sitemap.

Publish the entire build output, including the per-route index.html files and 404.html. Hosts that understand _redirects and _headers can use the supplied routing and header rules. On other hosts, configure the equivalent permanent redirects, real 404 responses, HTTPS redirects, compression and immutable caching for fingerprinted assets. Preserve the API proxy or set VITE_API_BASE_URL for a separate backend.

Optional GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION values add the HTML verification meta tags. After deployment, verify the property you control and submit the generated sitemap in Google Search Console and Bing Webmaster Tools. GA4 needs your own web data stream, tag and consent configuration.

See the [international implementation report](../INTERNATIONAL.md) for locale coverage, deployment, and testing.
See the [hotel booking guide](../HOTEL_BOOKING.md) for the hotel routes, catalogue publication, availability data and SEO setup.
