import {
  familyToursPath, luxuryToursPath, packagesPath, privateToursPath, priorityTourPackagePages, tourPackagePages,
} from './tourPackagePages.js'
import { featuredTourPackages } from './featuredTourPackages.js'
import { seoLandingPages } from './seoLandingPages.js'
import { destinationDirectoryPage, destinationPages, destinationRegionPath, destinationRegions } from './destinationDirectory.js'
import { additionalDestinations, suggestedItineraries } from './destinationItineraries.js'
import { travelBlogPages } from './travelBlog.js'
import { sitePolicies } from './sitePolicies.js'
import { hotelEditorialPages, hotelLinksForTravelPage, hotelPropertyPages } from './hotelPages.js'
import { compileTourismPages } from './tourismPages.js'
import tourismManifest from './tourismManifest.js'

export { packagesPath, privateToursPath, priorityTourPackagePages }
export const internationalPath = '/international-tours'
export const buddhistToursPath = '/buddhist-tours-in-india'
export const onlinePaymentPath = '/online-payment'

const baseRedirects = {
  ...Object.fromEntries(destinationRegions.map((region) => [
    destinationDirectoryPage.path + '/' + region.slug, destinationRegionPath(region),
  ])),
  '/destinations-in-india/uttar-pradesh/agra': '/destinations/agra',
  '/destinations-in-india/uttar-pradesh/agra/taj-mahal': '/destinations/agra/taj-mahal',
  '/destinations-in-india/uttar-pradesh/agra/agra-fort': '/destinations/agra/agra-fort',
  '/destinations-in-india/rajasthan/jaipur': '/destinations/jaipur',
  '/destinations-in-india/rajasthan/jaipur/amber-fort': '/destinations/jaipur/amber-fort',
  '/destinations-in-india/rajasthan/jaipur/city-palace': '/destinations/jaipur/city-palace',
  '/destinations-in-india/goa/north-goa': '/destinations/goa/north-goa',
  '/destinations-in-india/goa/south-goa': '/destinations/goa/south-goa',
  '/destinations-in-india/kerala/munnar': '/destinations/kerala/munnar',
  '/destinations-in-india/kerala/alleppey': '/destinations/kerala/alleppey',
  '/destinations': '/destinations-in-india',
  '/industries': '/india',
  '/enquire': '/contact',
  '/states/rajasthan': '/destinations-in-india/rajasthan',
  '/destinations/varanasi': '/destinations-in-india/uttar-pradesh/varanasi',
  '/tours': packagesPath,
  '/packages': packagesPath,
  '/packages/category/family': familyToursPath,
  '/packages/category/luxury': luxuryToursPath,
  '/honeymoon-packages-india': '/packages/category/honeymoon',
  '/budget-tour-packages-india': '/packages/category/budget',
  '/travel-guide': '/travel-guides',
  '/tours/luxury-india-tours': '/india-luxury-tours',
  '/tours/family-holidays': familyToursPath,
  '/tours/private-india-tours': privateToursPath,
  '/destinations/rajasthan': '/destinations-in-india/rajasthan',
  '/destinations/uttarakhand': '/destinations-in-india/uttarakhand',
  '/destinations/rajasthan/jaipur': '/destinations/jaipur',
  '/destinations/uttar-pradesh/varanasi': '/destinations-in-india/uttar-pradesh/varanasi',
  '/destinations/uttar-pradesh/vrindavan': '/destinations-in-india/uttar-pradesh/mathura-vrindavan',
  '/destinations/uttarakhand/kedarnath': '/destinations/kedarnath',
  '/domestic-tour-packages': packagesPath,
  '/international-tour-packages': internationalPath,
  '/family-tour-packages': familyToursPath,
  '/buddhist-tour-packages': buddhistToursPath,
  '/luxury-tour-packages': '/india-luxury-tours',
  '/private-india-tours': privateToursPath,
  '/india-wildlife-tours': '/india-wildlife-safari',
}

export const redirects = { ...baseRedirects }

const honeymoonCategory = {
  path: '/packages/category/honeymoon',
  title: 'Honeymoon packages',
  description: 'Plan a trip for two, from slow coastal days to evenings in Rajasthan’s palace cities.',
  planning: {
    title: 'Choose how you want to spend time together',
    intro: 'A beach stay gives you long afternoons in one place. A route through the palace cities suits couples who want to mix guided outings with evenings of their own.',
    items: ['Choose one or two bases and decide where you want an extra night.', 'Ask about the exact room type, meals and transfers before settling on a stay.'],
  },
  links: [packagesPath],
}

const budgetCategory = {
  path: '/packages/category/budget',
  title: 'Budget tour packages',
  description: 'Make your budget go further with nearby stops, simple stays and convenient rail connections.',
  planning: {
    title: 'Keep the route simple',
    intro: 'Start by comparing the total cost of a route. A convenient station or a hotel close to the sights can save on transfers as well as travel time.',
    items: ['Share a budget range and the experiences you want to prioritise.', 'Ask for an itemised quote and check which admissions and meals are included.'],
  },
  links: [packagesPath],
}

export const categories = [
  tourPackagePages.find(({ path }) => path === familyToursPath),
  honeymoonCategory,
  tourPackagePages.find(({ path }) => path === luxuryToursPath),
  budgetCategory,
]

const packageSeoPages = [
  {
    path: '/india-travel-packages',
    title: 'India travel packages',
    description: 'Compare India travel packages by destination, travel style and pace. Plan a tailored journey through India with local experiences, comfortable stays and time to explore.',
    links: [packagesPath, privateToursPath, '/india'],
  },
  {
    path: '/golden-triangle-tour-india',
    title: 'Golden Triangle tour in India',
    description: 'Plan a Golden Triangle tour in India through Delhi, Agra and Jaipur, with time for the Taj Mahal, historic neighbourhoods and Rajasthan’s forts.',
    links: ['/golden-triangle-tour', '/destinations/agra', '/destinations/jaipur', packagesPath],
  },
]

export const internationalDestinations = [
  {
    path: '/international-tours/thailand', title: 'Thailand',
    description: 'Begin in Bangkok’s markets and temples, then choose between northern Chiang Mai and the southern coast.',
    planning: {
      title: 'Build a route from Bangkok',
      intro: 'Set aside a day for the riverside temples and another to explore Bangkok’s markets and neighbourhoods. If you have time for a second base, choose it around the part of Thailand you most want to experience.',
      items: ['Leave time for transfers between the airport, city and any onward island stay.', 'Tell us whether temples, food, nature or beach time should take priority.'],
    },
  },
  {
    path: '/international-tours/nepal', title: 'Nepal',
    description: 'Pair Kathmandu Valley’s heritage sites with time by the lake in Pokhara.',
    planning: {
      title: 'Plan time in the Kathmandu Valley',
      intro: 'Choose a temple square or neighbourhood for each outing in Kathmandu, then consider a separate day for Bhaktapur or Patan. Add Pokhara if you have time for the transfer and a few unhurried days by the lake.',
      items: ['Allow for traffic when visiting different parts of the valley.', 'Share your walking preferences if you want to add hill viewpoints or a guided trek.'],
    },
  },
  {
    path: '/international-tours/bhutan', title: 'Bhutan',
    description: 'Explore Paro, Thimphu and Punakha, with time for monasteries and Himalayan valleys.',
    planning: {
      title: 'Choose a pace for the valleys',
      intro: 'Use Paro for monastery visits and walks, then make time for Thimphu and Punakha. A flexible schedule leaves space for stops along the mountain roads.',
      items: ['Give the Tiger’s Nest outing a day of its own if you plan to walk up.', 'Share your preferred pace and which valley stays are most important to you.'],
    },
  },
  {
    path: '/international-tours/dubai', title: 'Dubai',
    description: 'Spend time in the souks around Dubai Creek, then explore downtown architecture or the desert beyond the city.',
    planning: {
      title: 'Spend time on both sides of the creek',
      intro: 'Pair an abra crossing with a walk through the souks and older neighbourhoods. Give downtown or a desert excursion its own block of time so the day has room for transfers.',
      items: ['Choose a hotel base near the places you expect to visit most.', 'Mention whether you prefer a short city break or want time for a desert outing.'],
    },
  },
  {
    path: '/international-tours/singapore', title: 'Singapore',
    description: 'Plan days around hawker centres, heritage neighbourhoods and the waterfront at Marina Bay.',
    planning: {
      title: 'Connect waterfront and neighbourhood days',
      intro: 'A Marina Bay evening fits well after a slower day around the city. Give a separate morning to a heritage neighbourhood and plan a meal at a nearby hawker centre.',
      items: ['Group sights by neighbourhood so you can walk between nearby stops.', 'Share whether your group prefers gardens, museums, food stops or family attractions.'],
    },
  },
  {
    path: '/international-tours/europe', title: 'Europe',
    description: 'Start with one region or a few well-connected cities and build in time to explore each stop.',
    planning: {
      title: 'Connect cities with workable travel days',
      intro: 'A rail journey can be part of the trip, especially if you want to see the Alps or travel between nearby cities. Check where trains arrive and how long you’ll have at each overnight base.',
      items: ['Share your starting and finishing cities and how many nights you have.', 'Choose which cities need multiple nights and which make better day trips.'],
    },
  },
]

export const indiaDestinations = [
  { path: '/destinations/jaipur', title: 'Jaipur', description: 'Explore bazaars and palace architecture in the walled city. Allow time for Amber Fort beyond the centre.' },
  { path: '/destinations/agra', title: 'Agra', description: 'Visit the Taj Mahal and Agra Fort, then link your stay with Delhi or Jaipur on the Golden Triangle.' },
  { path: '/destinations/goa', title: 'Goa', description: 'Split your time between the Arabian Sea coast, Panaji?s neighbourhoods and the churches of Old Goa.' },
  { path: '/destinations/varanasi', title: 'Varanasi', description: 'Walk the Ganges ghats and old-city lanes, and consider a visit to nearby Sarnath.' },
]

const rajasthan = {
  path: '/states/rajasthan',
  parentPath: '/india',
  title: 'Rajasthan',
  description: 'Plan a journey through palace cities, hilltop forts and the Thar Desert. Jaipur is a starting point for exploring the state.',
  links: ['/destinations/jaipur', '/india/states'],
}

const [packageOverview, ...packageTopics] = tourPackagePages

const registeredPages = [
  {
    ...packageOverview,
    links: [...packageTopics.map(({ path }) => path), honeymoonCategory.path, budgetCategory.path,
      '/golden-triangle-tour', ...packageSeoPages.map(({ path }) => path), ...featuredTourPackages.map(({ path }) => path)],
  },
  ...packageTopics,
  ...featuredTourPackages.map((tour) => ({ ...tour, parentPath: packagesPath })),
  honeymoonCategory,
  budgetCategory,
  { path: '/golden-triangle-tour', title: 'Golden Triangle tour', description: 'Discover Delhi, Agra and Jaipur in one journey through historic neighbourhoods, the Taj Mahal and the forts of Rajasthan.', links: ['/destinations/agra', '/destinations/jaipur', packagesPath] },
  ...packageSeoPages,
  { path: '/india', title: 'Explore India', description: 'Plan a journey through Rajasthan?s palace cities, Goa?s coast and Varanasi?s riverfront.', links: ['/india/states', ...indiaDestinations.map(({ path }) => path)] },
  { path: '/india/states', title: 'India by state', description: 'Start with Rajasthan?s historic cities, hilltop forts and desert landscapes.', links: [rajasthan.path, '/india'] },
  rajasthan,
  ...indiaDestinations.map((page) => ({ ...page, links: ['/india', packagesPath] })),
  {
    path: internationalPath,
    title: 'International tours',
    seoTitle: 'International Tour Packages from India',
    description: 'Explore international tour ideas from India for Nepal, Thailand, Singapore, Dubai and beyond. Compare gateways, trip lengths, entry requirements and styles.',
    galleryTitle: 'Compare destinations by travel style',
    planning: {
      title: 'Decide what you want from the trip',
      intro: 'A city break can revolve around neighbourhoods and food. If you’d like to connect cities, valleys or islands, compare the travel days before deciding how many bases to include.',
      items: ['Choose a compact city itinerary for a short break. Compare arrival airports, hotel neighbourhoods and the rides to the attractions you want most.',
        'For a longer holiday, pick one main theme and a second base that has convenient transport. Nepal’s Kathmandu Valley and Pokhara fit a different pace from Thailand’s cities and islands.',
        'Before booking, confirm entry and transit requirements for each traveller through the relevant official authorities and check your airline’s baggage, connection and change terms.'],
    },
    links: [...internationalDestinations.map(({ path }) => path), '/nepal-kathmandu-tour-packages'],
  },
  ...internationalDestinations.map((page) => ({ ...page, links: [internationalPath] })),
  {
    path: buddhistToursPath,
    title: 'Buddhist Tours in India',
    seoTitle: 'Buddhist Tour Packages and Pilgrimage in India',
    description: 'Plan Buddhist tour packages through Bodh Gaya, Sarnath, Nalanda and Kushinagar. Compare monastery visits, guides, transfers and time for worship at each stop.',
    galleryTitle: 'Buddhist heritage on the route and beyond',
    planning: {
      title: 'Allow time at the pilgrimage sites',
      intro: 'Give each main stop time for a quiet visit, then plan road or rail days between them. Tell us which monasteries, museums or sacred sites you’d like to spend longer exploring.',
      items: ['Choose Bodh Gaya for the Mahabodhi complex and give Nalanda or Rajgir a separate sightseeing block. A dedicated Bihar itinerary works for travellers who want more archaeological context.',
        'Allow separate road or rail time to reach Varanasi for Sarnath and then Kushinagar. Confirm monastery and museum schedules and choose guides with a language and religious or historical focus that suit your group.',
        'Compare hotel location, early meals, local transport and guide time before agreeing the written package. Share any temple sessions or quiet time you want to protect.'],
    },
    links: ['/destinations/varanasi', '/destinations-in-india/bihar/bodh-gaya', '/destinations/sarnath',
      '/destinations/kushinagar', '/travel-guides/buddhist-circuit-india', '/bihar-tour-packages', packagesPath],
  },
  {
    path: onlinePaymentPath,
    title: 'Online payment',
    description: 'For a confirmed booking, contact Royal Yatri with your booking reference to request payment instructions.',
    planning: {
      title: 'Have your booking details ready',
      intro: 'Include the booking reference when you contact us so the team can identify your itinerary and confirm which payment instructions apply to it.',
      items: ['Keep the latest written itinerary and booking reference with your enquiry.', 'Ask the team to confirm the amount due and where to send your payment reference.'],
    },
    action: { href: '/contact', label: 'Ask about payment' },
    links: [],
  },
]

const seoLandingPaths = new Set(seoLandingPages.map(({ path }) => path))
const hotelEditorialPaths = new Set(hotelEditorialPages.map(({ path }) => path))

const directoryPagesByPath = new Map(destinationPages.map((page) => [page.path, page]))

const secondaryGuideCanonicals = {
  '/golden-triangle-tour': '/golden-triangle-tour-india',
  '/luxury-tours-india': '/india-luxury-tours',
}

function resolvePageLinks(page) {
  const isRajasthan = page.path === '/destinations-in-india/rajasthan'
  const links = [...page.links, ...hotelLinksForTravelPage.get(page.path) ?? []].map((path) => redirects[path] ?? path)
  return {
    ...page,
    parentPath: isRajasthan ? '/india' : redirects[page.parentPath] ?? page.parentPath,
    breadcrumbLabel: isRajasthan ? 'Rajasthan' : page.breadcrumbLabel,
    canonicalPath: page.tourism ? page.canonicalPath : secondaryGuideCanonicals[page.path] ?? page.canonicalPath,
    routePlan: suggestedItineraries[page.path],
    links: [...new Set(links)].filter((path) => path !== page.path),
  }
}

const directoryAliasesByGuide = new Map(
  Object.entries(redirects).filter(([path, target]) => directoryPagesByPath.has(path) && seoLandingPaths.has(target))
    .map(([path, target]) => [target, path]),
)

const baseTravelPages = [
  ...registeredPages.filter(({ path }) => !seoLandingPaths.has(path) && !hotelEditorialPaths.has(path)),
  ...seoLandingPages.map((page) => ({
    ...page,
    links: [...page.links, ...(directoryPagesByPath.get(directoryAliasesByGuide.get(page.path))?.links ?? [])],
  })),
  destinationDirectoryPage,
  ...destinationPages.filter(({ path }) => !redirects[path]),
  ...additionalDestinations,
  ...travelBlogPages,
  ...sitePolicies,
  ...hotelEditorialPages,
]

export const travelPages = []
export const pagePaths = []
let pagesByPath = new Map()
let tourismPages = []
let hiddenTourismRoutes = new Set()
let hotelListings = []
export let routeVersion = 0

export let hotelDirectory = []

function refreshPages() {
  for (const path of Object.keys(redirects)) delete redirects[path]
  Object.assign(redirects, baseRedirects)
  for (const page of tourismPages) {
    for (const alias of page.aliases ?? []) redirects[alias] = page.path
  }
  for (const alias of Object.keys(redirects)) {
    const seen = new Set([alias])
    let path = redirects[alias]
    while (Object.hasOwn(redirects, path)) {
      if (seen.has(path)) throw new Error('Circular page redirect: ' + alias)
      seen.add(path)
      path = redirects[path]
    }
    if (hiddenTourismRoutes.has(path)) {
      hiddenTourismRoutes.add(alias)
      delete redirects[alias]
    } else redirects[alias] = path
  }
  const tourismPaths = new Set(tourismPages.map(({ path }) => path))
  const base = baseTravelPages.filter(({ path }) => !tourismPaths.has(path) && !hiddenTourismRoutes.has(path) && !redirects[path])
  const guides = tourismPages.filter(({ kind }) => kind === 'article').map(({ path }) => path)
  const offersByGuide = new Map()
  for (const offer of tourismPages.filter(({ kind, tourGroup }) => kind === 'tour-collection' && tourGroup !== 'style')) {
    for (const link of offer.links) {
      const path = redirects[link] ?? link
      if (!path.startsWith('/destinations') && !path.startsWith('/places-to-visit-in-')) continue
      if (!offersByGuide.has(path)) offersByGuide.set(path, [])
      offersByGuide.get(path).push(offer.path)
    }
  }
  const combined = [...base.map((page) => page.path === '/travel-guides'
    ? { ...page, links: [...page.links, ...guides] }
    : page.path === packagesPath ? { ...page, links: [...page.links, ...tourismPages.filter(({ kind }) => kind === 'package').map(({ path }) => path)] }
      : page), ...tourismPages, ...hotelListings]
  travelPages.splice(0, travelPages.length, ...combined.map((page) => {
    const result = resolvePageLinks({ ...page, links: [...page.links, ...offersByGuide.get(page.path) ?? []] })
    return {
      ...result,
      links: result.links.filter((path) => !hiddenTourismRoutes.has(path)),
      ...(page.tourism && {
        parentPath: hiddenTourismRoutes.has(result.parentPath) ? undefined : result.parentPath,
        packages: [...new Set(page.packages.map((path) => redirects[path] ?? path))]
          .filter((path) => !hiddenTourismRoutes.has(path) && path !== page.path),
      }),
    }
  }))
  pagePaths.splice(0, pagePaths.length, '/', '/about', '/contact', '/faq', ...travelPages.map(({ path }) => path))
  pagesByPath = new Map(travelPages.map((page) => [page.path, page]))
  routeVersion += 1
}

export function configureTourismPages(snapshot) {
  tourismPages = compileTourismPages(snapshot)
  hiddenTourismRoutes = new Set(snapshot?.hiddenPaths ?? [])
  refreshPages()
}

export function isHiddenTourismRoute(path) {
  return hiddenTourismRoutes.has(path)
}

export function configureHotelDirectory(hotels) {
  const listings = hotelPropertyPages(hotels)
  const paths = listings.map(({ path }) => path)
  if (new Set(paths).size !== paths.length || paths.some((path) => !/^\/hotels\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path))) {
    throw new Error('Hotel property URLs must be unique and use lowercase slugs.')
  }
  hotelDirectory = hotels
  hotelListings = listings
  refreshPages()
}

configureTourismPages(tourismManifest)
configureHotelDirectory(globalThis.__ROYAL_YATRI_HOTELS__ ?? [])

export function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

export function findTravelPage(pathname) {
  const path = redirects[pathname] ?? pathname
  return pagesByPath.get(path)
}

const cataloguePackages = {
  '/destinations/agra': ['golden-triangle', 'Golden Triangle'],
  '/destinations/delhi': ['golden-triangle', 'Golden Triangle'],
  '/destinations/jaipur': ['golden-triangle', 'Golden Triangle'],
  '/destinations/kerala': ['kerala-slow-days', 'Kerala'],
  '/destinations-in-india/rajasthan': ['rajasthan-royal-trail', 'Rajasthan Tour'],
  '/india/uttar-pradesh/agra': ['golden-triangle', 'Golden Triangle'],
  '/tour-packages/golden-triangle': ['golden-triangle', 'Golden Triangle'],
  '/tour-packages/rajasthan-tour': ['rajasthan-royal-trail', 'Rajasthan Tour'],
  '/golden-triangle-tour-india': ['golden-triangle', 'Golden Triangle'],
}

export function getLandingAction(page) {
  if (page.tourism && ['package', 'tour-collection'].includes(page.kind)) return {
    href: '/contact?' + new URLSearchParams({ destination: page.title, request: page.title }),
    label: page.requestLabel ?? 'Request a quote',
  }
  const field = page.requestLabel ? 'request' : 'destination'
  const action = page.action ?? {
    href: '/contact?' + field + '=' + encodeURIComponent(page.title),
    label: page.requestLabel ?? 'Plan this trip',
  }
  const [catalogueId, tour] = cataloguePackages[page.path] ?? []
  if (!catalogueId) return action
  const separator = action.href.includes('?') ? '&' : '?'
  return { ...action, href: action.href + separator + new URLSearchParams({ package: catalogueId, tour }) }
}
