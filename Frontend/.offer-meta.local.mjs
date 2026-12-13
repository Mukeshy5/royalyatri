import { readFile, writeFile } from 'node:fs/promises'

const titles = {
  '/uttarakhand-tour-packages': 'Uttarakhand Tour Packages by Route and Season',
  '/andaman-tour-packages': 'Andaman Tour Packages for Island Holidays',
  '/tamil-nadu-tour-packages': 'Tamil Nadu Temple and Heritage Tour Packages',
  '/andhra-pradesh-tour-packages': 'Andhra Pradesh Tour Packages and Temple Tours',
  '/bihar-tour-packages': 'Bihar Tour Packages and Buddhist Circuits',
  '/sikkim-tour-packages': 'Sikkim Tour Packages for Gangtok and Pelling',
  '/nagaland-tour-packages': 'Nagaland Tour Packages for Culture and Hills',
  '/jharkhand-tour-packages': 'Jharkhand Tour Packages and Deoghar Pilgrimage',
  '/west-bengal-tour-packages': 'West Bengal Tour Packages and Itineraries',
  '/maharashtra-tour-packages': 'Maharashtra Tour Packages and Temple Routes',
  '/gujarat-tour-packages': 'Gujarat Tour Packages for Dwarka and Kutch',
  '/madhya-pradesh-tour-packages': 'Madhya Pradesh Heritage and Wildlife Tours',
  '/vrindavan-tour-packages': 'Vrindavan Tour Packages from Delhi',
  '/pushkar-tour-packages': 'Pushkar Tour Packages and Brahma Temple',
  '/amritsar-tour-packages': 'Amritsar Tour Packages for Temple and Border',
  '/dwarka-tour-packages': 'Dwarka Tour Packages for Bet Dwarka and Somnath',
  '/tirupati-tour-packages': 'Tirupati Balaji Tour Packages and Darshan',
  '/haridwar-tour-packages': 'Haridwar Tour Packages for Ganga Aarti',
  '/kedarnath-tour-packages': 'Kedarnath Yatra Packages and Trek Planning',
  '/puri-tour-packages': 'Puri Tour Packages for Jagannath and Konark',
  '/rameshwaram-tour-packages': 'Rameshwaram Tour Packages and Temple Tours',
  '/ayodhya-tour-packages': 'Ayodhya Tour Packages for Ram Mandir',
  '/honeymoon-tour-packages': 'India Honeymoon Tour Packages and Stays',
  '/india-holiday-packages': 'India Holiday Packages by Season and Region',
}
const descriptions = {
  '/sikkim-tour-packages': 'Compare Gangtok, Pelling and North Sikkim tour routes. Plan 5- or 7-day family, honeymoon or adventure trips with permits, hotel choices and road checks.',
  '/kashmir-tour-packages': 'Compare 5- and 7-day Kashmir tours from Delhi for Srinagar, Gulmarg and Pahalgam. Plan family or honeymoon stays, houseboats and weather-aware transfers.',
  '/goa-tour-packages': 'Compare 3- and 5-day Goa holiday packages from Delhi. Choose North or South Goa for a family, honeymoon or beach trip, with hotel and airport transfer tips.',
  '/tamil-nadu-tour-packages': 'Plan Tamil Nadu temple and heritage tours to Madurai, Rameshwaram and Kanyakumari. Compare Chennai routes, seven-day itineraries and family accommodations.',
}
for (const file of ['popularTours', 'stateTours', 'pilgrimageTours', 'tourCategories']) {
  const path = '../Backend/tourism/' + file + '.txt'
  const original = await readFile(path, 'utf8')
  const updated = original.replace(/^@@ .+$/gm, (line) => {
    const fields = line.split('|')
    const name = fields[0].slice(3)
    fields[2] = titles[name] ?? fields[2]
    fields[3] = descriptions[name] ?? fields[3]
    return fields.map((field) => field.trim()).join('|')
  }).replace('when Vehicle access is limited', 'when vehicle access is limited').replace('another waking block', 'another visiting block')
  await writeFile(path, updated)
}
const keywords = '../Backend/tourism/tourKeywordTargets.json'
await writeFile(keywords, JSON.stringify(JSON.parse(await readFile(keywords, 'utf8')), null, 2) + '\n')
