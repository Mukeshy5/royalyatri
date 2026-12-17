import { contactCopy } from '../i18n/pageCopy.js'

// The contact form prefixes the traveller's own text with translated "label - value" lines.
const draftLabels = new Set(['Request', 'Tour', 'Hotel', 'Preferred month', 'Travel date', 'Travellers'])
for (const line of contactCopy.split('\n')) {
  const [english, ...translations] = line.split('|')
  if (draftLabels.has(english)) translations.forEach((label) => draftLabels.add(label.trim()))
}

export function formatMessage({ message = '', hotelAddress }) {
  if (hotelAddress && message === 'Hotel booking enquiry for: ' + hotelAddress) {
    return { fields: [['Hotel address', hotelAddress]], text: '' }
  }
  const lines = message.replace(/\r\n?/g, '\n').split('\n')
  const fields = []
  for (const line of lines) {
    const match = line.match(/^(.{1,60}?)(?:\s+[-–—]\s+|:\s+)(.+)$/u)
    if (!match || !draftLabels.has(match[1].trim())) break
    fields.push([match[1].trim(), match[2]])
  }
  return { fields, text: lines.slice(fields.length).join('\n').trim() }
}

export function enquiryType(enquiry) {
  if (enquiry.hotelStay || enquiry.hotelAddress) return 'Hotel'
  if (enquiry.message?.startsWith('Newsletter subscription request.')) return 'Newsletter'
  return 'Trip'
}

export function messagePreview(enquiry) {
  const { fields, text } = formatMessage(enquiry)
  if (text) return text.replace(/\s*\n+\s*/g, ' ')
  return fields.map(([, value]) => value).join(' · ')
}
