import { commonCopy, unchangedNames } from './commonCopy.js'
import { aboutCopy, blogCopy, catalogueCopy, contactCopy, faqCopy, homeCopy, paymentCopy, seasonCopy } from './pageCopy.js'
import { hindiTourism } from './tourismHindi.js'

const languages = ['fr', 'de', 'es', 'hi']
const pages = [
  ['/', homeCopy, [
    ['', 'Circuits en Inde et voyages sur mesure | Royal Yatri', 'Choisissez votre itinéraire en Inde. Découvrez le Triangle d’or, le Kerala, le Rajasthan et les pèlerinages bouddhistes avec Royal Yatri.'],
    ['', 'Indienreisen und individuelle Rundreisen | Royal Yatri', 'Planen Sie Ihre Indienreise mit Royal Yatri. Entdecken Sie das Goldene Dreieck, Kerala, Rajasthan und buddhistische Pilgerstätten.'],
    ['', 'Viajes a India y circuitos a medida | Royal Yatri', 'Planea tu viaje por India con Royal Yatri. Explora el Triángulo de Oro, Kerala, Rajastán y las rutas de peregrinación budista.'],
    ['', 'भारत के टूर पैकेज और मनपसंद यात्राएँ | Royal Yatri', 'Royal Yatri के साथ भारत यात्रा की योजना बनाएँ। स्वर्ण त्रिभुज, केरल, राजस्थान और बौद्ध तीर्थ यात्रा के विकल्प देखें।'],
  ]],
  ['/about', aboutCopy, [
    ['/a-propos', 'À propos de Royal Yatri | Voyages en Inde', 'Découvrez comment Royal Yatri organise des voyages en Inde autour de vos envies, avec des guides locaux et des itinéraires sur mesure.'],
    ['/uber-uns', 'Über Royal Yatri | Individuelle Indienreisen', 'Erfahren Sie, wie Royal Yatri Indienreisen nach Ihren Interessen plant und Reiseleitung sowie Unterkünfte vor Ort organisiert.'],
    ['/quienes-somos', 'Quiénes somos | Royal Yatri', 'Conoce cómo Royal Yatri prepara viajes a India según tus intereses, con guías locales e itinerarios a medida.'],
    ['/hamare-baare-mein', 'Royal Yatri के बारे में | भारत यात्राएँ', 'जानें कि Royal Yatri आपकी रुचि के अनुसार स्थानीय गाइड और ठहराव के साथ भारत यात्रा कैसे तय करता है।'],
  ]],
  ['/contact', '', [
    ['/contact', 'Demander un devis pour un voyage en Inde | Royal Yatri', 'Parlez-nous de vos dates, destinations et besoins. Demandez un devis pour votre voyage en Inde ou contactez Royal Yatri sur WhatsApp.'],
    ['/kontakt', 'Kontakt und Reiseanfrage für Indien | Royal Yatri', 'Teilen Sie uns Ihre Termine und Reiseziele mit. Fragen Sie ein Angebot an oder kontaktieren Sie Royal Yatri über WhatsApp.'],
    ['/contacto', 'Contacto y presupuesto para tu viaje a India | Royal Yatri', 'Cuéntanos tus fechas, destinos y preferencias. Solicita un presupuesto para India o escribe a Royal Yatri por WhatsApp.'],
    ['/sampark', 'भारत यात्रा के लिए संपर्क और कोटेशन | Royal Yatri', 'अपनी पसंद की जगहें, यात्रा की तारीखें और ज़रूरतें बताएँ। यात्रा का कोटेशन माँगें या WhatsApp पर संपर्क करें।'],
  ]],
  ['/faq', faqCopy, [
    ['/questions-frequentes', 'Questions fréquentes sur les voyages en Inde | Royal Yatri', 'Préparez votre voyage en Inde : circuits privés, hébergements, prestations incluses, modifications et confirmation de réservation.'],
    ['/haeufige-fragen', 'Häufige Fragen zu Indienreisen | Royal Yatri', 'Antworten zu privaten Indienreisen, Unterkünften, enthaltenen Leistungen, Routenänderungen und Buchungsbestätigung.'],
    ['/preguntas-frecuentes', 'Preguntas frecuentes sobre viajes a India | Royal Yatri', 'Resuelve tus dudas sobre viajes privados, alojamiento, servicios incluidos, cambios de itinerario y confirmación de reservas.'],
    ['/aam-sawal', 'भारत यात्रा पर अक्सर पूछे जाने वाले सवाल | Royal Yatri', 'निजी यात्रा, होटल, शामिल सेवाओं, कार्यक्रम में बदलाव और बुकिंग की पुष्टि से जुड़े सवालों के जवाब पाएँ।'],
  ]],
  ['/online-payment', paymentCopy, [
    ['/paiement-en-ligne', 'Instructions de paiement | Royal Yatri', 'Pour une réservation confirmée, utilisez votre référence pour obtenir les instructions de paiement de Royal Yatri.'],
    ['/onlinezahlung', 'Zahlungsanweisungen für bestätigte Reisen | Royal Yatri', 'Kontaktieren Sie Royal Yatri mit Ihrer Buchungsreferenz, um die Zahlungsinformationen für Ihre bestätigte Reise zu erhalten.'],
    ['/pago-en-linea', 'Instrucciones de pago | Royal Yatri', 'Si tu reserva está confirmada, contacta con Royal Yatri y facilita tu referencia para recibir las instrucciones de pago.'],
    ['/online-bhugtan', 'पुष्ट बुकिंग के भुगतान निर्देश | Royal Yatri', 'अपनी पुष्ट बुकिंग के लिए भुगतान निर्देश पाने के लिए संदर्भ संख्या के साथ Royal Yatri से संपर्क करें।'],
  ]],
  ['/india-tour-packages', homeCopy + catalogueCopy, [
    ['/circuits-inde', 'Circuits en Inde avec prix indicatifs | Royal Yatri', 'Comparez nos circuits en Inde, leurs itinéraires et leurs prix indicatifs. Demandez un devis pour vos dates.'],
    ['/indien-reisepakete', 'Reisepakete und Rundreisen für Indien | Royal Yatri', 'Vergleichen Sie Indien-Rundreisen, Routen und Richtpreise. Fragen Sie ein Angebot für Ihre Reisedaten an.'],
    ['/paquetes-india', 'Paquetes turísticos por India | Royal Yatri', 'Compara rutas, duración y precios orientativos de nuestros viajes por India. Solicita un presupuesto para tus fechas.'],
    ['/bharat-tour-package', 'भारत के टूर पैकेज और अनुमानित कीमतें | Royal Yatri', 'भारत के यात्रा मार्ग, अवधि और अनुमानित कीमतें देखें। अपनी तारीखों के लिए कोटेशन माँगें।'],
  ]],
  ['/travel-guides', blogCopy, [
    ['/guides-de-voyage', 'Guides de voyage en Inde | Royal Yatri', 'Préparez votre séjour en Inde avec nos guides du Triangle d’or, du Taj Mahal, du Rajasthan et du Kerala.'],
    ['/reisefuehrer', 'Reiseführer und Reisezeit für Indien | Royal Yatri', 'Planen Sie Ihre Indienreise mit Infos zum Goldenen Dreieck, zum Taj Mahal, zu Rajasthan und zu Kerala.'],
    ['/guias-viaje', 'Guías de viaje por India | Royal Yatri', 'Organiza tu viaje por India con guías del Triángulo de Oro, el Taj Mahal, Rajastán y Kerala.'],
    ['/yatra-guide', 'भारत यात्रा गाइड और घूमने का सही समय | Royal Yatri', 'स्वर्ण त्रिभुज, ताजमहल, राजस्थान और केरल की गाइड से अपनी भारत यात्रा की योजना बनाएँ।'],
  ]],
  ['/travel-guides/best-time-to-visit-india', blogCopy + seasonCopy, [
    ['/guides-de-voyage/quand-partir-en-inde', 'Quand partir en Inde selon les régions | Royal Yatri', 'Comparez les saisons pour visiter Delhi, le Rajasthan, le Kerala et les montagnes. Choisissez vos dates selon votre itinéraire.'],
    ['/reisefuehrer/beste-reisezeit-indien', 'Beste Reisezeit für Indien nach Region | Royal Yatri', 'Vergleichen Sie die Jahreszeiten für Delhi, Rajasthan, Kerala und die Bergregionen Indiens.'],
    ['/guias-viaje/cuando-viajar-a-india', 'Mejor época para visitar India por regiones | Royal Yatri', 'Compara las temporadas para visitar Delhi, Rajastán, Kerala y las montañas de India.'],
    ['/yatra-guide/bharat-ghoomne-ka-samay', 'भारत घूमने का सही समय, इलाकों के अनुसार | Royal Yatri', 'दिल्ली, राजस्थान, केरल और पहाड़ी इलाकों के अलग-अलग मौसम जानें और यात्रा की तारीखें चुनें।'],
  ]],
]

function messagesFor(copy, index) {
  const same = unchangedNames.split('|').map((name) => [name, name])
  const translated = copy.trim().split('\n').filter(Boolean).map((line) => {
    const [source, ...variants] = line.split('|')
    if (variants.length !== languages.length || variants.some((variant) => !variant)) {
      throw new Error('Incomplete translation row for ' + source)
    }
    return [source, variants[index]]
  })
  return Object.fromEntries([...same, ...translated])
}

const sharedMessages = languages.map((_, index) => messagesFor(commonCopy + contactCopy, index))

export const builtInPublication = Object.fromEntries(languages.map((language, index) => [
  language, Object.fromEntries(pages.map(([path, copy, metadata]) => {
    const [slug, title, description] = metadata[index]
    const messages = { ...sharedMessages[index], ...messagesFor(copy, index) }
    return [path, { slug, title, description, messages, published: true, requireCoverage: true }]
  })),
]))

Object.assign(builtInPublication.hi, Object.fromEntries(Object.entries(hindiTourism).map(([path, entry]) => [
  path, { ...entry, messages: { ...sharedMessages[3], ...entry.messages }, published: true },
])))
