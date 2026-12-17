const rupees = new Intl.NumberFormat('en-IN', { currency: 'INR', style: 'currency' })
export const money = (paise) => rupees.format(paise / 100)
export const entryTypes = { note: 'Normal note', pay: 'To pay', collect: 'To collect' }
export const dateLabel = (value, withTime = false) => new Date(value).toLocaleString('en-IN', {
  dateStyle: 'medium', timeStyle: withTime ? 'short' : undefined, timeZone: 'Asia/Kolkata',
})
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' })

export function toPaise(value) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return 0
  const [whole, coins = ''] = value.split('.')
  return Number(whole) * 100 + Number(coins.padEnd(2, '0'))
}
