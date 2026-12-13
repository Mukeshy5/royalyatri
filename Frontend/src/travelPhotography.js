import { getAssetByPath } from './assetLibrary.js'

export const homeHero = {
  src: '/images/home/udaipur-lake-pichola.webp',
  srcSet: '/images/home/udaipur-lake-pichola-768.webp 768w, /images/home/udaipur-lake-pichola-1200.webp 1200w, /images/home/udaipur-lake-pichola.webp 1800w',
  width: 1800,
  height: 922,
  path: '/destinations-in-india/rajasthan/udaipur',
  descriptions: {
    en: {
      alt: 'Golden light on Udaipur’s City Palace reflected in Lake Pichola',
      caption: 'City Palace and Lake Pichola, Udaipur',
    },
    fr: {
      alt: 'Le palais d’Udaipur baigné de lumière dorée se reflète dans le lac Pichola',
      caption: 'Palais d’Udaipur et lac Pichola',
    },
    de: {
      alt: 'Der Stadtpalast von Udaipur spiegelt sich in goldenem Licht im Pichola-See',
      caption: 'Stadtpalast und Pichola-See, Udaipur',
    },
    es: {
      alt: 'El Palacio de la Ciudad de Udaipur se refleja en el lago Pichola con luz dorada',
      caption: 'Palacio de la Ciudad y lago Pichola, Udaipur',
    },
    hi: {
      alt: 'सुनहरी रोशनी में उदयपुर का सिटी पैलेस और पिछोला झील में उसका प्रतिबिंब',
      caption: 'सिटी पैलेस और पिछोला झील, उदयपुर',
    },
  },
}

function photo(file, caption, alt, detail, illustration = false) {
  return { file, caption, alt, detail, illustration }
}

const places = 'destinations-in-india/'
const tours = 'tour-packages/'
const india = 'india/'
const generated = '/images/travel/'

const agraFort = photo(places + 'uttar-pradesh/uttar-pradesh1.jpg', 'Agra Fort', 'The red sandstone ramparts and entrance to Agra Fort', 'Give the fort its own sightseeing block to explore the courtyards and palace rooms at an easy pace.')
const amber = photo(tours + 'jaipur/jaipur.jpg', 'Amber Fort, Jaipur', 'Amber Fort spreading across the hill above Maota Lake', 'Allow a separate outing for the hilltop fort and its courtyards on the outskirts of Jaipur.')
const udaipur = {
  ...photo(homeHero.src, homeHero.descriptions.en.caption, homeHero.descriptions.en.alt,
    'Compare stays by the walking approach to the City Palace or access to the lake.'),
  width: homeHero.width, height: homeHero.height, srcSet: homeHero.srcSet,
}
const hawa = photo(places + 'rajasthan/rajasthan.jpg', 'Hawa Mahal, Jaipur', 'Rows of latticed windows on the pink sandstone facade of Hawa Mahal', 'See the facade on a walk through the old city, with time for the nearby bazaars.')
const mehrangarh = photo(places + 'jharkhand/jharkhand.jpg', 'Mehrangarh Fort, Jodhpur', 'Hilltop walls of Mehrangarh Fort overlooking Jodhpur', 'Spend part of the day at the fort and leave time to walk through Jodhpur’s old lanes.')
const cityPalace = photo(generated + 'jaipur-city-palace.webp', 'Peacock Gate at Jaipur’s City Palace', 'Ornate courtyard doorway with painted peacock and floral motifs', 'Leave time for the palace courtyards and galleries on a visit to Jaipur’s walled city.', true)
const dunes = photo(places + 'rajasthan/rajasthan1.jpg', 'Rajasthan’s desert dunes', 'Camel silhouettes crossing amber sand dunes at dusk', 'A desert evening adds a different setting to a route through Rajasthan’s fort and palace cities.')
const jaisalmer = photo(places + 'rajasthan/rajasthan2.jpg', 'Gadisar Lake, Jaisalmer', 'A carved pavilion silhouetted over the lake at sunset', 'Pair a lakeside visit with a separate block for the old fort and lanes.')
const indiaGate = photo(tours + 'golden-triangle/golden-triangle.jpg', 'India Gate, New Delhi', 'India Gate at the end of a broad avenue with fountains and lawns', 'Delhi is the starting point for many Golden Triangle routes. Give the city time before heading to Agra.')
const varanasi = photo(tours + 'varanasi-tour/varanasi-tour.jpg', 'The Ganga ghats, Varanasi', 'Stone steps and riverside buildings overlooking the Ganga', 'Plan time at the riverfront and in the lanes behind the ghats.')
const varanasiEvening = photo(tours + 'varanasi-tour/varanasi-tour1.jpg', 'Evening on the Ganga', 'Boats below the Varanasi ghats in golden evening light', 'Keep the riverfront portion of your visit flexible for the crowds and local river conditions.')
const sarnath = photo(places + 'bihar/vihar1.jpg', 'Dhamek Stupa, Sarnath', 'The cylindrical Dhamek Stupa rising above brick archaeological remains', 'Sarnath can be visited on a separate outing from Varanasi with time for the ruins and museum.')
const bodhGaya = photo(generated + 'bodh-gaya.webp', 'Mahabodhi Temple, Bodh Gaya', 'A tall carved temple spire and smaller shrines beyond a leafy courtyard', 'Allow quiet time at the temple and check local customs before visiting the surrounding monasteries.', true)
const tiger = photo(generated + 'tiger-habitat.webp', 'Bengal tiger in woodland', 'A Bengal tiger walking through a dry forest clearing', 'Choose a safari around the park, season and authorised route. You may also find birds, deer and other wildlife along the way.', true)
const goa = photo(places + 'goa/Goa.avif', 'Goa’s coast', 'Golden sand and palms on a wide beach beside the Arabian Sea', 'Choose a coastal base with the beach access and dining options that suit your group.')
const goaBay = photo(places + 'goa/Goa1.avif', 'A sheltered bay in Goa', 'Turquoise water and a tree-lined beach viewed across a bay', 'Keep time free between coastal outings so you can explore one beach area at your own pace.')
const beachDay = photo(places + 'goa/Goa2.avif', 'A palm-lined beach', 'Coconut palms leaning over a strip of pale sand', 'Compare the beaches on your route for shade, local transport and places to eat nearby.')
const houseboat = photo(places + 'kerala/kerala.avif', 'Kerala’s backwaters', 'A long covered houseboat reflected in a palm-lined waterway', 'Set aside part of the trip for a boat outing in the backwaters.')
const canal = photo(places + 'kerala/kerala1.avif', 'Palm-lined waterways in Kerala', 'A thatched houseboat on a quiet canal beneath coconut palms', 'Ask whether a short cruise, a smaller canal boat or an overnight houseboat fits your route.')
const tea = photo(places + 'kerala/kerala2.avif', 'Kerala’s tea country', 'Rows of bright green tea bushes on misty hillsides', 'Leave a morning for hill roads, plantation views and a walk if conditions allow.')
const himachal = photo(places + 'himachal-pradesh/himachal pradesh.avif', 'Himachal’s hill country', 'Hillside rooftops above a band of clouds and forested ridges', 'Plan around the drive to your hill base and leave an afternoon for nearby walks.')
const himachalRiver = photo(places + 'himachal-pradesh/himachal pradesh1.avif', 'A mountain river in Himachal Pradesh', 'A river running through boulders beneath pine-covered slopes', 'Look for a valley base if you want riverside time and short outings from one stay.')
const mountainFlight = photo(tours + 'manali-volvo-package/manali-volvo-package2.jpg', 'Paragliding in the mountains', 'A paraglider crossing a backdrop of snow-streaked peaks', 'Ask about operating conditions and suitability if you want to include a guided outdoor activity.')
const rishikesh = photo(india + 'things-to-do-in-india/things-to-do-in-india3.jpg', 'The Ganga at Rishikesh', 'A riverside temple and footbridge against the Himalayan foothills', 'Allow time to explore both sides of the river and check crossing options for your dates.')
const kedarnath = photo(places + 'uttarakhand/uttarakhand.jpg', 'Kedarnath Temple, Uttarakhand', 'The stone Kedarnath shrine below snow-covered mountains', 'Plan this pilgrimage around the approach, seasonal access and time to rest at altitude.')
const uttarakhand = photo(places + 'uttarakhand/uttarakhand1.jpg', 'River valleys in Uttarakhand', 'A broad river bending between forested Himalayan slopes', 'River towns and hill stays make different bases. Allow a separate transfer day when combining them.')
const uttarakhandHills = photo(places + 'uttarakhand/uttarakhand2.jpg', 'Uttarakhand’s green hills', 'A waterfall and a cluster of houses on a green hillside', 'A slower hill stay leaves time for nearby villages and short scenic outings.')
const srinagar = photo(india + 'best-places-to-visit-in-india/best-places-to-visit-in-india2.jpg', 'Shikaras on a lake in Srinagar', 'Colourful covered boats across still water beneath distant hills', 'Set aside a separate lakeside outing when planning time in Srinagar.')
const kashmir = photo(tours + 'kashmir/kashmir1.jpg', 'Green slopes in Kashmir', 'Sunlit green ridges under a blue sky with high clouds', 'A flexible schedule gives you room to choose valley excursions around the conditions on the day.')
const snow = photo(tours + 'kashmir/kashmir2.jpg', 'Winter in Kashmir’s mountains', 'Snowy mountain slopes and dark stands of evergreen trees', 'Keep a spare day for weather changes when planning a mountain visit.')
const andaman = photo(tours + 'andaman/andaman.jpg', 'Islands from above', 'Forest-covered islands surrounded by shades of teal and blue water', 'Build time into the itinerary for ferry crossings between island stays.')
const ladakh = photo(india + 'best-places-to-visit-in-india/best-places-to-visit-in-india1.jpg', 'A high-altitude lake in Ladakh', 'Blue water framed by bare mountain slopes', 'Build in time to acclimatise before travelling from a gateway town to high-altitude areas.')
const hampi = photo(places + 'karnataka/karnataka.avif', 'The Stone Chariot, Hampi', 'Carved stone chariot in the Vijaya Vittala Temple complex', 'Spread Hampi’s sites across more than one outing if you want time for the details.')
const virupaksha = photo(places + 'karnataka/karnataka1.avif', 'Temple architecture in Hampi', 'A tiered temple tower above smaller stone shrines', 'Check access and join a local guide if you want context on the architecture and active places of worship.')
const shoreTemple = photo(places + 'tamil-nadu/tamil-nadu.jpg', 'Shore Temple, Mamallapuram', 'Carved stone temple towers near the Tamil Nadu coast', 'An outing to Mamallapuram can focus on stone carving and coastal temple history.')
const tamilTemple = photo(places + 'tamil-nadu/tamil-nadu1.jpg', 'Temple towers in Tamil Nadu', 'Tall sculpted gopurams rising above a temple complex', 'Give temple visits room for queues, local customs and a walk through the surrounding streets.')
const gandikota = photo(places + 'andhra-pradesh/andhra pradesh 2.jpg', 'Gandikota Gorge, Andhra Pradesh', 'A broad river winding between red cliffs', 'Allow a road outing for the gorge if you want to add a landscape stop to your Andhra Pradesh route.')
const sikkimLake = photo(places + 'sikkim/sikkim.jpg', 'A mountain lake in Sikkim', 'A turquoise lake below rocky peaks and snow-covered ridges', 'Check road and weather conditions before planning an outing away from your main base.')
const sikkimTown = photo(places + 'sikkim/sikkim1.jpg', 'Sikkim’s hillside towns', 'Colourful houses scattered across a ridge below snowy Himalayan peaks', 'Choose a town base first so you can plan neighbouring sights around actual road times.')
const gangtok = photo(places + 'sikkim/sikkim2.jpg', 'Gangtok from above', 'A red cable car crossing a densely built hillside city', 'Leave time to get your bearings in the city before heading out on longer mountain drives.')
const dzukou = photo(places + 'nagaland/nagaland.jpg', 'Rolling hills in Nagaland', 'Bright grassy ridges under low, dark cloud', 'Plan valley walks around local advice, weather and the time needed to reach the trailhead.')
const nagaland = photo(places + 'nagaland/nagaland1.jpg', 'Traditional dress in Nagaland', 'A group of performers wearing traditional dress and feathered headdresses', 'If you plan around a cultural event, check the programme and ask before photographing people.')
const jharkhand = photo(places + 'jharkhand/jharkhand1.jpg', 'Jharkhand’s forest country', 'Water flowing through rounded rocks in a densely wooded valley', 'Choose waterfall and forest outings that fit the season and the time available for local drives.')
const jharkhandFalls = photo(places + 'jharkhand/jharkhand2.jpg', 'A waterfall and rocky stream', 'White water cascading through forested hills and grey rocks', 'Ask about the approach to viewpoints and walking conditions before setting out.')
const kolkata = photo(places + 'west-bengal/west-bengal.jpg', 'Victoria Memorial, Kolkata', 'The white Victoria Memorial and domed roof reflected in water', 'Give Kolkata’s museums and neighbourhoods time of their own before heading to the hills or coast.')
const bengal = photo(places + 'west-bengal/west-bengal1.jpg', 'Green countryside in West Bengal', 'Fields, trees and scattered buildings seen from a hillside', 'Pick one landscape for a short trip and check transfer times if you plan to leave the city.')
const mumbai = photo(places + 'maharashtra/maharashtra1.jpg', 'Gateway of India, Mumbai', 'The waterfront arch of the Gateway of India with the Taj Mahal Palace behind it', 'Start a South Mumbai outing around the waterfront and leave time for the surrounding streets.')
const sahyadri = photo(places + 'maharashtra/maharashtra2.jpg', 'A hill fort in Maharashtra', 'Stone ruins above a steep green ridge in the clouds', 'Plan fort walks with the season and trail conditions in mind.')
const unity = photo(places + 'gujarat/gujarat1.avif', 'Statue of Unity, Gujarat', 'The tall statue of Sardar Vallabhbhai Patel viewed across the water', 'Set aside a separate day for the Narmada Valley if you plan to combine it with a city stay.')
const sanchi = photo(places + 'madhya-pradesh/madhya-pradesh.avif', 'The Great Stupa at Sanchi', 'A carved stone gateway in front of the Great Stupa', 'Make time to look closely at the gateway carvings on a visit to Sanchi.')
const khajuraho = photo(places + 'madhya-pradesh/madhya-pradesh1.avif', 'The temples of Khajuraho', 'Carved sandstone temple towers under a blue sky', 'A dedicated visit gives you time to explore the temples and their sculpture.')
const narmada = photo(places + 'madhya-pradesh/madhya-pradesh2.avif', 'Marble Rocks, Bhedaghat', 'Pale cliffs rising beside a narrow passage of water', 'Check local boating schedules before adding the gorge as a day outing from Jabalpur.')

const heritageStay = photo(india + 'india-luxury-tours/india-luxury-tours.jpg', 'A palace-style dinner terrace', 'A set dining table on a raised terrace with illuminated domes behind it', 'Ask what dining and guided experiences are included when comparing heritage stays.')
const resort = photo(india + 'india-luxury-tours/india-luxury-tours2.jpg', 'A resort overlooking green hills', 'An outdoor pool and a terraced resort set against a hillside', 'Choose how much time you want to spend at the property when deciding how many nights to book.')
const room = photo(india + 'hotel-booking-india/hotel-booking-india.jpg', 'A city hotel room', 'A made double bed with reading lights and a seating area', 'Compare the actual bed configuration, room size and cancellation terms for your dates.')
const seaRoom = photo(india + 'hotel-booking-india/hotel-booking-india1.jpg', 'A room with a sea view', 'A hotel bed facing floor-to-ceiling windows and blue water', 'If a view matters to you, ask the hotel to confirm the room category in writing.')
const pool = photo(india + 'hotel-booking-india/hotel-booking-india3.jpg', 'Poolside and in-room facilities', 'A side-by-side view of an outdoor pool and a guest bedroom', 'Check whether the facilities you need are available during your stay.')
const booking = photo(india + 'india-travel-booking/india-travel-booking3.jpg', 'Reviewing travel arrangements', 'Hands at a laptop with a travel booking screen', 'Have your travel dates and reference number handy when asking about a booking.')
const train = photo(india + 'india-travel-booking/india-travel-booking2.jpg', 'A train through green hills', 'A passenger train curving around a forested hillside', 'Allow for the journey between the arrival station and your overnight base.')
const guideAtTaj = photo(india + 'india-travel-guide/india-travel-guide.jpg', 'A guided visit in Agra', 'A guide and two travellers looking toward the Taj Mahal', 'Ask a guide to shape the visit around the sites and stories you’re most interested in.')
const mapAtTaj = photo(india + 'india-travel-guide/india-travel-guide1.jpg', 'Planning an Agra visit', 'A traveller reading a folded map with the Taj Mahal behind her', 'Choose a small group of nearby sights and leave time to explore on foot between them.')
const guidedWalk = photo(india + 'india-travel-guide/india-travel-guide2.jpg', 'Exploring historic architecture with a guide', 'A guide and visitors talking in front of a series of stone arches', 'A local guide can put wall carvings, courtyards and historic streets into context.')
const pickup = photo(india + 'taxi-booking-india/taxi-booking-india.jpg', 'Airport pickups and local transfers', 'An illustration of a traveller with luggage beside a taxi and map pins', 'Share the terminal, arrival time and luggage count when arranging a pickup.')
const road = photo(india + 'taxi-booking-india/taxi-booking-india2.jpg', 'Planning a road transfer', 'A passenger coach travelling on an open highway', 'Allow time for breaks and onward connections on longer travel days.')
const trek = photo(india + 'adventure-activities-india/adventure-activities-india1.jpg', 'Walking a rocky forest trail', 'A hiker with a pack climbing over rocks beside running water', 'Match the trail length and terrain to the least experienced person in the group.')
const ski = photo(india + 'adventure-activities-india/adventure-activities-india2.jpg', 'A day on the snow', 'Skiers on a broad snow-covered slope below high peaks', 'Check weather, equipment and lesson options before committing to a winter activity.')

const nepal = photo(tours + 'kathmandu-tour/kathmandu-tour.jpg', 'Heritage architecture in the Kathmandu Valley', 'Brick and timber pagodas clustered around a temple square', 'Explore one cluster of temples and courtyards at a time to account for city traffic.')
const thailand = photo(generated + 'thailand.webp', 'Wat Arun, Bangkok', 'A long-tail boat on the Chao Phraya River in front of Wat Arun’s tall prang', 'Plan a riverside temple visit and a market outing before deciding where to go next in Thailand.', true)
const bhutan = photo(generated + 'bhutan.webp', 'Tiger’s Nest Monastery, Paro', 'A white monastery clinging to a cliff above a forested valley', 'Leave a day for the Paro outing, with time for the uphill walk and breaks along the way.', true)
const dubai = photo(generated + 'dubai.webp', 'An abra on Dubai Creek', 'A wooden passenger boat crossing the creek below low-rise buildings and wind towers', 'A creek crossing links old neighbourhoods and souks on either bank.', true)
const singapore = photo(generated + 'singapore.webp', 'Marina Bay, Singapore', 'Three waterfront towers with a rooftop deck reflected in Marina Bay', 'Plan an afternoon or evening around the waterfront and pair it with a meal in a nearby neighbourhood.', true)
const europe = photo(generated + 'europe.webp', 'A rail journey in the Swiss Alps', 'A red train crossing an arched stone viaduct above an evergreen valley', 'Compare rail connections before picking your overnight stops, especially on a multi-city trip.', true)
const sriLanka = photo(generated + 'sri-lanka.webp', 'Sigiriya, Sri Lanka', 'The flat-topped Sigiriya rock rising above a green forest canopy', 'Ask for time to visit the gardens and decide whether the climb suits your group.', true)

const indiaRoutes = [agraFort, hawa, houseboat, himachal]
const goldenTriangle = [indiaGate, amber, agraFort]
const coast = [goa, goaBay, beachDay]
const kerala = [houseboat, tea, canal]
const mountains = [himachal, himachalRiver, mountainFlight]
const travelBooking = [booking, train, room]
const adventure = [trek, mountainFlight, ski]
const heritage = [hawa, amber, agraFort, hampi]
const privateTravel = [guideAtTaj, guidedWalk, amber]
const luxury = [heritageStay, resort, seaRoom]

const statePhotos = {
  rajasthan: [hawa, mehrangarh, jaisalmer, dunes],
  'himachal-pradesh': mountains,
  'uttar-pradesh': [agraFort, varanasi, sarnath],
  uttarakhand: [uttarakhand, kedarnath, rishikesh, uttarakhandHills],
  kerala,
  karnataka: [hampi, virupaksha],
  'tamil-nadu': [shoreTemple, tamilTemple],
  'andhra-pradesh': [gandikota],
  bihar: [bodhGaya],
  sikkim: [sikkimLake, sikkimTown, gangtok],
  nagaland: [dzukou, nagaland],
  jharkhand: [jharkhand, jharkhandFalls],
  'west-bengal': [kolkata, bengal],
  goa: coast,
  maharashtra: [mumbai, sahyadri],
  gujarat: [unity],
  'madhya-pradesh': [khajuraho, sanchi, narmada],
}

const regionPhotos = {
  'north-india': [hawa, himachal, agraFort, rishikesh],
  'south-india': [houseboat, hampi, shoreTemple, gandikota],
  'east-india': [kolkata, bodhGaya, sikkimLake, jharkhand],
  'west-india': [goa, mumbai, unity],
  'central-india': statePhotos['madhya-pradesh'],
}

const localPhotos = {
  'rajasthan/jaisalmer': [jaisalmer, dunes],
  'rajasthan/jodhpur': [mehrangarh, hawa],
  'rajasthan/ranthambore': [tiger, hawa],
  'himachal-pradesh/manali': [himachal, himachalRiver, mountainFlight],
  'himachal-pradesh/hill-stations': mountains,
  'uttar-pradesh/varanasi': [varanasi, varanasiEvening, sarnath],
  'uttarakhand/rishikesh': [rishikesh, uttarakhand],
  'uttarakhand/kedarnath': [kedarnath, uttarakhand],
  'uttarakhand/hill-stations': [uttarakhandHills, uttarakhand],
  'uttarakhand/temples': [kedarnath, rishikesh],
  'kerala/hill-stations': [tea, canal],
  'kerala/beach-holidays': [beachDay, houseboat],
  'karnataka/hampi': statePhotos.karnataka,
  'bihar/bodh-gaya': [bodhGaya],
  'sikkim/gangtok': [gangtok, sikkimTown],
  'goa/palolem': [goaBay, beachDay],
  'goa/beach-holidays': coast,
  'west-bengal/kolkata': [kolkata, bengal],
  'maharashtra/mumbai': [mumbai, sahyadri],
  'maharashtra/hill-stations': [sahyadri, mumbai],
  'gujarat/statue-of-unity': [unity],
  'madhya-pradesh/sanchi': [sanchi, khajuraho],
  'madhya-pradesh/khajuraho': [khajuraho, sanchi],
}

const intentPhotos = {
  'beach-holidays': [beachDay],
  'wildlife-safaris': [tiger],
}

const routes = {
  '/about': [guidedWalk, hawa, heritageStay],
  '/contact': [mapAtTaj, booking],
  '/faq': [train, pickup, room],
  '/404': [himachalRiver],
  '/destinations-in-india': [amber, houseboat, goa, himachal],
  '/destinations/agra': [agraFort, guideAtTaj],
  '/destinations/agra/taj-mahal': [guideAtTaj, agraFort],
  '/destinations/agra/agra-fort': [agraFort, guideAtTaj],
  '/destinations/jaipur': [hawa, amber, cityPalace],
  '/destinations/jaipur/amber-fort': [amber, hawa, cityPalace],
  '/destinations/jaipur/city-palace': [cityPalace, hawa, amber],
  '/destinations/goa': coast,
  '/destinations/goa/north-goa': [goa, goaBay],
  '/destinations/goa/south-goa': [goaBay, beachDay],
  '/destinations/kashmir': [kashmir, srinagar, snow],
  '/destinations/kashmir/srinagar': [srinagar, kashmir, snow],
  '/destinations/kashmir/gulmarg': [snow, kashmir],
  '/destinations/kerala': kerala,
  '/destinations/kerala/munnar': [tea, canal],
  '/destinations/kerala/alleppey': [houseboat, canal],
  '/destinations/varanasi': localPhotos['uttar-pradesh/varanasi'],
  [homeHero.path]: [udaipur],
  '/states/rajasthan': statePhotos.rajasthan,
  '/india': indiaRoutes,
  '/india/states': [hawa, hampi, goa, varanasi],
  '/india/union-territories': [andaman, ladakh, indiaGate],
  '/places-to-visit-in-ladakh': [ladakh],
  '/india/uttar-pradesh': statePhotos['uttar-pradesh'],
  '/india/uttar-pradesh/agra': [agraFort, guideAtTaj],
  '/india/uttar-pradesh/agra/taj-mahal': [guideAtTaj, agraFort],
  '/india-tour-packages': indiaRoutes,
  '/india-travel-packages': [indiaGate, agraFort, houseboat, amber],
  '/india-tours-for-foreigners': [guideAtTaj, hawa, houseboat],
  '/best-tours-in-india': [amber, agraFort, houseboat, himachal],
  '/places-to-visit-in-india': [udaipur, hawa, houseboat, himachal],
  '/travel-booking-india': travelBooking,
  '/book-a-tour-in-india': travelBooking,
  '/hotel-booking-india': [room, seaRoom, pool],
  '/india-holiday-packages': [goa, houseboat, himachal, resort],
  '/private-tours-india': privateTravel,
  '/private-tours-in-india': [canal, guidedWalk, hawa],
  '/india-private-tours': [indiaGate, hawa, canal],
  '/india-private-driver-tours': [road, pickup, amber],
  '/india-travel-guide': [mapAtTaj, train, guidedWalk],
  '/india-guided-travel': [guidedWalk, guideAtTaj, hawa],
  '/customized-tour-packages': [mapAtTaj, amber, tea, houseboat],
  '/sightseeing-tours-india': [guidedWalk, amber, indiaGate],
  '/adventure-tours-india': adventure,
  '/india-adventure-holidays': [mountainFlight, trek, ski],
  '/luxury-tours-india': [resort, heritageStay, seaRoom],
  '/india-luxury-tours': luxury,
  '/family-tour-packages-india': [houseboat, amber, room],
  '/taxi-booking-india': [pickup, road],
  '/things-to-do-in-india': [houseboat, rishikesh, hawa, agraFort],
  '/india-cultural-tours': [hawa, varanasi, tamilTemple, nagaland],
  '/india-heritage-tours': heritage,
  '/india-wildlife-safari': [tiger],
  '/india-spiritual-tours': [varanasi, bodhGaya, kedarnath],
  '/packages/category/honeymoon': [goaBay, canal, seaRoom],
  '/packages/category/budget': [train, room, guideAtTaj],
  '/golden-triangle-tour': goldenTriangle,
  '/golden-triangle-tour-india': goldenTriangle,
  '/taj-mahal-tour-booking': [guideAtTaj, agraFort],
  '/tour-packages/golden-triangle': goldenTriangle,
  '/tour-packages/rajasthan-tour': [hawa, mehrangarh, amber],
  '/tour-packages/varanasi-tour': localPhotos['uttar-pradesh/varanasi'],
  '/tour-packages/manali-volvo-package': [himachalRiver, road, mountainFlight],
  '/tour-packages/uttarakhand': [uttarakhand, rishikesh, uttarakhandHills],
  '/tour-packages/jaipur': [amber, hawa, cityPalace],
  '/tour-packages/kashmir': [srinagar, kashmir, snow],
  '/tour-packages/andaman': [andaman],
  '/tour-packages/nepal-kathmandu': [nepal],
  '/tour-packages/sri-lanka-5d-4n': [sriLanka],
  '/international-tours': [thailand, nepal, singapore, europe],
  '/international-tours/thailand': [thailand],
  '/international-tours/nepal': [nepal],
  '/international-tours/bhutan': [bhutan],
  '/international-tours/dubai': [dubai],
  '/international-tours/singapore': [singapore],
  '/international-tours/europe': [europe],
  '/buddhist-tours-in-india': [bodhGaya, sarnath, sanchi],
  '/online-payment': [booking],
}

function getDestinationPhotos(path) {
  const [, directory, state, topic] = path.split('/')
  if (directory !== 'destinations-in-india') return []
  if (state === 'regions') return regionPhotos[topic] ?? []

  const local = statePhotos[state] ?? []
  const themed = intentPhotos[topic] ?? []
  return localPhotos[state + '/' + topic] ?? [...new Set([...themed, ...local])].slice(0, 4)
}

export function getTravelPhotography(path, { city = false } = {}) {
  const [hero, ...gallery] = (routes[path] ?? getDestinationPhotos(path)).map(({ file, ...image }) => ({
    ...image,
    file,
    src: file.startsWith('/') ? file : getAssetByPath(file),
  })).filter(({ src }) => src)
  const regionalPreview = city && !localPhotos[path.split('/').slice(2).join('/')]
  return {
    hero: hero && regionalPreview ? { ...hero, context: 'Regional travel context' } : hero,
    gallery,
  }
}
