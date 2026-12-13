import { readFile, writeFile, unlink } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

const catalog = {
  mathura: ['Mathura Temple-Mathura-India0002.JPG', 'Shri Krishna Janmabhoomi temple complex in Mathura'],
  vrindavan: ['Prem Mandir Vrindavan.jpg', 'Prem Mandir in Vrindavan, Uttar Pradesh'],
  prayagraj: ['Boat Pilgrims Triveni Sangam Allahabad Jan24 A7C 08513.jpg', 'Boats carrying pilgrims on the Triveni Sangam, Prayagraj'],
  pushkar: ['Ghats at Pushkar lake, Rajasthan.jpg', 'Bathing ghats and buildings on Pushkar Lake, Rajasthan'],
  haridwar: ['Har Ki Pauri Ghat.jpg', 'Har Ki Pauri ghat on the Ganga at Haridwar'],
  puri: ['Jagannath temple Puri.jpg', 'Jagannath Temple in Puri, Odisha'],
  ayodhya: ['Shri Ram Janambhoomi Mandir, Ayodhya.jpg', 'Shri Ram Janmabhoomi Mandir in Ayodhya'],
}
const headers = { 'User-Agent': 'RoyalYatriEditorial/1.0 (https://www.royalyatri.com/contact) Wikimedia content reuse' }
const args = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2',
  titles: Object.values(catalog).map(([file]) => 'File:' + file).join('|'), prop: 'imageinfo',
  iiprop: 'url|size|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl' })
const request = await fetch('https://commons.wikimedia.org/w/api.php?' + args, { headers })
const { query } = await request.json()
const manifestPath = 'src/seo/tourismEditorialPhotos.js'
const data = JSON.parse((await readFile(manifestPath, 'utf8')).replace(/^export default /, ''))
for (const [key, [file, alt]] of Object.entries(catalog)) {
  const info = query.pages.find(({ title }) => title === 'File:' + file)?.imageinfo?.[0]
  const meta = info?.extmetadata
  const license = meta?.LicenseShortName?.value
  const licenseUrl = meta?.LicenseUrl?.value?.replace(/^http:/, 'https:')
  const author = meta?.Artist?.value?.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  if (!info || !author || !(/^(CC BY(?:-SA)? [\d.]+|CC0|GODL-India)$/.test(license) &&
    /^(https:\/\/creativecommons\.org\/|https:\/\/data\.gov\.in\/)/.test(licenseUrl))) {
    console.log(key + ': unmatched license ' + license + ' ' + licenseUrl)
    continue
  }
  const address = new URL(info.thumburl ?? info.url)
  if (!['upload.wikimedia.org', 'thumb.wikimedia.org'].includes(address.hostname)) continue
  address.search = ''
  const response = await fetch(address, { headers, signal: AbortSignal.timeout(15000) })
  if (!response.ok) {
    console.log(key + ': ' + response.status)
    continue
  }
  const temp = '.offer-' + key + '.source.local'
  try {
    await writeFile(temp, Buffer.from(await response.arrayBuffer()))
    const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=s=x:p=0', temp], { encoding: 'utf8' })
    const [width, height] = probe.stdout.trim().split('x').map(Number)
    if (width < 480 || height < 300) throw new Error('Insufficient dimensions ' + width + 'x' + height)
    const large = Math.min(width, 960)
    const versions = [...new Set([480, large])].map((size) => {
      const src = '/images/tourism/editorial/commons/' + key + '-' + size + '.webp'
      const result = spawnSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', '-i', temp, '-frames:v', '1', '-vf', 'scale=' + size + ':-2',
        '-c:v', 'libwebp', '-quality', '79', '-compression_level', '5', 'public' + src], { encoding: 'utf8' })
      if (result.status !== 0) throw new Error(result.stderr)
      return [src, size]
    })
    data[key] = { src: versions.at(-1)[0], srcSet: versions.map(([src, size]) => src + ' ' + size + 'w').join(', '),
      width: large, height: Math.round(height * large / width / 2) * 2, caption: alt, alt,
      credit: { author, license, licenseUrl, source: info.descriptionurl, modifications: 'Resized and converted to WebP' } }
    console.log(key + ': saved')
  } catch (error) {
    console.log(key + ': ' + error.message)
  } finally {
    await unlink(temp).catch(() => {})
  }
}
await writeFile(manifestPath, 'export default ' + JSON.stringify(data, null, 2) + '\n')
