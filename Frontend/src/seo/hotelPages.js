export const hotelBookingPath = '/hotel-booking-india'
const directoryPath = '/hotels-in-india'
const luxuryPath = '/luxury-hotels-in-india'
const budgetPath = '/budget-hotels-in-india'
const heritagePath = '/heritage-hotels-in-rajasthan'
const guidePath = '/travel-guides/hotel-booking-india'

export const hotelCategories = {
  budget: 'Budget', luxury: 'Luxury', heritage: 'Heritage', boutique: 'Boutique', resort: 'Resort',
  family: 'Family', airport: 'Airport', city: 'City hotel',
}
export const hotelAmenities = {
  wifi: 'Wi-Fi', pool: 'Pool', restaurant: 'Restaurant', spa: 'Spa', parking: 'Parking',
  gym: 'Gym', 'airport-transfer': 'Airport transfer', 'accessible-rooms': 'Accessible rooms',
}
export const hotelDetailPath = (slug) => '/hotels/' + slug
export const isHotelPage = (page) => page?.pageType?.startsWith('hotel-')

const destinations = [
  {
    market: 'delhi', name: 'Delhi', subtitle: 'Airport and central stays', guide: '/destinations/delhi',
    photoPath: '/golden-triangle-tour-india',
    intro: 'An overnight near Delhi airport and three days of sightseeing call for different hotels. Choose Aerocity for a flight connection or a central base if your plans revolve around markets, museums and Old Delhi.',
    areas: [
      ['Aerocity', 'Check your flight terminal and pickup time before booking an airport hotel. If you need a room before standard check-in, ask for a day-use rate or an extra night.'],
      ['Connaught Place and around New Delhi station', 'Compare actual entrances and metro access for a short city stay. A hotel that looks close to the station can still require crossing to the other side of the tracks.'],
      ['South Delhi', 'Consider a quieter base if your route includes the Qutub complex and southern neighbourhoods. Check the ride to Old Delhi at the time you expect to travel.'],
    ],
    attractions: ['India Gate', 'Humayun’s Tomb', 'Chandni Chowk and the Red Fort'],
    faq: ['Where should I stay after a late international arrival?', 'Aerocity is convenient if you are flying onward. If you are staying several nights, ask a central hotel to confirm late check-in and let your sightseeing route decide.'],
    links: ['/golden-triangle-tour-india', '/hotels-in-agra', '/hotels-in-jaipur'],
  },
  {
    market: 'agra', name: 'Agra', subtitle: 'Stays near the Taj Mahal', guide: '/destinations/agra',
    photoPath: '/destinations/agra/taj-mahal',
    intro: 'If the Taj Mahal is your first stop of the day, compare hotels by the walking route to the gate you intend to use. Tajganj, East Gate Road and Fatehabad Road suit different budgets and transfer plans.',
    areas: [
      ['Taj East Gate Road', 'A convenient base for an early visit. Ask the hotel which part of the approach you can cover on foot, where a car can drop you, and which room category has the advertised view.'],
      ['Tajganj', 'Small stays put you close to the lanes around the monument. Check the entrance, luggage access and whether rooms facing the street are quiet enough for your group.'],
      ['Fatehabad Road', 'Consider a larger hotel here for parking or a group pickup. Allow extra time to reach the gate and check your onward train’s departure station.'],
    ],
    attractions: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh across the Yamuna'],
    faq: ['Do I need a Taj-view room to visit at sunrise?', 'A view and convenient gate access are separate features. Compare the walking route and verify current monument hours before paying extra for a particular room.'],
    links: ['/destinations/agra/taj-mahal', '/taj-mahal-tour-booking', '/hotels-in-delhi', '/hotels-in-jaipur'],
  },
  {
    market: 'jaipur', name: 'Jaipur', subtitle: 'Walled city and heritage stays', guide: '/destinations/jaipur',
    photoPath: '/destinations/jaipur',
    intro: 'Choose a Jaipur hotel by how you want to divide your time between the walled city and Amber. A haveli near the bazaars makes morning walks easy, while Civil Lines and Bani Park suit travellers who want straightforward road or rail access.',
    areas: [
      ['Walled city', 'Stay close to City Palace and the markets if you like going out on foot. Ask about stairs, street noise and the nearest place a taxi can stop.'],
      ['Civil Lines and Bani Park', 'Compare garden properties and practical city hotels. These areas suit itineraries with day trips, train transfers or breaks between guided visits.'],
      ['Amber side of Jaipur', 'Choose this side if you want more time around Amber and the hills. Budget road time for evenings in the old city.'],
    ],
    attractions: ['Hawa Mahal', 'City Palace and Jantar Mantar', 'Amber Fort'],
    faq: ['Is a heritage hotel a good choice for families?', 'It can be if the layout works for your group. Ask about connecting rooms, lifts, guardrails and any pool rules before choosing a converted haveli or palace.'],
    links: ['/destinations/jaipur/amber-fort', heritagePath, '/hotels-in-jodhpur', '/hotels-in-udaipur'],
  },
  {
    market: 'varanasi', name: 'Varanasi', subtitle: 'Ghat-side stays and road access', guide: '/destinations-in-india/uttar-pradesh/varanasi',
    photoPath: '/destinations/varanasi',
    intro: 'The best Varanasi base depends on how much walking you want to do in the lanes by the Ganga. A ghat-side property puts you near river life. A road-accessible hotel can make arrival with luggage and a day trip to Sarnath easier.',
    areas: [
      ['Old city and central ghats', 'Ask for the precise luggage handover point and count the stairs from the riverside or road. A river-facing room and easy access are different things.'],
      ['Assi', 'Compare stays within walking reach of Assi Ghat if you want a morning by the river, cafés and a southern base for your walks.'],
      ['Cantonment', 'Look here for larger hotels and vehicle pickups. Group riverfront stops into one outing so you spend less time returning to the hotel.'],
    ],
    attractions: ['Dashashwamedh Ghat', 'Assi Ghat', 'Dhamek Stupa at Sarnath'],
    faq: ['Can a taxi drop me at a hotel on the ghats?', 'Ask the hotel for written directions. The last stretch may be on foot or by boat and can change with river conditions and local access restrictions.'],
    links: ['/buddhist-tours-in-india', '/destinations/sarnath', '/hotels-in-ayodhya', '/hotels-in-lucknow'],
  },
  {
    market: 'lucknow', name: 'Lucknow', subtitle: 'Old-city sightseeing and Charbagh', guide: '/destinations-in-india/uttar-pradesh/lucknow',
    photoPath: '/hotel-booking-india',
    intro: 'Choose your Lucknow hotel around the outing you want to do most. Hazratganj makes a central base for shopping and restaurants, while Gomti Nagar and Charbagh can suit business appointments and rail departures respectively.',
    areas: [
      ['Hazratganj', 'A central option if you want to be out in the evening and set aside a morning for the monuments. Check how far you will walk between the hotel and the places you plan to visit.'],
      ['Gomti Nagar', 'Stay close to your meeting venue or the neighbourhood where your group is based. Put the Imambara and old-city food stops on one side of your itinerary to avoid repeat crossings.'],
      ['Charbagh', 'For an early train, check which station entrance and platform approach your service uses. Confirm that the property can provide transport before breakfast if needed.'],
    ],
    attractions: ['Bara Imambara', 'Rumi Darwaza', 'Hazratganj'],
    faq: ['Where is a practical stop between Delhi and Ayodhya?', 'If your Lucknow stop is only overnight, choose your hotel around the station or road you will use next. Add a central night if you want time for an Awadhi food or architecture walk.'],
    links: ['/hotels-in-ayodhya', '/hotels-in-varanasi'],
  },
  {
    market: 'mumbai', name: 'Mumbai', subtitle: 'Colaba or an airport base', guide: '/destinations-in-india/maharashtra/mumbai',
    photoPath: '/destinations-in-india/maharashtra/mumbai',
    intro: 'Pick a Mumbai hotel on the same side of the city as your priority plans. Colaba and Fort put south Mumbai’s museums and waterfront within reach. Andheri East is more practical for many airport and suburban appointments.',
    areas: [
      ['Colaba and Fort', 'Choose this area for walks around the Gateway of India, museums and markets. Check whether your hotel can store luggage if you have an evening departure.'],
      ['Bandra', 'Use it as a base for a suburban stay with cafés and waterfront walks. Map the full ride if your plans also include south Mumbai each day.'],
      ['Andheri East and the airport', 'Check your departure terminal and whether a transfer runs at your hour. If you have a layover, ask the property for check-in and checkout terms that fit it.'],
    ],
    attractions: ['Gateway of India', 'Chhatrapati Shivaji Maharaj Terminus', 'Bandra’s waterfront'],
    faq: ['Should I stay near the airport for a two-night visit?', 'Stay there if your schedule revolves around a flight or a nearby meeting. For a heritage visit, an extra airport transfer may cost less time than two days of journeys into the centre.'],
    links: ['/hotels-in-goa', '/hotels-in-delhi'],
  },
  {
    market: 'goa', name: 'Goa', subtitle: 'Beach resorts and Panaji hotels', guide: '/destinations/goa',
    photoPath: '/destinations/goa',
    intro: 'Start with the stretch of coast you want to enjoy most. North Goa suits beach days with restaurants and evening activity, South Goa has slower resort stays, and Panaji works for heritage walks and an outing to Old Goa.',
    areas: [
      ['North Goa', 'Compare the road or path to the beach, parking and nighttime noise. A property near restaurants can be more convenient for a group than one with a larger room farther inland.'],
      ['South Goa', 'Beach resorts suit days spent mostly in one place. Ask how you reach the sand and whether your group will need a car for meals or beaches away from the property.'],
      ['Panaji', 'A compact base for Fontainhas and outings to Old Goa. Choose a beach hotel for part of the trip if morning swims are a priority.'],
    ],
    attractions: ['Fontainhas', 'Basilica of Bom Jesus in Old Goa', 'Palolem and the southern beaches'],
    faq: ['Which airport is closer to my hotel?', 'Check the property against Dabolim (GOI) and Manohar International Airport (GOX) before booking flights. The better transfer depends on the beach or town you choose.'],
    links: ['/destinations/goa/north-goa', '/destinations/goa/south-goa', '/hotels-in-kerala'],
  },
  {
    market: 'kerala', name: 'Kerala', subtitle: 'Backwater, hill and beach stays', guide: '/destinations/kerala',
    photoPath: '/destinations/kerala',
    intro: 'Spend a night near the experiences you want time for. Use Kochi for heritage walks, Kumarakom or Alappuzha for the backwaters, and Munnar for tea-country mornings. Add a coast stay if you have time between transfers.',
    areas: [
      ['Kumarakom and Alappuzha', 'A land-based resort gives you time at the shore and the option of a short cruise. For a boat-access-only property or an overnight houseboat, confirm the jetty, meal plan and luggage handover.'],
      ['Munnar', 'A valley or plantation stay can be well outside the town centre. Ask how far your driver can reach after rain and whether the road to the hotel fits your day’s route.'],
      ['Fort Kochi and Varkala', 'Fort Kochi suits heritage walks and cafés. Varkala’s cliff and beach suit a coast stay. Check the steps to the sand and allow a separate transfer between the two.'],
    ],
    attractions: ['Fort Kochi', 'Vembanad Lake and the backwaters', 'Munnar’s tea country'],
    faq: ['How should I compare backwater resorts?', 'Check the last leg of the arrival, the setting of the actual room, boat schedules, and how meals work if the property is far from town.'],
    links: ['/destinations/kerala/munnar', '/destinations/kerala/alleppey', '/hotels-in-goa'],
  },
  {
    market: 'udaipur', name: 'Udaipur', subtitle: 'Lake Pichola and palace stays', guide: '/destinations-in-india/rajasthan/udaipur',
    photoPath: '/destinations-in-india/rajasthan/udaipur',
    intro: 'Decide whether you want to walk through Udaipur’s old city or spend more of the holiday near the water. Compare a lakeside address, a lake-view room and an island hotel separately. Each has a different arrival and daily routine.',
    areas: [
      ['Old city and Lal Ghat', 'Stay near City Palace and Jagdish Temple if you want to explore on foot. Check lane width, stairs and rooftop access before booking.'],
      ['Lake Pichola and its islands', 'Ask about the view from the exact room and where the transfer begins. At an island property, share your arrival time and confirm how the hotel handles luggage.'],
      ['Fateh Sagar side', 'Choose this side for broader roads and evening lakeside outings. Allow transport time on any day when your itinerary focuses on the old city.'],
    ],
    attractions: ['City Palace', 'Jagdish Temple and the old city', 'Saheliyon Ki Bari'],
    faq: ['Does every lake hotel have a lake-view room?', 'Ask the property to identify the room type and orientation in writing. The view from a lobby, restaurant or gallery photo may differ from the view in your room.'],
    links: [heritagePath, '/hotels-in-jaipur', '/hotels-in-jodhpur'],
  },
  {
    market: 'jodhpur', name: 'Jodhpur', subtitle: 'Blue City havelis and fort visits', guide: '/destinations-in-india/rajasthan/jodhpur',
    photoPath: '/destinations-in-india/rajasthan/jodhpur',
    intro: 'Choose an old-city haveli if you want to walk through Jodhpur’s market lanes and see the fort skyline. For a driver-led Rajasthan itinerary, a hotel with direct vehicle access may be easier between touring days.',
    areas: [
      ['Clock Tower and the stepwell', 'Base yourself near the markets for early walks and evening meals. Confirm the exact pickup point for arrival and for a drive to Mehrangarh.'],
      ['Fort-side lanes', 'Compare rooftop views with stairs and luggage access. If someone in the group needs handrails or street-level access, confirm the route from door to room.'],
      ['Outside the old city', 'Look for direct road access if you are leaving early for Udaipur or Jaisalmer. Give the old city a full outing and arrange a return pickup.'],
    ],
    attractions: ['Mehrangarh Fort', 'Jaswant Thada', 'Toorji Ka Jhalra and Sardar Market'],
    faq: ['Where should I stay on a Jaipur–Jodhpur–Udaipur route?', 'Use the old city for a two-night visit with time on foot. A road-accessible hotel is easier if Jodhpur is an overnight stop between long drives.'],
    links: [heritagePath, '/hotels-in-udaipur', '/hotels-in-jaipur'],
  },
  {
    market: 'rishikesh', name: 'Rishikesh', subtitle: 'Yoga, river and foothill stays', guide: '/destinations-in-india/uttarakhand/rishikesh',
    photoPath: '/destinations-in-india/uttarakhand/rishikesh',
    intro: 'A Tapovan hotel, a retreat near the ashrams and a stay around Triveni Ghat put you in different parts of the river town. Choose the neighbourhood on the same side of the river as the activities you want to do most.',
    areas: [
      ['Tapovan', 'Compare walking gradients and traffic around the hotel. For early yoga sessions, ask how long the approach actually takes on foot.'],
      ['Swarg Ashram area', 'Consider this side for ashram visits and quieter walks. Confirm the current vehicle approach and luggage plan with your property.'],
      ['Triveni Ghat and the town centre', 'A central option for riverfront rituals and onward rail connections. Check the road back to your hotel if you plan to stay until the evening.'],
    ],
    attractions: ['Triveni Ghat', 'Swarg Ashram area', 'The suspension bridge neighbourhoods'],
    faq: ['Which hotels are suitable for a wellness stay?', 'Compare programme hours, teacher-led sessions and meal inclusions. Check the walk to separate yoga venues if the hotel itself offers accommodation only.'],
    links: ['/india-spiritual-tours', '/hotels-in-delhi', '/hotels-in-manali'],
  },
  {
    market: 'amritsar', name: 'Amritsar', subtitle: 'Golden Temple and rail connections', guide: '/destinations-in-india/regions/north-india',
    photoPath: '/hotel-booking-india',
    intro: 'Stay near the Golden Temple for a pre-breakfast visit on foot. Choose a hotel nearer the station or Grand Trunk Road when luggage, early trains or vehicle pickups matter more to the itinerary.',
    areas: [
      ['Heritage Street and the old city', 'A practical base for the Golden Temple and Jallianwala Bagh if you plan to walk. Ask how close a taxi can stop and where your hotel meets arriving guests.'],
      ['Station and Civil Lines', 'Compare the route to Amritsar Junction before booking an early train. This side of the city leaves room for larger hotels and road pickups.'],
      ['Grand Trunk Road', 'Choose a road-accessible hotel for group transfers, and arrange a drop-off for the temple district on a separate outing.'],
    ],
    attractions: ['Golden Temple', 'Jallianwala Bagh', 'Partition Museum'],
    faq: ['Is a hotel close to the Golden Temple best for a short stay?', 'It is often convenient when the temple is your main stop and you can walk the final lanes. If you are travelling with heavy luggage, check the hotel’s pickup point first.'],
    links: ['/india-cultural-tours', '/hotels-in-delhi'],
  },
  {
    market: 'ayodhya', name: 'Ayodhya', subtitle: 'Temple-area hotels and Faizabad', guide: '/destinations-in-india/uttar-pradesh/ayodhya',
    photoPath: '/hotel-booking-india',
    intro: 'Choose an Ayodhya stay around your Ram Mandir visit and your arrival point. A temple-area hotel can reduce local trips, while Civil Lines on the Faizabad side can simplify parking and airport transfers.',
    areas: [
      ['Ram Mandir and Ram Path', 'Compare the real walking route and ask the property how the approach changes during busy pilgrimage days. Plan a little extra time for security and queues.'],
      ['Saryu riverfront', 'Look here if a riverfront walk or evening visit is central to your plans. Ask the hotel about the safest lit walking route and the road pickup point.'],
      ['Faizabad and Civil Lines', 'A useful base for travellers with a driver or an airport transfer. Check your railway station name and arrange the temple transfer separately.'],
    ],
    attractions: ['Ram Mandir', 'Hanuman Garhi', 'Saryu riverfront'],
    faq: ['How can I shorten the walk for someone who needs step-free access?', 'Contact the hotel and the official visitor service with the exact approach you are considering. Ask about door-to-door access, accessible rooms and the latest drop-off arrangements.'],
    links: ['/india-spiritual-tours', '/hotels-in-lucknow', '/hotels-in-varanasi'],
  },
  {
    market: 'srinagar', name: 'Srinagar', subtitle: 'Dal Lake, houseboats and city stays', guide: '/destinations/kashmir/srinagar',
    photoPath: '/destinations/kashmir/srinagar',
    intro: 'In Srinagar, decide how much of your stay you want to spend around Dal Lake. A houseboat experience can involve a separate boat transfer, while a road-accessible hotel is often more convenient for day trips or an early flight.',
    areas: [
      ['Dal Lake and Boulevard Road', 'Check the exact ghat number and the last leg to the door. A road-facing hotel and a floating stay can have the same broad address.'],
      ['Nigeen Lake', 'Compare transfer arrangements for a quieter lake base. Ask about heating, hot water and how the boat works outside the main arrival hours.'],
      ['City and hill hotels', 'Choose direct vehicle access if your driver is picking you up several mornings. For winter stays, confirm road conditions and what heating is available in the room.'],
    ],
    attractions: ['Dal Lake', 'Nishat Bagh and Shalimar Bagh', 'Srinagar’s old-city lanes'],
    faq: ['Should I stay all nights on a houseboat?', 'Consider splitting a lake night and a road-accessible hotel if your route includes early starts or luggage-heavy transfers. Confirm transfer hours before you reserve.'],
    links: ['/tour-packages/kashmir', '/hotels-in-delhi', '/hotels-in-manali'],
  },
  {
    market: 'manali', name: 'Manali', subtitle: 'Old Manali and valley resorts', guide: '/destinations-in-india/himachal-pradesh/manali',
    photoPath: '/destinations-in-india/himachal-pradesh/manali',
    intro: 'Old Manali, the Mall Road area and the Prini side of the valley offer different kinds of stays. Choose direct coach or vehicle access if you arrive with luggage, or a quieter base if your holiday is centred on the valley.',
    areas: [
      ['Old Manali', 'Compare the uphill route to the property if you want to walk to meals. Ask about road width and where a taxi can turn or unload bags.'],
      ['Mall Road and town', 'A convenient base for markets and connecting with your coach or driver. Confirm the nearest vehicle access and your reserved pickup point.'],
      ['Prini and the Naggar Road side', 'A useful base for a resort stay with time away from town. Ask about heating during your travel dates and leave room for weather-related delays.'],
    ],
    attractions: ['Hadimba Temple', 'Old Manali', 'Solang Valley'],
    faq: ['What should I check before booking a winter hotel?', 'Ask which rooms have reliable heating and how vehicle access changes in snow. Confirm the cancellation terms if your road journey is delayed.'],
    links: ['/tour-packages/manali-volvo-package', '/hotels-in-delhi', '/hotels-in-rishikesh'],
  },
]

export const hotelMarkets = destinations.map(({ market, name }) => ({ market, name }))
const cityPath = (market) => '/hotels-in-' + market
const hotelTopics = [directoryPath, luxuryPath, budgetPath, heritagePath, guidePath]
const hotelTravelLinks = ['/india-tour-packages', '/destinations-in-india', '/india-travel-guide',
  '/buddhist-tours-in-india', '/india-private-tours', '/travel-booking-india', '/online-payment']
const examples = (...markets) => markets.map(cityPath)

const topicPages = [
  {
    path: hotelBookingPath, title: 'Hotel Booking in India', seoTitle: 'Hotel Booking in India | Compare Hotels and Request a Stay',
    description: 'Send a hotel booking enquiry in India with your contact details and hotel address. Explore destination guides and let Royal Yatri follow up about your stay.',
    intro: 'Share the hotel address and your contact details to ask Royal Yatri about your stay. Explore destination guides to plan your route, neighbourhood and arrival.',
    sections: [
      ['Start with your arrival and departure', 'Use your terminal or railway station to plan short transit stays. For longer visits, choose the neighbourhood where you will spend the most time, then check the route from the hotel to the places you have in mind.'],
      ['Compare the room and the total price', 'Ask which room type, meal plan and taxes are included. Families should give the ages of children and confirm beds, occupancy and connecting-room arrangements directly.'],
      ['Choose a hotel category', 'Compare official 3-, 4- and 5-star classifications alongside the features you will use. For a boutique stay, ask about reception hours and lifts. If you are travelling as a couple, confirm the property’s guest and identification requirements directly.'],
    ],
    faqs: [['Can I reserve a hotel here?', 'Send your contact details and hotel address through the enquiry form. Our team will follow up. For a direct reservation, use the official property website.']],
    links: [...hotelTopics, ...hotelTravelLinks],
  },
  {
    path: directoryPath, title: 'Hotels in India', seoTitle: 'Hotels in India | Where to Stay by Destination',
    description: 'Explore where to stay in India, from Golden Triangle city hotels to Goa beaches and Kerala backwaters. Browse properties and neighbourhood guides by destination.',
    intro: 'The best place to stay is the one that fits your day. Start with the region, then narrow your search to the part of town, shoreline or valley where you want to wake up.',
    sections: [
      ['A first trip through the Golden Triangle', 'Start near the sights in Delhi if you have several days, move to a gate-side stay for an early visit to the Taj Mahal, then spend time around the old city or Civil Lines in Jaipur.'],
      ['A slower coastal holiday', 'Choose Goa when beach access shapes most of your day. In Kerala, divide time between the backwaters, the coast and the hills if the transfer days fit your schedule.'],
      ['A pilgrimage route', 'Compare vehicle access and walking distances in Ayodhya, Varanasi and Amritsar. Ask the property to describe the entrance and luggage handover before deciding on an old-city address.'],
    ],
    faqs: [['What kind of hotel works for a first trip to India?', 'Start with reliable arrival arrangements and a location near your plans. Then compare the exact room, payment terms, breakfast and how the property handles late arrivals.']],
    links: [hotelBookingPath, luxuryPath, budgetPath, guidePath, '/destinations-in-india'],
  },
  {
    path: luxuryPath, title: 'Luxury Hotels in India', seoTitle: 'Luxury Hotels in India | Palace Hotels and Resorts',
    description: 'Compare luxury hotels in India, from Rajasthan palace stays and Mumbai landmark hotels to beachfront resorts in Goa. Check room views, spa access and transfers.',
    intro: 'Give a special stay enough time to enjoy it. A palace hotel can add history to a city itinerary, while a beach or lake resort makes sense when you want a full day at the property.',
    sections: [
      ['Choose a setting', 'Look for a heritage hotel in Rajasthan if you want architecture and courtyards. Choose Goa for a beach resort, or think about Agra if a room view or early Taj Mahal visit is central to the trip.'],
      ['Ask about the exact room', 'A property may feature a suite in its main photos. Confirm the room category, outlook, bedding and any accessibility features before comparing two rates.'],
      ['Compare the inclusions', 'Find out whether airport transfers, breakfast, boat crossings or activities are included. If you are staying for an occasion, ask what needs to be arranged ahead of arrival.'],
    ],
    faqs: [['Does luxury mean the same thing as a 5-star classification?', 'Luxury describes the type of stay. For an official star classification, check the named authority and current certificate separately.']],
    search: { category: 'luxury' }, links: [hotelBookingPath, heritagePath, ...examples('agra', 'udaipur', 'goa'), '/india-luxury-tours'],
  },
  {
    path: budgetPath, title: 'Budget Hotels in India', seoTitle: 'Budget Hotels in India | Affordable Stays and Cost Guide',
    description: 'Compare budget hotels in India for local and international travellers. Plan around transport, room amenities, taxes and cancellation before booking.',
    intro: 'A convenient low-cost hotel can save time as well as money. Compare what the room covers and how much you will spend getting to the places on your itinerary.',
    sections: [
      ['Compare the cost of the whole stay', 'Add taxes, a ride from the airport and breakfast if it is separate. A slightly higher room rate near a station or the places you plan to visit can bring the whole trip cost down.'],
      ['Check the basics', 'Ask whether hot water, air conditioning or heating and Wi-Fi are available in your room. Confirm the bathroom arrangement, late desk hours and final walking route from the street.'],
      ['Prepare for an international arrival', 'Check the property’s guest ID requirements, card acceptance and late check-in process. Save its address and telephone number where you can access them offline.'],
    ],
    faqs: [['Should I book the cheapest non-refundable rate?', 'Compare the savings with the risk of a flight or train delay. Pay attention to the cancellation deadline, time zone and policy for a late arrival.']],
    search: { category: 'budget' }, links: [hotelBookingPath, guidePath, ...examples('lucknow', 'jaipur', 'mumbai'), '/india-travel-guide'],
  },
  {
    path: heritagePath, title: 'Heritage Hotels in Rajasthan', seoTitle: 'Heritage Hotels in Rajasthan | Jaipur, Jodhpur and Udaipur',
    description: 'Compare palace hotels, havelis and boutique heritage stays in Rajasthan. Plan hotel access, room layouts and transfers in Jaipur, Jodhpur and Udaipur.',
    intro: 'Choose a palace stay for its grounds and architecture, a haveli for mornings in the old lanes, or a lake property to slow down an itinerary. These settings affect your arrival, luggage and room layout.',
    sections: [
      ['Jaipur’s palaces and gardens', 'Consider a property in Civil Lines for space between sightseeing days. In the walled city, look for a smaller haveli if markets and palace museums are the focus.'],
      ['Jodhpur’s old-city havelis', 'A room by the old lanes puts you close to the stepwell and markets. Check whether your driver can reach the door and how many stairs lead to the rooms.'],
      ['Udaipur’s lake hotels', 'Ask whether you are booking a lake-view room, a lakeside address or an island stay. For the last option, confirm boat hours before making flight or train plans.'],
    ],
    faqs: [['How can I check accessibility at a converted palace?', 'Ask for the route from the street to the bedroom and dining room. An old building may have several short flights of stairs between spaces even when part of it is accessible.']],
    search: { category: 'heritage', location: 'Rajasthan' }, photoPath: '/destinations/jaipur',
    links: [luxuryPath, ...examples('jaipur', 'jodhpur', 'udaipur'), '/tour-packages/rajasthan-tour'],
  },
  {
    path: guidePath, title: 'India Hotel Booking Guide for International Travellers',
    seoTitle: 'India Hotel Booking Guide for International Travellers',
    description: 'Plan accommodation for an international trip to India. Check arrival times, property ID requirements, INR totals, room arrangements and cancellation terms.',
    intro: 'Book your first night around the time you land, then match each later stay to the part of the journey that matters most. These are the questions to settle before you pay for accommodation.',
    sections: [
      ['Get the arrival date right', 'Use the calendar date in India. If you land before dawn and want immediate access to a room, ask whether to book the previous night and record a late arrival. Save the official confirmation and pickup point offline.'],
      ['Confirm what the property asks for', 'Ask which identification and travel documents the property needs at check-in. Share sensitive documents only through a channel confirmed directly with the property. Families should confirm the ages and bedding used in the room quote.'],
      ['Compare INR totals', 'Ask for an itemised total in INR that includes compulsory charges. If you pay with a card issued in the US, UK, Canada, Australia, Germany, France, the UAE or Singapore, check what your card provider charges for a foreign-currency purchase.'],
      ['Match your hotel to the route', 'A station hotel can make an early train easier. For several sightseeing days, compare the usual vehicle approach and a walkable base. Confirm the cancellation time, time zone and how deposits are returned.'],
    ],
    faqs: [['How should I confirm a hotel booked directly?', 'Keep the confirmation from the property with the guest names, dates, room type, total and contact details. Confirm the after-hours arrival instructions separately if needed.']],
    links: [hotelBookingPath, directoryPath, budgetPath, ...examples('delhi', 'agra', 'jaipur'), '/india-tours-for-foreigners'],
    article: true,
  },
]

export const hotelEditorialPages = [
  ...topicPages,
  ...destinations.map(({ market, name, subtitle, guide, photoPath, intro, areas, attractions, faq, links }) => ({
    path: cityPath(market), title: 'Hotels in ' + name, seoTitle: 'Hotels in ' + name + ' | ' + subtitle,
    description: 'Find hotels in ' + name + ' and compare neighbourhoods, facilities and access. Plan a stay near ' +
      attractions[0] + ' or choose a base for your onward journey.',
    intro, photoPath, sections: areas, attractions, faqs: [faq], search: { market },
    links: [guide, ...links, directoryPath, guidePath],
  })),
].map((page) => ({
  ...page,
  pageType: page.article ? 'hotel-guide' : 'hotel-directory',
  parentPath: page.path === hotelBookingPath ? undefined : page.search?.market ? directoryPath : hotelBookingPath,
  photoPath: page.photoPath ?? hotelBookingPath,
}))

export const hotelLinksForTravelPage = new Map([
  ...destinations.map(({ market, guide }) => [guide, [cityPath(market)]]),
  ['/india-tour-packages', [hotelBookingPath]],
  ['/destinations-in-india', [directoryPath]],
  ['/india-travel-guide', [guidePath]],
  ['/buddhist-tours-in-india', [cityPath('varanasi')]],
  ['/india-private-tours', [hotelBookingPath]],
  ['/destinations/agra/taj-mahal', [cityPath('agra')]],
  ['/destinations-in-india/rajasthan', [heritagePath]],
  ['/travel-guides', [guidePath]],
])

export function hotelPropertyPages(hotels) {
  return hotels.map((hotel) => {
    const destination = destinations.find(({ market }) => market === hotel.market)
    if (!destination) throw new Error('Unknown hotel market for ' + hotel.slug + ': ' + hotel.market)
    return {
      path: hotelDetailPath(hotel.slug), title: hotel.name, seoTitle: hotel.name + ' | ' + hotel.city + ' Hotel',
      description: hotel.description, intro: hotel.description, parentPath: cityPath(hotel.market),
      pageType: 'hotel-property', hotel, photoPath: destination.photoPath,
      links: [cityPath(hotel.market), destination.guide, guidePath],
    }
  })
}
