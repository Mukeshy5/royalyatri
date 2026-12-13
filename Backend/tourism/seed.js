const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const india = '/places-to-visit-in-india'
const pilgrimage = '/pilgrimage-places-in-india'
const temples = '/famous-temples-in-india'
const jyotirlingas = '/jyotirlinga-in-india'
const charDham = '/char-dham-yatra'
const packagePath = '/tour-packages/char-dham-yatra'
const guides = '/travel-guides'
const tourism = ['Incredible India · Ministry of Tourism', 'https://www.incredibleindia.gov.in/content/incredible-india.html']
const heritage = ['UNESCO World Heritage List · India', 'https://whc.unesco.org/en/statesparties/in']
const climate = ['India Meteorological Department · Forecasts and warnings', 'https://mausam.imd.gov.in/']
const registration = ['Tourist Care Uttarakhand · Official Char Dham registration', 'https://registrationandtouristcare.uk.gov.in/']
const uttarakhand = ['Uttarakhand Tourism · Regional pilgrimage guidance', 'https://uttarakhandtourism.gov.in/sprituality']
const templeCommittee = ['Badarinath Kedarnath Temple Committee · Shrine notices', 'https://badrinath-kedarnath.gov.in/']
const official = {
  uttarakhand: [registration, templeCommittee, uttarakhand],
  vaishno: [['Shri Mata Vaishno Devi Shrine Board · Registration and services', 'https://online.maavaishnodevi.org/']],
  tirumala: [['Tirumala Tirupati Devasthanams · Darshan and travel guidance', 'https://www.tirumala.org/']],
  shirdi: [['Shree Saibaba Sansthan Trust · Official website', 'https://sai.org.in/en']],
  sgpc: [['Amritsar district · Sri Harmandir Sahib', 'https://amritsar.nic.in/tourist-place/sri-harmandir-sahib/']],
  kamakhya: [['Assam Tourism · Kamakhya Temple', 'https://assamtourism.gov.in/Kamakhya-Temple.php']],
  mahakal: [['Shri Mahakaleshwar Temple Management Committee', 'https://www.shrimahakaleshwar.mp.gov.in/temple']],
  nathdwara: [['Shrinathji Temple · Darshan schedule', 'https://www.nathdwaratemple.org/']],
  rameswaram: [['Tamil Nadu HR&CE · Arulmigu Ramanathaswamy Temple', 'https://rameswaramramanathar.hrce.tn.gov.in/']],
  somnath: [['Shree Somnath Trust · Darshan and visitor information', 'https://somnath.org/']],
  srisailam: [['Srisaila Devasthanam · Official services', 'https://www.srisailadevasthanam.org/']],
  omkareshwar: [['Madhya Pradesh Tourism · Omkareshwar', 'https://www.mptourism.com/destination-omkareshwar.php']],
  kashi: [['Shri Kashi Vishwanath Temple Trust', 'https://www.shrikashivishwanath.org/']],
  deoghar: [['Deoghar district · Baba Baidyanath Dham', 'https://deoghar.nic.in/tourist-place/baidyanath-temple/']],
  gujarat: [['Gujarat Tourism · Pilgrimage experiences', 'https://gujarattourism.com/experiences.html?cid=3']],
  jyotirlingas: [['Ministry of Tourism · Official heritage and pilgrimage directory', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2023/sep/doc2023927256801.pdf#page=1']],
  rafting: [uttarakhand, climate],
  goa: [['Goa Tourism Development Corporation · Travel safety', 'https://goa-tourism.com/media-room/travel-safety/']],
  kerala: [['Kerala Tourism · Visitor safety', 'https://www.keralatourism.org/safety']],
  ratnagiri: [['Ratnagiri district · Ganpatipule and coastal attractions', 'https://ratnagiri.nic.in/Tourism/']],
  nagarjuna: [['Archaeological Survey of India · Nagarjunakonda Museum', 'https://museumsofindia.gov.in/repository/museum/nkm_hyd'],
    ['Telangana Tourism · Buddhavanam', 'https://buddhavanam.telangana.gov.in/']],
}

const coreStatePhotos = new Set('andhra-pradesh bihar goa gujarat himachal-pradesh jharkhand karnataka kerala madhya-pradesh maharashtra nagaland rajasthan sikkim tamil-nadu uttar-pradesh uttarakhand west-bengal'.split(' '))
const specificPhotos = {
  'andaman-and-nicobar-islands': '/tour-packages/andaman',
  'jammu-and-kashmir': '/destinations/kashmir',
  ladakh: '/places-to-visit-in-ladakh',
  kedarnath: '/destinations-in-india/uttarakhand/kedarnath',
  gangotri: '/destinations-in-india/uttarakhand',
  rishikesh: '/destinations-in-india/uttarakhand/rishikesh',
  mahabalipuram: '/destinations-in-india/tamil-nadu',
  'kashi-vishwanath': '/destinations-in-india/uttar-pradesh/varanasi',
}

const legacyDestinations = {
  dwarka: 'gujarat', somnath: 'gujarat', kutch: 'gujarat', nashik: 'maharashtra', ujjain: 'madhya-pradesh',
  rishikesh: 'uttarakhand', kedarnath: 'uttarakhand', badrinath: 'uttarakhand', madurai: 'tamil-nadu',
}
const statePackages = {
  'andaman-and-nicobar-islands': ['/tour-packages/andaman'],
  'jammu-and-kashmir': ['/tour-packages/kashmir'],
  'himachal-pradesh': ['/tour-packages/manali-volvo-package'],
  uttarakhand: [packagePath, '/tour-packages/uttarakhand'],
  'uttar-pradesh': ['/tour-packages/varanasi-tour', '/tour-packages/golden-triangle'],
  rajasthan: ['/tour-packages/rajasthan-tour', '/tour-packages/jaipur'],
  bihar: ['/buddhist-tours-in-india'],
}

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const statePath = (state) => '/places-to-visit-in-' + state
const statePhoto = (state) => specificPhotos[state] ?? (coreStatePhotos.has(state) ? '/destinations-in-india/' + state : india)
const paths = (value) => value?.split(' ').filter(Boolean) ?? []
const rows = (name) => readFileSync(join(__dirname, name + '.txt'), 'utf8').trim().split(/\r?\n/).map((line) => line.split('|'))
const makePage = (page) => ({
  key: page.path.slice(1),
  published: true,
  index: true,
  links: [],
  packages: ['/customized-tour-packages'],
  sources: [tourism],
  ...page,
})
const charDhamStops = ['yamunotri', 'gangotri', 'kedarnath', 'badrinath'].map((name) => '/destinations/' + name)
const charDhamSources = [...official.uttarakhand, climate]
const destinations = rows('destinations').map(([name, state, focus, intro, attractions, activities, season, travel, nearby, stay, question, answer, related]) => {
  const id = slug(name)
  const sourceKey = { 'vaishno-devi': 'vaishno', ujjain: 'mahakal', shirdi: 'shirdi', nathdwara: 'nathdwara',
    somnath: 'somnath', omkareshwar: 'omkareshwar', dwarka: 'gujarat', kutch: 'gujarat', ganpatipule: 'ratnagiri',
    'nagarjuna-sagar': 'nagarjuna' }[id]
  const seasonalShrine = charDhamStops.includes('/destinations/' + id)
  return makePage({
    path: '/destinations/' + id, kind: 'destination', title: name, seoTitle: name + ' Travel Guide: ' + focus,
    description: 'Plan a trip to ' + name + ' for ' + focus[0].toLowerCase() + focus.slice(1) + '. Find the best season, routes, stays, sights and nearby trips.',
    intro, parentPath: seasonalShrine ? charDham : pilgrimage,
    photoKey: id, photoPath: specificPhotos[id] ?? statePhoto(state), photoContext: !['rishikesh', 'kedarnath', 'mahabalipuram'].includes(id),
    sections: [['Famous temples and attractions', attractions], ['Things to do', activities], ['Best time to visit', season],
      ['How to reach by air, train and road', travel], ['Nearby places to visit', nearby], ['Where to stay and travel tips', stay]],
    faqs: [[question, answer]],
    links: [statePath(state), ...paths(related)],
    packages: [...(statePackages[state] ?? ['/india-spiritual-tours']), '/customized-tour-packages'],
    ...(seasonalShrine || sourceKey ? { sources: seasonalShrine ? charDhamSources : official[sourceKey] } : {}),
    aliases: legacyDestinations[id] ? ['/destinations-in-india/' + state + '/' + id] : [],
  })
})
const shrines = rows('temples').map(([folder, id, title, state, focus, intro, worship, rules, travel, question, answer, related, sourceKey]) =>
  makePage({
    path: '/' + folder + '/' + id,
    kind: folder === 'temples' ? 'temple' : 'jyotirlinga',
    parentPath: folder === 'temples' ? temples : jyotirlingas,
    title, seoTitle: title + ': ' + focus,
    description: 'Visit ' + title + ' with guidance on ' + focus + '. Compare shrine access, routes, nearby stops and pilgrimage options.',
    intro, photoKey: ({ 'yamunotri-temple': 'yamunotri', 'vaishno-devi-temple': 'vaishno-devi', 'tirupati-balaji-temple': 'tirupati',
      'shirdi-sai-baba-temple': 'shirdi', 'golden-temple-amritsar': 'punjab', 'kamakhya-temple': 'kamakhya',
      'mahakaleshwar-jyotirlinga': 'ujjain', mahakaleshwar: 'ujjain', 'shrinathji-temple': 'nathdwara',
      'ramanathaswamy-temple': 'rameswaram', rameshwaram: 'rameswaram', 'somnath-jyotirlinga-temple': 'somnath' })[id] ?? id,
    photoPath: specificPhotos[id] ?? statePhoto(state), photoContext: !['kedarnath', 'kashi-vishwanath'].includes(id),
    sections: [['Religious significance and what to see', worship], ['Darshan, visitor rules and trip timing', rules], ['Travel routes, hotels and nearby stops', travel]],
    faqs: [[question, answer]], links: [statePath(state), ...paths(related)],
    packages: [...(statePackages[state] ?? []), '/india-spiritual-tours'],
    sources: official[sourceKey],
  }))
const states = rows('states').map(([name, focus, intro, places, culture, landscape, season, question, answer, related]) => {
  const id = slug(name)
  return makePage({
    path: statePath(id), kind: 'state', parentPath: india,
    title: 'Places to Visit in ' + name, breadcrumbLabel: name,
    description: 'Find the best places to visit in ' + name + ' for ' + focus + '. Plan your route, see when to go and compare tour ideas.',
    intro, photoKey: id, photoPath: statePhoto(id), photoContext: !specificPhotos[id] && !coreStatePhotos.has(id),
    sections: [['Top tourist destinations', places], ['Temples and historical places', culture], ['Hill stations, wildlife and natural attractions', landscape], ['Local food and the best time to visit', season]],
    faqs: [[question, answer]],
    aliases: coreStatePhotos.has(id) ? ['/destinations-in-india/' + id + '/places-to-visit'] : [],
    links: [...paths(related), ...(coreStatePhotos.has(id) ? ['/destinations-in-india/' + id + '/travel-guide'] : ['/india-travel-guide'])],
    packages: [...(statePackages[id] ?? (coreStatePhotos.has(id) ? ['/destinations-in-india/' + id + '/tour-packages'] : [])), '/customized-tour-packages'],
    sources: [tourism, heritage, climate],
  })
})
const seasonUrls = {
  summer: '/places-to-visit-in-summer-in-india',
  winter: '/places-to-visit-in-winter-in-india',
  monsoon: '/best-places-to-visit-in-monsoon-in-india',
}
const monthRows = rows('seasons')
const seasons = monthRows.map(([name, focus, intro, places, weather, cost, question, answer, related], index) => {
  const id = slug(name)
  const title = 'Best Places to Visit in ' + (seasonUrls[id] ? name[0].toUpperCase() + name.slice(1) : name) + ' in India'
  const prev = monthRows[(index + 11) % 12][0].toLowerCase()
  const next = monthRows[(index + 1) % 12][0].toLowerCase()
  return makePage({
    path: seasonUrls[id] ?? '/best-places-to-visit-in-' + id, title, kind: 'season', parentPath: india,
    description: 'Compare India trips in ' + name + ' for ' + focus + '. See weather trade-offs, suggested routes, typical cost factors and tour ideas.',
    intro, photoPath: index < 12 ? [india, '/destinations/kerala', '/destinations-in-india/sikkim',
      '/destinations-in-india/himachal-pradesh', '/destinations/kashmir', '/places-to-visit-in-ladakh',
      '/destinations-in-india/kerala', '/destinations/goa', '/destinations-in-india/rajasthan',
      '/destinations-in-india/uttarakhand', '/destinations-in-india/rajasthan', '/tour-packages/andaman'][index]
      : { summer: '/destinations-in-india/himachal-pradesh', winter: '/destinations/kashmir', monsoon: '/destinations-in-india/jharkhand' }[id],
    sections: [['Recommended destinations and seasonal suitability', places], ['Weather and practical planning', weather], ['Travel costs and tour planning', cost]],
    faqs: [[question, answer]],
    links: [...paths(related), ...(!seasonUrls[id] ? [prev, next].map((month) => '/best-places-to-visit-in-' + month) : [])],
    packages: [...paths(related).filter((path) => path.startsWith('/tour-packages/')), '/customized-tour-packages'],
    sources: [climate, tourism],
  })
})

function travelStories(file, kind) {
  return rows(file).map(([id, title, description, , intro, firstTitle, first, secondTitle, second,
    thirdTitle, third, question, answer, related, directoryGroup, photoPath]) => makePage({
    path: (kind === 'article' ? guides : '') + '/' + id, title, description, intro, kind,
    parentPath: kind === 'article' ? guides : india, photoPath, directoryGroup: directoryGroup || undefined,
    sections: [[firstTitle, first], [secondTitle, second], [thirdTitle, third]],
    faqs: [[question, answer]], links: paths(related),
    packages: [...paths(related).filter((path) => path.endsWith('-tour-packages-india') || path.startsWith('/tour-packages/')), '/customized-tour-packages'],
    sources: id.includes('rishikesh') ? official.rafting : id.includes('goa') ? official.goa
      : id.includes('alleppey') ? official.kerala : /heritage|historical|buddhist/.test(id) ? [heritage, tourism] : [tourism],
  }))
}

const hubs = [
  makePage({
    path: india, kind: 'collection', title: 'Best Places to Visit in India',
    description: 'Find places to visit in India by state, month or interest. Compare temple circuits, national parks, beaches, hill stations and regional tour packages.',
    intro: 'A first trip to India often begins with a broad choice between city heritage, a coast or the hills. The guides below help you choose one region, build a realistic route and find the best month for what you want to do.',
    photoPath: india, directoryGroup: 'india', aliases: [],
    sections: [
      ['Choose a region before choosing an itinerary', 'Pair Delhi, Agra and Jaipur for a sequence of historic cities with workable connections. For a slower trip, Kerala’s backwaters and hill country or Goa’s coast can work with fewer hotel changes. The northeast and the Himalaya benefit from more flexible road days.'],
      ['Plan around weather and access', 'Use the month guides for the landscapes that interest you. A cultural visit, safari and seasonal shrine climb can each have different peak windows, and high passes, parks and ferries use their own operating schedules.'],
      ['Build your trip around the people travelling', 'Consider walking distance, overnight transfers and hotel access before booking. A family can use one city as a base while wildlife travellers may prefer a lodge by a specific park gate. Pilgrims should verify entry and registration at every shrine.'],
    ],
    faqs: [['Where should a first trip to India start?', 'Choose a convenient gateway and one well-connected route. The Golden Triangle suits heritage, Kerala suits a mix of coast and nature, and a regional hill trip gives more time outdoors.']],
    links: [pilgrimage, temples, jyotirlingas, charDham, '/national-parks-in-india', '/best-hill-stations-in-india',
      '/famous-historical-places-in-india', '/famous-beaches-in-india', '/best-waterfalls-in-india', '/famous-museums-in-india',
      '/religious-places-in-india', '/adventure-tourism-in-india', '/wildlife-tourism-in-india', guides],
    packages: ['/tour-packages/golden-triangle', '/family-tour-packages-india', '/customized-tour-packages'],
  }),
  makePage({
    path: jyotirlingas, title: '12 Jyotirlingas in India', kind: 'collection', parentPath: india, directoryGroup: 'jyotirlinga',
    description: 'Explore the twelve Jyotirlingas in India with temple locations, religious significance, darshan guidance and realistic regional travel routes.',
    intro: 'Jyotirlingas are sacred shrines where Shiva is worshipped in the form of light. The traditional twelve are spread from the Himalayan valleys to southern and western coasts, so most travellers plan the journey in smaller regional circuits.',
    photoPath: '/destinations-in-india/uttarakhand/kedarnath',
    sections: [
      ['Gujarat, Malwa and Maharashtra', 'Somnath and Nageshwar form a coastal route through Saurashtra. Ujjain and Omkareshwar pair naturally via Indore. In Maharashtra, Trimbakeshwar, Bhimashankar and Grishneshwar need separate road approaches from Nashik, Pune or Chhatrapati Sambhajinagar.'],
      ['Northern, eastern and southern pilgrimages', 'Kedarnath is a high-altitude journey with seasonal access. Kashi Vishwanath anchors a Varanasi visit, while Deoghar, Srisailam and Rameswaram suit separate itineraries built around each shrine’s own travel gateways.'],
      ['Tradition and site names', 'Some traditions identify Vaidyanath and Nageshwar with different shrines. The linked guides cover Baba Baidyanath Dham in Deoghar and Nageshwar near Dwarka, with references to other regional traditions.'],
    ],
    faqs: [['How many days are needed for all twelve Jyotirlingas?', 'A realistic plan depends on shrine seasons, transport and darshan windows. Group shrines into several journeys based on shared gateways and seasons.']],
    links: [pilgrimage, temples, charDham],
    packages: ['/india-spiritual-tours', '/tour-packages/varanasi-tour', '/customized-tour-packages'],
    sources: official.jyotirlingas,
  }),
  makePage({
    path: charDham, title: 'Char Dham Yatra in Uttarakhand', kind: 'collection', parentPath: pilgrimage,
    description: 'Plan the Uttarakhand Char Dham Yatra by road. Compare all four shrines, seasonal openings, official registration and the Royal Yatri tour itinerary.',
    intro: 'The Uttarakhand Char Dham Yatra traditionally travels from Yamunotri to Gangotri, Kedarnath and Badrinath. Two shrines have walking approaches, so divide the route into realistic stages and verify official registration and access before booking.',
    photoPath: '/destinations-in-india/uttarakhand/kedarnath',
    sections: [
      ['Seasonal openings and official registration', 'The four shrines operate seasonally from late spring into autumn. Opening and closing dates are announced for each shrine. Check Tourist Care Uttarakhand for the current dates, registration process and proof to carry, and check temple committee updates for Kedarnath and Badrinath.'],
      ['Which shrines need a walk?', 'Yamunotri involves the uphill approach from Janki Chatti, and Kedarnath involves the high-altitude approach from Gaurikund unless you have a separately arranged authorised air service and its onward access. Gangotri and Badrinath have road approaches during normal operations.'],
      ['Starting from Delhi, Haridwar or Rishikesh', 'From Delhi, allow a gateway transfer before starting hill days. From Haridwar or Rishikesh, use a similar west-to-east order with overnight breaks near Barkot, Uttarkashi, the Kedarnath approach and the Alaknanda valley.'],
      ['Changes and accommodation', 'Allow extra time for rain, road checks and variable temple access. Ask about location, stairs, room heating, meals and cancellation terms at remote stays, including what happens when an official closure changes the route.'],
    ],
    faqs: [['Where do I register for Char Dham?', 'Use the official Tourist Care Uttarakhand portal. Follow its current instructions to register travellers, verify dates and carry the required proof.'],
      ['When are official opening dates published?', 'Follow the official portal and temple notices for the latest announcements specific to each shrine. They can change across seasons.']],
    links: [...charDhamStops, '/places-to-visit-in-uttarakhand', '/jyotirlinga/kedarnath'],
    packages: [packagePath], sources: charDhamSources,
  }),
  makePage({
    path: packagePath, title: 'Char Dham Yatra Package by Road', kind: 'package', parentPath: charDham,
    seoTitle: 'Char Dham Yatra Package from Delhi or Haridwar | Road Itinerary & Cost',
    description: 'Request a Char Dham Yatra package quote from Delhi, Haridwar or Rishikesh. Compare the road itinerary, lodging, registration and cost factors.',
    intro: 'Plan a private or family Char Dham road itinerary with pickup from Delhi, Haridwar or Rishikesh. This indicative sequence combines four shrine visits with overnight breaks and room to adjust for walking pace, weather and official access.',
    photoPath: '/destinations-in-india/uttarakhand/kedarnath',
    sections: [
      ['Seasonal access and your travel dates', 'Check the official opening dates for each shrine before fixing travel. Verify current vehicle requirements and complete the official pilgrim registration separately through Tourist Care Uttarakhand.'],
      ['What can go into the written quote', 'Request point-to-point transfers, driver, room category and meals. Confirm tolls, parking, local shared transfers, any assisted walking arrangements, and how changes or closures affect accommodation and vehicle charges.'],
      ['What determines Char Dham Yatra cost?', 'Prices depend on pickup city, vehicle size, travel window, number of nights and hotel category. Kedarnath approach arrangements, rooms near shrines and changes due to weather can affect the final total. Share your dates and group size for an itemised quote.'],
    ],
    itinerary: [
      ['Arrival and gateway transfer', 'From Delhi, set time aside to reach Haridwar or Rishikesh before the hill circuit. From either Uttarakhand gateway, start with an overnight or a carefully timed pickup.'],
      ['Barkot and Yamunotri', 'Drive toward Barkot and the Janki Chatti roadhead. Use a separate visit window for the uphill approach, shrine and descent.'],
      ['Uttarkashi and Gangotri', 'Transfer to the Bhagirathi valley, then make the road outing to Gangotri. Allow a valley stop on the way if conditions and daylight permit.'],
      ['Kedarnath approach and darshan', 'Transfer to the lower valley, then arrange the Sonprayag and Gaurikund approach separately. Keep time for ascent, darshan, rest and descent.'],
      ['Badrinath and the return', 'Use a separate road leg to the Alaknanda valley. Plan darshan at Badrinath and a daylight return via an appropriate overnight halt.'],
    ],
    faqs: [['What is the difference between a Delhi and Haridwar Char Dham package?', 'The Delhi option adds gateway road travel, which can add vehicle time and an overnight. The shrine sequence can be similar from either starting point.'],
      ['Can Royal Yatri guarantee access to every shrine?', 'The tour is subject to official opening, registration, local access and weather. Ask for the change terms in your written itinerary.']],
    links: [charDham, ...charDhamStops, '/tour-packages/uttarakhand'],
    packages: ['/customized-tour-packages', '/tour-packages/uttarakhand'], sources: charDhamSources,
    requestLabel: 'Request a Char Dham quote',
  }),
]

module.exports = [...hubs, ...destinations, ...shrines, ...states, ...seasons,
  ...travelStories('collections', 'collection'), ...travelStories('guides', 'article'), ...require('./tourOffers')]
