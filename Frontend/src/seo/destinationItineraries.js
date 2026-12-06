const base = '/destinations-in-india'
const buddhistCircuit = '/buddhist-tours-in-india'
const agra = '/destinations/agra'
const jaipur = '/destinations/jaipur'
const varanasi = base + '/uttar-pradesh/varanasi'
const bodhGaya = base + '/bihar/bodh-gaya'
const rajasthan = base + '/rajasthan'

export const suggestedItineraries = {
  [agra]: ['First morning: visit the Taj Mahal and give it time before heading to Agra Fort. On a second day, choose Itmad-ud-Daulah and the Yamuna riverbank, or use that time for the drive to Jaipur.'],
  [jaipur]: ['Day one: visit Amber Fort and leave the evening free. Day two: explore City Palace, Jantar Mantar and the streets around Hawa Mahal on foot.'],
  [varanasi]: ['Spend one day around the ghats and old city with a local guide. Set aside a separate morning for Sarnath and allow time to get back through city traffic.'],
  [bodhGaya]: ['Give the Mahabodhi Temple complex a quiet morning and spend the next day at monasteries. Add a separate road day if you continue to Rajgir or Nalanda.'],
  [base + '/uttar-pradesh/ayodhya']: ['Start with the main temple visit and allow time for access queues. Take a separate outing to the Sarayu riverfront and keep transport flexible around festival dates.'],
  ['/destinations/kashmir']: ['Base yourself in Srinagar for the lake and gardens, then choose Gulmarg or another valley outing according to the season. Keep an extra day for weather and road transfers.'],
  ['/destinations/kerala']: ['Start with two nights in Kochi, move inland to the Munnar hills, then finish with a backwater stay near Alleppey. Give each change of base its own travel window.'],
  ['/destinations/goa']: ['Combine a day in Panaji and Old Goa with two slower coastal days. Choose a single beach base if you want to spend less of the trip in transfers.'],
  [rajasthan]: ['Start with Jaipur, then travel to Jodhpur and Udaipur, allowing two nights at each base. Add the desert only if the schedule leaves room for the longer drives.'],
  ['/destinations/delhi']: ['Day one: combine Jama Masjid and lanes around Chandni Chowk, then leave a break before another outing. Day two: choose Humayun’s Tomb and a nearby neighbourhood. If you continue to Agra, make the transfer the following morning.'],
  ['/destinations/sarnath']: ['Give the site a half day from Varanasi. Visit the archaeological grounds and Dhamek Stupa first, then check whether the museum and the temple are open before walking over.'],
  ['/destinations/kushinagar']: ['Allow one overnight stop to visit the Mahaparinirvana temple and nearby Ramabhar Stupa at a quieter pace. Continue the next day toward Gorakhpur or the next planned pilgrimage stop.'],
}

function cityGuide({ path, title, intro, highlights, experiences, bestTime, reach, stay, transport, faqs, links, heroAlt }) {
  return {
    path, title, breadcrumbLabel: title, intro, description: intro, highlights, experiences, bestTime, reach, stay, transport, heroAlt,
    pageType: 'city', heroImage: '/logo.webp', parentPath: base,
    tourInfo: 'Share your starting point, dates and the sites you most want to visit. We can put together a route with an itemised quote for the services you choose.',
    faqs: faqs.map(([question, answer]) => ({ question, answer })),
    links,
  }
}

export const additionalDestinations = [
  cityGuide({
    path: '/destinations/delhi',
    title: 'Delhi travel guide',
    intro: 'Give Delhi time before moving on to Agra or Jaipur. The lanes of Shahjahanabad, the gardens around Mughal tombs and the south Delhi monuments each make a different half-day outing.',
    heroAlt: 'Royal Yatri · Delhi travel guide',
    highlights: [
      { title: 'Jama Masjid and Chandni Chowk', detail: 'Explore the old city with time for market lanes and a break. Ask about access and dress requirements before visiting the mosque.' },
      { title: 'Humayun’s Tomb', detail: 'Make room for the gardens and tombs around the main building. Pair the visit with a nearby stop in Nizamuddin.' },
      { title: 'Qutb complex', detail: 'Leave a separate block for the Mehrauli area so you can take in the inscriptions, pillars and different phases of the site.' },
    ],
    experiences: ['Take a guided food and heritage walk in Old Delhi.', 'Visit a park or a museum between sightseeing days.'],
    bestTime: 'November to February is cooler for walking. Keep the first morning flexible if winter fog affects your arrival.',
    reach: 'Delhi has an international airport and several major railway stations. Confirm your arrival terminal or exact station before arranging a transfer.',
    stay: 'Choose an area around the sights and connections you will use most. For an early departure, staying near the airport or onward station can simplify the morning.',
    transport: 'Combine the metro with short walks or a driver for widely spaced stops. Plan buffers for road traffic and allow time to clear airport security.',
    faqs: [['How long should I allow for a Delhi visit?', 'Two full days suit an initial visit if you group places by area. Add a day for museums, markets or a slower start after a long flight.'],
      ['Can I visit Agra from Delhi?', 'Yes. A day trip can focus on the Taj Mahal and Agra Fort. An overnight stop gives you more flexibility for a morning visit and an onward journey to Jaipur.']],
    links: [agra, jaipur, '/golden-triangle-tour-india'],
  }),
  cityGuide({
    path: '/destinations/sarnath',
    title: 'Sarnath travel guide',
    intro: 'Sarnath lies outside Varanasi and is associated with the Buddha’s first teaching. Plan time for the archaeological grounds, the stone sculpture collections and a quiet temple visit.',
    heroAlt: 'Royal Yatri · Sarnath travel guide',
    highlights: [
      { title: 'Dhamek Stupa', detail: 'The cylindrical stupa stands within the archaeological grounds. Give yourself time to walk around it and see the surviving stone carving.' },
      { title: 'Archaeological Museum', detail: 'The collection includes the Lion Capital associated with Ashoka. Check opening days and any entry rules before planning your visit.' },
      { title: 'Mulagandha Kuti Vihara', detail: 'A temple visit can fit into the same outing. Check schedules when services or festivals are taking place.' },
    ],
    experiences: ['Book a locally guided visit if you want to understand how the ruins and museum objects connect.', 'Allow time for quiet reflection and follow the instructions at active places of worship.'],
    bestTime: 'October to March generally offers cooler walking weather. Check schedules if a festival or pilgrimage gathering falls on your dates.',
    reach: 'Use Varanasi as a base and arrange a road transfer to Sarnath. Ask the driver to confirm the meet-up point for the return.',
    stay: 'A stay in Varanasi works well if you also plan to visit the ghats. Ask about lodging closer to Sarnath if you prioritise quiet mornings near the archaeological area.',
    transport: 'The principal sites can form a single outing. Allow a flexible buffer for traffic on the way into and out of Varanasi.',
    faqs: [['Is Sarnath a good day trip from Varanasi?', 'Yes. Allow at least half a day with travel time, and keep a full day available if the museum or a guided visit is important to you.'],
      ['Can I combine Sarnath with Bodh Gaya?', 'Yes. Treat Bodh Gaya as a separate base and allow a transfer day between the two areas.']],
    links: [varanasi, bodhGaya, '/destinations/kushinagar', buddhistCircuit],
  }),
  cityGuide({
    path: '/destinations/kushinagar',
    title: 'Kushinagar travel guide',
    intro: 'Kushinagar is a pilgrimage stop in eastern Uttar Pradesh associated with the Buddha’s passing into Mahaparinirvana. Allow time to visit the temple and stupa and to move at a pace suited to the group.',
    heroAlt: 'Royal Yatri · Kushinagar travel guide',
    highlights: [
      { title: 'Mahaparinirvana Temple', detail: 'The temple houses a reclining Buddha image. Follow posted instructions about footwear, photography and quiet inside the shrine.' },
      { title: 'Ramabhar Stupa', detail: 'This site is traditionally associated with the Buddha’s cremation. Plan a separate stop and check the route from the main temple area.' },
      { title: 'Monasteries and temples', detail: 'Several communities maintain places of worship in the area. Confirm which are receiving visitors and make time for one or two.' },
    ],
    experiences: ['Use a guide to understand the sequence of pilgrimage sites.', 'Leave the evening free after the main visits if you are continuing by road the following morning.'],
    bestTime: 'October to March is usually more comfortable for visiting on foot. Allow flexibility for winter fog and festival dates.',
    reach: 'Gorakhpur is a practical rail and road gateway. Confirm onward travel with the operator before deciding how to arrive.',
    stay: 'Ask what is available near the shrine or use Gorakhpur if your departure connection takes priority.',
    transport: 'Plan road transfers between towns. Confirm local pick-up points and leave time for slower sections of the drive.',
    faqs: [['How much time should I spend in Kushinagar?', 'Allow at least one full visit window for the main shrine and stupa. One overnight stay helps if you are connecting a longer route.'],
      ['Can I combine Kushinagar with Sarnath?', 'Yes. Use separate visit days and allow a road transfer. Your route may also include a separate stop at Bodh Gaya.']],
    links: ['/destinations/sarnath', bodhGaya, varanasi, buddhistCircuit],
  }),
]
