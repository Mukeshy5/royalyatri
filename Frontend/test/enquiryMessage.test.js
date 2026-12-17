import assert from 'node:assert/strict'
import test from 'node:test'
import { enquiryType, formatMessage, messagePreview } from '../src/components/enquiryMessage.js'

test('keeps paragraphs, punctuation and line breaks after the fields added by the contact form', () => {
  const enquiry = { message: 'Tour - Delhi - Jaipur\r\nTravel date - 12 Feb\r\n\r\nPlease call at 10:30.\r\n\r\nThanks!' }
  assert.deepEqual(formatMessage(enquiry), {
    fields: [['Tour', 'Delhi - Jaipur'], ['Travel date', '12 Feb']],
    text: 'Please call at 10:30.\n\nThanks!',
  })
  assert.equal(messagePreview(enquiry), 'Please call at 10:30. Thanks!')
})

test('understands translated field names and keeps free text intact', () => {
  assert.deepEqual(formatMessage({ message: 'यात्री - 4\nहमें दो कमरे चाहिए।' }), {
    fields: [['यात्री', '4']], text: 'हमें दो कमरे चाहिए।',
  })
  const text = 'Hello!\nTour - to be confirmed\nNeed a pick-up at 8:00.'
  assert.deepEqual(formatMessage({ message: text }), { fields: [], text })
  assert.equal(messagePreview({ message: 'Tour - Jaipur\nTravellers - 3' }), 'Jaipur · 3')
})

test('formats generated hotel addresses once and preserves custom hotel messages', () => {
  const hotelAddress = 'Lake Road\nNainital'
  const enquiry = { hotelAddress, message: 'Hotel booking enquiry for: ' + hotelAddress }
  assert.equal(enquiryType(enquiry), 'Hotel')
  assert.deepEqual(formatMessage(enquiry), { fields: [['Hotel address', hotelAddress]], text: '' })
  assert.equal(formatMessage({ ...enquiry, message: 'Need two rooms.' }).text, 'Need two rooms.')
  assert.equal(enquiryType({ message: 'Newsletter subscription request. Please add me.' }), 'Newsletter')
})
