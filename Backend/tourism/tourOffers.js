const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const packages = '/india-tour-packages'
const pilgrimage = '/pilgrimage-tour-packages'
const official = {
  india: ['Incredible India · Ministry of Tourism', 'https://www.incredibleindia.gov.in/content/incredible-india.html'],
  triangle: ['Delhi Tourism · The Golden Triangle route', 'https://www.delhitourism.gov.in/itinerary/golden_triangle.html'],
  charDham: ['Tourist Care Uttarakhand · Official yatra registration', 'https://registrationandtouristcare.uk.gov.in/'],
  bktc: ['Badarinath Kedarnath Temple Committee · Shrine notices', 'https://badrinath-kedarnath.gov.in/'],
  heli: ['IRCTC Heli Yatra · Official Kedarnath shuttle booking', 'https://heliyatra.irctc.co.in/'],
  ttd: ['Tirumala Tirupati Devasthanams · Darshan and services', 'https://www.tirumala.org/'],
  sangam: ['Prayagraj district · Sangam and Kumbh Mela', 'https://prayagraj.nic.in/tourist-place/sangam/'],
  mathura: ['Mathura district · Tourist places and pilgrimages', 'https://mathura.nic.in/tourist-places/'],
  ayodhya: ['Ayodhya district · Hanuman Garhi', 'https://ayodhya.nic.in/tourist-place/hanuman-garhi/'],
  amritsar: ['Amritsar district · Temple and heritage sites', 'https://amritsar.nic.in/tourist-places/'],
  attari: ['Amritsar district · Attari–Wagah retreat ceremony', 'https://amritsar.nic.in/tourist-place/wagah-border/'],
  puri: ['Odisha Tourism · Jagannath Temple and visitor guidance', 'https://odishatourism.gov.in/en/places/shree-jagannath-temple'],
  odisha: ['Odisha Tourism · Entry and visitor etiquette', 'https://odishatourism.gov.in/en/dos-donts'],
  sikkim: ['Sikkim Tourism · Protected area permits', 'https://www.sikkimtourism.gov.in/pap'],
  nepal: ['Nepal Tourism Board · Travel and planning', 'https://ntb.gov.np/'],
  andaman: ['Andaman and Nicobar Administration · Tourism', 'https://www.andamantourism.gov.in/'],
  kashi: ['Kashi Vishwanath Temple Trust', 'https://www.shrikashivishwanath.org/'],
  dwarka: ['Gujarat Tourism · Pilgrimage experiences', 'https://gujarattourism.com/experiences.html?cid=3'],
  somnath: ['Shree Somnath Trust · Darshan', 'https://somnath.org/'],
  guwahati: ['Assam Tourism · Kamakhya Temple', 'https://assamtourism.gov.in/Kamakhya-Temple.php'],
  rameswaram: ['Tamil Nadu HR&CE · Ramanathaswamy Temple', 'https://rameswaramramanathar.hrce.tn.gov.in/'],
  baidyanath: ['Deoghar district · Baidyanath Dham', 'https://deoghar.nic.in/tourist-place/baidyanath-temple/'],
  heritage: ['UNESCO · India World Heritage properties', 'https://whc.unesco.org/en/statesparties/in'],
}

function entries(file) {
  const source = readFileSync(join(__dirname, file + '.txt'), 'utf8').trim()
  return source.split(/^@@ /m).filter(Boolean)
}

function headingAndCopy(block) {
  const newline = block.indexOf('\n')
  return [block.slice(0, newline), block.slice(newline + 1).trim()]
}

const details = entries('tourOfferDetails').reduce((result, entry) => {
  const [path, ...sections] = entry.trim().split(/^### /m)
  const key = path.trim()
  result.set(key, [...result.get(key) ?? [], ...sections.map(headingAndCopy)])
  return result
}, new Map())

function readOffers(file) {
  return entries(file).map((entry) => {
    const [header, ...content] = entry.trim().split(/\r?\n/)
    const [path, title, seoTitle, description, tourGroup, photoPath, photoKey, live, guides, examples, references, old] = header.split('|')
    const body = content.join('\n').trim().split(/^### /m)
    const intro = body.shift().trim()
    const page = {
      key: path.slice(1), path, kind: 'tour-collection', title, seoTitle, description, intro,
      tourGroup, parentPath: tourGroup === 'pilgrimage' ? pilgrimage
        : path === '/nepal-kathmandu-tour-packages' ? '/international-tours' : packages,
      photoPath, photoKey: photoKey || undefined, photoContext: !photoKey,
      catalogueIds: words(live), aliases: words(old), sections: [], itinerary: [], faqs: [],
      links: words(guides), packages: words(examples), sources: words(references).map((ref) => {
        if (!official[ref]) throw new Error(path + ' uses unknown source ' + ref)
        return official[ref]
      }),
      published: true, index: true,
    }
    for (const block of body) {
      const [heading, copy] = headingAndCopy(block)
      const field = heading.startsWith('+ ') ? 'itinerary' : heading.startsWith('? ') ? 'faqs' : 'sections'
      page[field].push([field === 'sections' ? heading : heading.slice(2), copy])
    }
    if (!path || !title || !intro || !page.sections.length || !page.itinerary.length || !page.faqs.length) {
      throw new Error('Incomplete tour collection: ' + path)
    }
    page.sections.push(...details.get(path) ?? [])
    return page
  })
}

function words(value) {
  return value?.trim().split(/\s+/).filter(Boolean) ?? []
}

const tourOffers = ['popularTours', 'stateTours', 'pilgrimageTours', 'tourCategories'].flatMap(readOffers)
const byPath = new Map(tourOffers.map((page) => [page.path, page]))
byPath.get(pilgrimage).links.push(...tourOffers.filter((page) => page.tourGroup === 'pilgrimage').map((page) => page.path))
module.exports = tourOffers
