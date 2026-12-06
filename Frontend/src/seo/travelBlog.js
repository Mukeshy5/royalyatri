const buddhistPath = '/travel-guides/buddhist-circuit-india'
const seasonPath = '/travel-guides/best-time-to-visit-india'
export const travelGuidesPath = '/travel-guides'

export const travelGuideTopics = [
  ['/places-to-visit-in-india', 'Best places to visit in India'],
  ['/india-tours-for-foreigners', 'India travel guide for international visitors'],
  [seasonPath, 'Best time to visit India'],
  ['/destinations/agra/taj-mahal', 'Taj Mahal travel guide'],
  ['/golden-triangle-tour-india', 'Golden Triangle tour guide'],
  [buddhistPath, 'Buddhist circuit India guide'],
  ['/destinations-in-india/rajasthan/travel-guide', 'Rajasthan travel guide'],
  ['/destinations/kerala', 'Kerala travel guide'],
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
    sections: [
      ['Bodh Gaya: the Mahabodhi complex', 'Begin with time at the temple complex associated with the Buddha’s enlightenment. Choose a second period for monasteries and quieter visits and check any restrictions on bags, photography and electronic devices before setting out.'],
      ['Sarnath: the first teaching', 'Base yourself in Varanasi for a separate half-day or full-day outing to Sarnath. Explore the archaeological grounds and Dhamek Stupa, then visit the museum if it is open. Leave a road buffer returning to Varanasi.'],
      ['Kushinagar: the final pilgrimage stop', 'Visit the Mahaparinirvana Temple and allow a separate stop at Ramabhar Stupa. If you are travelling onward from Gorakhpur, give yourself enough time between the shrine visit and the rail or road connection.'],
      ['Arranging a route and a guide', 'Choose your gateway around your onward connections and tell your planner which sites you want to spend the most time at. Ask whether the guide can cover religious history in your preferred language and check access and opening hours before finalising dates.'],
    ],
    links: ['/destinations-in-india/bihar/bodh-gaya', '/destinations/sarnath', '/destinations/kushinagar', '/buddhist-tours-in-india'],
  },
]
