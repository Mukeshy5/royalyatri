const buddhistPath = '/travel-guides/buddhist-circuit-india'
const seasonPath = '/travel-guides/best-time-to-visit-india'
export const travelGuidesPath = '/travel-guides'

const tourism = ['Incredible India, Ministry of Tourism', 'https://www.incredibleindia.gov.in/en']
const taj = ['Taj Mahal visiting information', 'https://www.tajmahal.gov.in/visiting-hours.aspx']
const visa = ['Government of India e-Visa portal', 'https://indianvisaonline.gov.in/evisa/tvoa.html']
const kerala = ['Kerala Tourism destinations', 'https://www.keralatourism.org/destination/']
const firstTripArticles = [
  {
    slug: '7-day-india-itinerary',
    title: '7-Day India Itinerary for a First Visit',
    label: '7-day India itinerary',
    description: 'Plan seven days in India with two nights in Delhi, two in Agra and two in Jaipur, plus options for a slower pace and onward travel.',
    intro: 'For a seven-day first visit, centre the trip on Delhi, Agra and Jaipur. Two nights in each city give you time for the Taj Mahal and Jaipur’s forts while keeping arrival day light.',
    photoPath: '/tour-packages/golden-triangle',
    sections: [
      ['Days 1–2 in Delhi', 'Keep arrival day free for your transfer and a meal near the hotel. The next day, give Old Delhi its own morning and choose one site around New Delhi for the afternoon. Book a base that makes the drive or train to Agra manageable.'],
      ['Days 3–4 in Agra', 'Transfer to Agra and visit Agra Fort if you reach town early enough. Use the second morning for the Taj Mahal. If the visit would fall on a Friday, when the monument is closed to general visitors, move it to the day before or change the order of the trip.'],
      ['Days 5–7 in Jaipur', 'Use day five for the road to Jaipur. Give Amber Fort a morning on day six and choose a palace courtyard or bazaar afterward. Finish in Jaipur if your onward connection works, or keep day seven for the return to Delhi with a buffer before flying.'],
      ['What to request in a quote', 'Ask for separate costs for accommodation, transfers, guides and admissions so you can decide what to include. If you land late or need a slower pace, drop one stop within a city before cutting an overnight stay.'],
    ],
    sources: [taj, tourism],
    links: ['/tour-packages/golden-triangle', '/destinations/delhi', '/destinations/agra', '/destinations/jaipur'],
  },
  {
    slug: '10-day-india-itinerary',
    title: '10-Day India Itinerary Through Delhi, Agra and Rajasthan',
    label: '10-day India itinerary',
    description: 'Combine the Golden Triangle with Udaipur on a ten-day India itinerary, with dedicated travel days and time to explore each city.',
    intro: 'Use ten days to combine Delhi, Agra and Jaipur with two nights in Udaipur. Protect the transfer days so the extra stop adds time by the lakes without rushing the main sights.',
    photoPath: '/destinations-in-india/rajasthan/udaipur',
    sections: [
      ['Days 1–3 in Delhi', 'Keep the first day for arrival, then split sights between the older city and the south or centre. Leave the last evening free for packing and choose a pickup or rail departure that fits your hotel location.'],
      ['Days 4–5 in Agra', 'Travel to Agra on day four. Give Agra Fort and the Taj Mahal separate visit windows and check Friday closures before setting dates. Stay overnight so delays on the road do not cost your main visit.'],
      ['Days 6–7 in Jaipur', 'Set aside most of day six for the road transfer. Day seven works for Amber Fort and one or two sites in the walled city. An extra evening in Jaipur is a good alternative if the onward connection to Udaipur is awkward.'],
      ['Days 8–10 in Udaipur', 'Keep day eight for the transfer. Explore the City Palace and Lake Pichola waterfront on day nine, with a boat ride if available. Use day ten for departure and confirm the connection and check-in buffer before locking in the rest of the route.'],
    ],
    sources: [taj, tourism],
    links: ['/tour-packages/rajasthan-tour', '/tour-packages/golden-triangle', '/destinations-in-india/rajasthan/udaipur'],
  },
  {
    slug: 'india-visa-guide',
    title: 'India Tourist Visa Guide and Official Application Links',
    label: 'India tourist visa guide',
    description: 'Find the official India e-Visa portal and the checks to make for your passport, travel purpose, entry port and arrival documents.',
    intro: 'Check the Government of India’s visa portal for your passport and purpose of travel before making non-refundable arrangements. Eligibility and permitted arrival points depend on the visa you use.',
    sections: [
      ['Check eligibility first', 'Open the official portal and check whether your passport and travel purpose fit an e-Tourist Visa. If your situation is outside the listed eligibility or involves more than tourism, ask the Indian mission responsible for your application which route applies.'],
      ['Match the visa to the itinerary', 'Check the validity, number of entries, permitted stay and eligible arrival port for the exact category. If you are combining India with another country, check re-entry before paying for the onward leg.'],
      ['Prepare for departure', 'Follow the official instructions for travel authorisation and check whether you need an e-Arrival card. Compare the passport details on the authorisation with the passport you will carry. Ask your airline about its document checks when connections or boarding rules are unclear.'],
      ['Keep booking and immigration paperwork separate', 'Give your trip planner your arrival city and approximate dates to start the itinerary. Submit passport images and visa payment details through the official channel specified by the relevant authority.'],
    ],
    sources: [visa, ['Bureau of Immigration e-Arrival card', 'https://indianvisaonline.gov.in/earrival/']],
    links: ['/india-tours-for-foreigners', '/india-travel-guide', '/booking-and-cancellation-policy'],
  },
  {
    slug: 'india-travel-safety',
    title: 'India Travel Safety Tips for Planning Your Route',
    label: 'India travel safety tips',
    description: 'Prepare for an India trip with current travel advisories, clear arrival arrangements, regional weather checks and a practical backup plan.',
    intro: 'Check current advice for each part of the route. Conditions can vary between cities, border regions, mountain roads and coastal areas, including within the same state.',
    sections: [
      ['Review the exact route', 'Read the travel advisory issued by your government and check which towns, districts and roads it names. Check local weather before mountain or ferry transfers. If access changes, agree on another route or overnight stop with your provider.'],
      ['Arrange the first transfer', 'Ask for a written pickup point, provider contact and expected transfer time. If you arrive late, confirm that your accommodation can receive you and keep the address available offline.'],
      ['Plan for a disruption', 'Keep copies of booking details and emergency contacts accessible without mobile data. Check your insurer’s terms for the activities and areas on your route and make sure the group knows what to do if separated.'],
    ],
    sources: [['UK Foreign Office India travel advice', 'https://www.gov.uk/foreign-travel-advice/india'],
      ['India Meteorological Department', 'https://mausam.imd.gov.in/']],
    links: ['/india-tours-for-foreigners', '/taxi-booking-india', '/travel-guides/best-time-to-visit-india'],
  },
  {
    slug: 'luxury-and-budget-travel-india',
    title: 'Luxury and Budget Travel in India Compared',
    label: 'Luxury and budget travel in India',
    description: 'Compare India trip costs by route, rooms, transfers and guide time. See where to spend more and where fewer stops can reduce costs.',
    intro: 'The number of stops, hotel location and transport choices often matter more to the total cost than the label on the package. Compare quotes for the same dates, route and group size.',
    photoPath: '/india-luxury-tours',
    sections: [
      ['Where a higher budget changes the trip', 'Paying for a centrally located stay, a direct transfer or a dedicated guide may buy back time. On a Rajasthan route, choose the heritage hotel that fits the day’s stops and check steps, lift access and room location before paying for an upgrade.'],
      ['How to make a smaller budget go further', 'Stay longer in fewer bases and compare the total cost of public transport with the price and timing of a private car for the group. Check station transfers, taxes, breakfasts and admissions before comparing headline totals.'],
      ['How to compare two quotes', 'Ask for the same room occupancy, guide days, vehicle size and cancellation conditions on each quote. Choose which activities to protect first, then see how a simpler stay, one fewer transfer or a shorter guided visit affects the price.'],
    ],
    links: ['/india-luxury-tours', '/packages/category/budget', '/customized-tour-packages', '/hotel-booking-india'],
  },
  {
    slug: 'family-holiday-destinations-india',
    title: 'Family Holiday Destinations in India by Travel Style',
    label: 'Family holiday destinations in India',
    description: 'Compare Jaipur, Kerala and Goa for a family holiday based on transfer time, walking, flexible downtime and the age of the children.',
    intro: 'Choose a trip the youngest and oldest travellers can enjoy at the same pace. Jaipur suits short heritage outings, Kerala works for a hill-and-backwater pairing, and a single Goa base gives families more time near the coast.',
    photoPath: '/family-tour-packages-india',
    sections: [
      ['Jaipur for heritage and short outings', 'Choose one fort or palace for the morning and leave the afternoon open. Ask about walking distances, stairs and vehicle drop-off points, especially with grandparents or younger children.'],
      ['Kerala for scenery and a slower pace', 'Pair one hill stay with a backwater base if you have time for a travel day. Ask about boat boarding and life jackets, and compare a short outing with an overnight stay around your group’s needs.'],
      ['Goa for a single-base coast holiday', 'Compare neighbourhoods for beach access, meals and local transport. Ask how long the airport transfer takes from your terminal, and check local beach conditions when deciding what days to leave free.'],
      ['What to tell the planner', 'Share ages, mobility needs and room arrangements. Ask for child seats, accessible access or connecting rooms where relevant, and have the provider confirm those details in writing.'],
    ],
    sources: [kerala, tourism],
    links: ['/family-tour-packages-india', '/destinations/jaipur', '/destinations/kerala', '/destinations/goa'],
  },
  {
    slug: 'india-culture-and-heritage',
    title: 'Indian Culture and Heritage Trip Planning Guide',
    label: 'Indian culture and heritage travel',
    description: 'Plan an India heritage trip around forts, living religious sites and local neighbourhoods, with time for guided visits and site customs.',
    intro: 'Pair one major heritage visit with time in a neighbourhood or market. The contrast gives you room to see how historic places relate to the cities and communities around them.',
    photoPath: '/india-heritage-tours',
    sections: [
      ['Forts, palaces and neighbourhoods', 'Set aside a full visit window for Agra Fort or Amber Fort, then take a separate walk through a city neighbourhood. Ask the guide which rooms or courtyards are accessible and what each visit adds to the itinerary.'],
      ['Living religious sites', 'At a temple, monastery or riverside ritual, check dress, photography and entry rules locally. Let people pass, be attentive to ceremonies and ask before photographing someone. A guide can help you choose a quieter time when appropriate.'],
      ['Crafts and markets', 'Decide if you want a working craft visit, a market walk or time to shop. Ask whether demonstrations require booking and how much time to allow. Tell your guide if you want shopping time kept separate from the sightseeing plan.'],
    ],
    sources: [tourism, ['UNESCO World Heritage List for India', 'https://whc.unesco.org/en/statesparties/in']],
    links: ['/india-cultural-tours', '/india-heritage-tours', '/destinations/agra/agra-fort', '/travel-guides/buddhist-circuit-india'],
  },
]

export const travelGuideTopics = [
  ['/places-to-visit-in-india', 'Best places to visit in India'],
  ['/india-tours-for-foreigners', 'India travel guide for international visitors'],
  [seasonPath, 'Best time to visit India'],
  ['/destinations/agra/taj-mahal', 'Taj Mahal travel guide'],
  ['/golden-triangle-tour-india', 'Golden Triangle tour guide'],
  [buddhistPath, 'Buddhist circuit India guide'],
  ['/destinations-in-india/rajasthan/travel-guide', 'Rajasthan travel guide'],
  ['/destinations/kerala', 'Kerala travel guide'],
  ...firstTripArticles.map(({ slug, label }) => [travelGuidesPath + '/' + slug, label]),
]

export const travelBlogPages = [
  {
    path: travelGuidesPath,
    title: 'India Travel Guides',
    description: 'Practical guides to planning an India trip, from the Golden Triangle and Taj Mahal to Kerala, Rajasthan and Buddhist pilgrimage routes.',
    intro: 'Start with where you want to go, then decide when to travel and how much time to spend in each place. These guides help you compare routes before asking for a quote.',
    pageType: 'blog',
    links: travelGuideTopics.map(([path]) => path),
  },
  {
    path: seasonPath,
    title: 'Best Time to Visit India by Region',
    breadcrumbLabel: 'Best time to visit India',
    description: 'Choose when to visit India based on your route. Compare cooler sightseeing months, Kerala’s coastal seasons, summer in the hills and seasonal travel trade-offs.',
    intro: 'Choose a season after choosing a route. Weather in Delhi, Kerala and Himalayan hill towns can make the same month feel like three different trips.',
    parentPath: travelGuidesPath,
    pageType: 'article',
    sections: [
      ['Delhi, Agra and Rajasthan', 'From late autumn through winter, the northern plains are generally cooler for visiting forts and city neighbourhoods on foot. Leave room for winter morning fog, especially before an onward train or a fixed-time Taj Mahal visit. In hotter months, plan sightseeing early and use the middle of the day for indoor stops or rest.'],
      ['Kerala and Goa', 'A winter coastal itinerary suits travellers who want time outdoors between beaches, inland towns and the backwaters. During the monsoon, keep dates flexible and check which boat trips and outdoor experiences run. If you are pairing the coast with Munnar, pack for cooler evenings in the hills.'],
      ['Kashmir and the higher hills', 'Build a plan for the specific valley or hill town. Choose spring or summer for many longer walks and winter for snow activities where operators are running. Keep a spare transfer window and confirm road conditions for the route you have booked.'],
      ['How to settle on dates', 'Choose two or three experiences you care about, decide how many long transfers you are willing to make and ask whether your preferred stays and activities run on those dates. Around busy festivals, book the anchor stops and leave flexibility around them.'],
    ],
    links: ['/destinations/delhi', '/destinations/goa', '/destinations/kerala', '/destinations/kashmir'],
  },
  {
    path: buddhistPath,
    title: 'Buddhist Circuit in India: A Pilgrimage Guide',
    breadcrumbLabel: 'Buddhist circuit India guide',
    description: 'Plan a Buddhist pilgrimage through Bodh Gaya, Sarnath and Kushinagar with time for monasteries, transfers and quiet visits.',
    intro: 'Plan this journey around time at the sites. Bodh Gaya, Sarnath and Kushinagar each deserve their own visit window, with road or rail time between them.',
    parentPath: travelGuidesPath,
    pageType: 'article',
    photoPath: '/buddhist-tours-in-india',
    sections: [
      ['Bodh Gaya: the Mahabodhi complex', 'Begin with time at the temple complex associated with the Buddha’s enlightenment. Choose a second period for monasteries and quieter visits and check any restrictions on bags, photography and electronic devices before setting out.'],
      ['Sarnath: the first teaching', 'Base yourself in Varanasi for a separate half-day or full-day outing to Sarnath. Explore the archaeological grounds and Dhamek Stupa, then visit the museum if it is open. Leave a road buffer returning to Varanasi.'],
      ['Kushinagar: the final pilgrimage stop', 'Visit the Mahaparinirvana Temple and allow a separate stop at Ramabhar Stupa. If you are travelling onward from Gorakhpur, give yourself enough time between the shrine visit and the rail or road connection.'],
      ['Arranging a route and a guide', 'Choose your gateway around your onward connections and tell your planner which sites you want to spend the most time at. Ask whether the guide can cover religious history in your preferred language and check access and opening hours before finalising dates.'],
    ],
    links: ['/destinations-in-india/bihar/bodh-gaya', '/destinations/sarnath', '/destinations/kushinagar', '/buddhist-tours-in-india'],
  },
  ...firstTripArticles.map(({ slug, label, ...article }) => ({
    ...article,
    path: travelGuidesPath + '/' + slug,
    breadcrumbLabel: label,
    parentPath: travelGuidesPath,
    pageType: 'article',
  })),
]
