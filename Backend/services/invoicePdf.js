const path = require('node:path')
const PDFDocument = require('pdfkit')
const { invoiceCompany, paymentAccount } = require('../config/company')
const { rupeesInWords } = require('./invoiceMath.mjs')

const asset = (name) => path.join(__dirname, '../assets/invoice', name)
const navy = '#102C4B'
const gold = '#906222'
const ink = '#1C354D'
const muted = '#486079'
const rule = '#CCD9E3'
const money = (number) => '₹' + Number(number).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const date = (value) => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
const notes = [
  'Please verify all invoice details, including the client name, invoice number, travel particulars, and total amount before making payment.',
  'Please confirm the beneficiary name and bank account details before transferring the amount.',
  'Ensure that the payment amount matches the final invoice amount, including applicable GST.',
  'Please share the payment confirmation or transaction reference with Royal Yatri after completing the payment.',
  'For any invoice-related clarification or correction, please contact Royal Yatri before making the payment.',
]

// Keep Devanagari clusters intact. Both font families are embedded in the file.
function typography(doc) {
  for (const weight of [400, 700]) {
    doc.registerFont('latin' + weight, require.resolve('@fontsource/dm-sans/files/dm-sans-latin-' + weight + '-normal.woff'))
    doc.registerFont('hindi' + weight, require.resolve('@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-' + weight + '-normal.woff'))
  }
  function runs(value, size, bold, draw) {
    let width = 0
    for (const run of String(value).split(/([\u0900-\u097f\u200c\u200d₹]+)/u)) {
      if (!run) continue
      const hindi = /[\u0900-\u097f\u200c\u200d₹]/u.test(run)
      doc.font((hindi ? 'hindi' : 'latin') + (bold ? 700 : 400)).fontSize(size)
      if (draw) draw(run, width, hindi)
      width += doc.widthOfString(run)
    }
    return width
  }
  function text(value, x, y, size = 10, bold = false, color = ink, right = false) {
    const start = right ? x - runs(value, size, bold) : x
    doc.fillColor(color)
    runs(value, size, bold, (run, offset, hindi) => {
      doc.text(run, start + offset, y + (hindi ? size * 0.09 : 0), { lineBreak: false })
    })
  }
  function lines(value, width, size, bold = false) {
    const result = []
    for (const paragraph of String(value).replace(/\s*\n\s*/g, '\n').split('\n')) {
      let line = ''
      for (const word of paragraph.trim().split(/\s+/)) {
        const candidate = line ? line + ' ' + word : word
        if (runs(candidate, size, bold) <= width) {
          line = candidate
          continue
        }
        if (line) result.push(line)
        line = word
        if (runs(word, size, bold) > width) {
          line = ''
          for (const { segment } of new Intl.Segmenter('hi').segment(word)) {
            if (line && runs(line + segment, size, bold) > width) {
              result.push(line)
              line = ''
            }
            line += segment
          }
        }
      }
      if (line) result.push(line)
    }
    return result
  }
  return { text, lines }
}

function layout(doc, invoice) {
  const { text, lines } = typography(doc)
  const company = invoice.company?.email ? invoice.company : invoiceCompany
  const bank = invoice.paymentAccount?.number ? invoice.paymentAccount : paymentAccount
  const received = invoice.amountReceived ?? (invoice.status === 'paid' ? invoice.total : 0)
  const balance = invoice.balance ?? invoice.total - received
  const status = balance === 0 ? 'PAID' : received > 0 ? 'PARTIALLY PAID' : 'PENDING'
  const left = 34
  const right = 561
  const width = right - left
  let page = 0
  function line(y, color = rule, weight = 0.65, from = left, to = right) {
    doc.moveTo(from, y).lineTo(to, y).lineWidth(weight).stroke(color)
  }
  function paragraph(value, x, y, w, size = 10, bold = false, color = ink, leading = size + 4) {
    for (const row of lines(value, w, size, bold)) {
      text(row, x, y, size, bold, color)
      y += leading
    }
    return y
  }
  function header() {
    doc.addPage()
    page++
    const { width: w, height: h } = doc.page
    doc.save().opacity(0.135).image(asset('Invoice bg.jpeg'), 0, 0, { fit: [w, h], align: 'center', valign: 'center' }).restore()
    doc.rect(0, 0, w, 6).fill(navy).rect(0, 6, w, 2).fill('#D5A24B')
    doc.image(asset('logo.png'), left, 35, { fit: [105, 43] })
    text('ROYAL YATRI', 154, 24, 15, true, navy)
    text(company.address, 154, 44, 9)
    text(company.phone + '  |  ' + company.email, 154, 57, 8.6)
    text(company.website, 154, 70, 8.6)
    text('INVOICE', right, 20, 24, true, navy, true)
    text(invoice.invoiceNumber, right, 50, 11, true, gold, true)
    text(date(invoice.invoiceDate), right, 67, 10, false, ink, true)
    line(94, '#C79544', 1.2)
    text(invoice.invoiceNumber + '    /    ' + page, right, 813, 8.5, true, navy, true)
    if (page > 1) {
      text('PARTICULARS CONTINUED', left, 108, 9, true, gold)
      return 135
    }
    text('BILL TO', left, 110, 9, true, gold)
    let y = paragraph(invoice.customerName, left, 125, 254, 13, true, navy)
    if (invoice.recipient) y = paragraph('To  ' + invoice.recipient, left, y + 2, 254, 9.5)
    if (invoice.customerAddress) y = paragraph(invoice.customerAddress, left, y + 2, 254, 9.5, false, muted)
    let details = 110
    for (const [key, value] of [
      ['Agent', invoice.agentName], ['Persons', invoice.totalPersons],
      ['Branch', invoice.branchAddress || company.address], ['GST No.', invoice.gstNumber || invoice.customerGstin],
    ]) {
      if (!value) continue
      text(key, 316, details, 9, true, muted)
      details = paragraph(value, 377, details, 184, 9.5, true) + 3
    }
    return Math.max(y, details, 165) + 15
  }
  function table(y) {
    doc.roundedRect(left, y, width, 25, 4).fill(navy)
    text('#', 44, y + 7, 9, true, '#FFFFFF')
    text('PARTICULARS', 67, y + 7, 9, true, '#FFFFFF')
    for (const [label, x] of [['QTY', 340], ['RATE', 433], ['AMOUNT', 550]]) text(label, x, y + 7, 9, true, '#FFFFFF', true)
    return y + 25
  }

  const paymentY = 524
  const words = invoice.amountInWords || rupeesInWords(invoice.total)
  const method = [invoice.paymentDate && date(invoice.paymentDate), invoice.paymentMethod, invoice.transactionReference].filter(Boolean).join('  /  ')
  const summaryHeight = Math.max(120, 56 + lines(words, 250, 10, true).length * 14 + lines(method, 250, 8.5).length * 12.5)
  const rows = invoice.items.map((item, index) => {
    const description = lines(item.description, 236, 10)
    return { index, item, description, height: 14 + description.length * 14 }
  })
  let y = header()
  if (y > 760) y = header()
  y = table(y)
  for (const { index, item, description, height } of rows) {
    const last = index === rows.length - 1
    if (y + height > paymentY - 24 ||
        (last && y + height + summaryHeight + 16 > paymentY - 8)) {
      y = table(header())
    }
    text(index + 1, 44, y + 7, 9, false, muted)
    description.forEach((row, i) => text(row, 67, y + 7 + i * 14, 10))
    text(item.quantity, 340, y + 7, 10, false, ink, true)
    text(money(item.unitPrice), 433, y + 7, 9.2, false, ink, true)
    text(money(item.taxableAmount ?? item.quantity * item.unitPrice), 550, y + 7, 9.2, true, ink, true)
    y += height
    line(y)
  }

  if (y + summaryHeight + 16 > paymentY) y = header()
  y += 14
  text('AMOUNT IN WORDS', left, y, 8.5, true, gold)
  const bottom = paragraph(words, left, y + 15, 250, 10, true)
  text(status, left, bottom + 7, 9, true, balance ? gold : '#13735F')
  if (method) paragraph(method, left, bottom + 21, 250, 8.5, false, muted)
  const pair = (label, value, offset, bold = false) => {
    text(label, 314, y + offset, 10, bold, muted)
    text(money(value), 550, y + offset, 10, bold, navy, true)
  }
  pair('Subtotal', invoice.taxableSubtotal ?? invoice.subtotal, 0)
  pair('GST (' + invoice.taxRate + '%)', invoice.taxAmount, 18)
  doc.roundedRect(303, y + 37, 258, 30, 4).fill(navy)
  text('Grand total', 314, y + 44, 11, true, '#FFFFFF')
  text(money(invoice.total), 550, y + 43, 12, true, '#FFFFFF', true)
  pair('Received', received, 74)
  pair('Balance due', balance, 92, true)

  line(paymentY - 8)
  text('Scan QR Code to Make Payment', left, paymentY, 9.3, true, navy)
  doc.image(asset('Invoice QR.jpeg'), left + 20, paymentY + 15, { fit: [97, 106], align: 'center', valign: 'center' })
  const bx = 220
  text('PAYMENT DETAILS', bx, paymentY + 2, 8.5, true, gold)
  text('ROYAL YATRI', bx, paymentY + 17, 13, true, navy)
  const account = [['Account holder name', bank.holder], ['Account number', bank.number], ['IFSC code', bank.ifsc], ['Bank', bank.bank]]
  account.forEach(([label, value], i) => {
    text(label, bx, paymentY + 39 + i * 18, 9.5, false, muted)
    text(value, bx + 132, paymentY + 39 + i * 18, 10, true)
  })

  line(651)
  text('BEFORE YOU PAY', left, 659, 9, true, gold)
  let noteY = 675
  notes.forEach((note, i) => {
    text((i + 1) + '.', left, noteY, 8.25, true, gold)
    noteY = paragraph(note, left + 14, noteY, width - 14, 8.25, false, ink, 11) + 2
  })
  line(761, '#C79544')
  text('Thank you for choosing Royal Yatri.', left, 777, 11, true, navy)
  text(company.website, left, 794, 9, false, navy)
  line(791, muted, 0.6, 404, right)
  text('Authorized Signature / Stamp', right, 795, 9, true, navy, true)
}

async function renderInvoicePdf(invoice) {
  const doc = new PDFDocument({
    size: 'A4', margin: 0, autoFirstPage: false,
    info: { Title: 'Royal Yatri · ' + invoice.invoiceNumber, Author: invoiceCompany.name },
  })
  const chunks = []
  const result = new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })
  layout(doc, invoice)
  doc.end()
  return result
}

module.exports = { renderInvoicePdf }
