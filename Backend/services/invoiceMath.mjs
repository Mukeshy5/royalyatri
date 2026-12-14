// Both the form and the API round GST once on the taxable subtotal, in paise.
export function paise(value) {
  return Math.round(Number(value || 0) * 100)
}

export function invoiceTotals(items, taxRate, received = 0) {
  const subtotal = items.reduce((sum, item) => sum + paise(item.unitPrice) * Number(item.quantity), 0)
  const tax = Math.round(subtotal * paise(taxRate) / 10000)
  const total = subtotal + tax
  return {
    subtotal: subtotal / 100,
    taxAmount: tax / 100,
    total: total / 100,
    balance: (total - paise(received)) / 100,
  }
}

const small = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
const scales = [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']]

function words(number) {
  if (number < 20) return small[number]
  if (number < 100) return tens[Math.floor(number / 10)] + (number % 10 ? ' ' + small[number % 10] : '')
  const [divisor, label] = scales.find(([value]) => number >= value)
  return words(Math.floor(number / divisor)) + ' ' + label + (number % divisor ? ' ' + words(number % divisor) : '')
}

export function rupeesInWords(value) {
  const amount = paise(value)
  if (!Number.isSafeInteger(amount) || amount < 0) return ''
  const rupees = Math.floor(amount / 100)
  const coins = amount % 100
  return words(rupees) + (rupees === 1 ? ' Rupee' : ' Rupees') +
    (coins ? ' and ' + words(coins) + (coins === 1 ? ' Paisa' : ' Paise') : '') + ' Only'
}
