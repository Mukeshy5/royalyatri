const content = {
  'golden-triangle': [
    ['Le Triangle d’or à votre rythme', '6 jours · 5 nuits', 'PRÉFÉRÉ DES VOYAGEURS', 'Trois villes emblématiques, avec du temps pour quelques détours.'],
    ['Das Goldene Dreieck in Ruhe erleben', '6 Tage · 5 Nächte', 'BEI REISENDEN BELIEBT', 'Drei berühmte Städte mit Zeit für Abstecher.'],
    ['El Triángulo de Oro sin prisas', '6 días · 5 noches', 'FAVORITO DE LOS VIAJEROS', 'Tres ciudades emblemáticas, con tiempo para desviarse de la ruta.'],
    ['स्वर्ण त्रिभुज की इत्मीनान भरी यात्रा', '6 दिन · 5 रातें', 'यात्रियों की पसंद', 'तीन मशहूर शहर और रास्ते में कुछ और जगहें देखने का समय।'],
  ],
  'kerala-slow-days': [
    ['Le Kerala au fil de l’eau', '7 jours · 6 nuits', 'VOYAGE SANS HÂTE', 'Des collines plantées de thé et une nuit à bord d’un bateau-maison.'],
    ['Kerala am Wasser', '7 Tage · 6 Nächte', 'ENTSCHLEUNIGT REISEN', 'Teehügel und eine Nacht auf einem Hausboot.'],
    ['Kerala a orillas del agua', '7 días · 6 noches', 'VIAJE SIN PRISAS', 'Colinas de té y una noche en una casa flotante.'],
    ['केरल में पानी के किनारे', '7 दिन · 6 रातें', 'आराम से घूमिए', 'चाय के बागानों वाली पहाड़ियाँ और हाउसबोट में एक रात।'],
  ],
  'rajasthan-royal-trail': [
    ['Sur les routes royales du Rajasthan', '8 jours · 7 nuits', 'CULTURE ET PATRIMOINE', 'Des bazars animés, des forts anciens et des soirées à savourer.'],
    ['Auf königlichen Wegen durch Rajasthan', '8 Tage · 7 Nächte', 'KULTUR UND ERBE', 'Lebhafte Basare, alte Festungen und Zeit für entspannte Abende.'],
    ['Una ruta real por Rajastán', '8 días · 7 noches', 'CULTURA Y PATRIMONIO', 'Bazares llenos de color, fortalezas antiguas y tardes para disfrutar.'],
    ['राजस्थान की शाही राहें', '8 दिन · 7 रातें', 'संस्कृति और विरासत', 'रंगीन बाज़ार, पुराने किले और फुरसत भरी शामें।'],
  ],
  'himachal-mountain-air': [
    ['Une escapade dans les montagnes de l’Himachal', '6 jours · 5 nuits', 'ESCAPADE EN MONTAGNE', 'Des promenades entre les pins et des hébergements accueillants.'],
    ['Frische Bergluft in Himachal', '6 Tage · 5 Nächte', 'AUSZEIT IN DEN BERGEN', 'Spaziergänge durch Kiefernwälder und gemütliche Unterkünfte.'],
    ['Aire de montaña en Himachal', '6 días · 5 noches', 'ESCAPADA A LA MONTAÑA', 'Paseos entre pinos y estancias acogedoras.'],
    ['हिमाचल की पहाड़ी हवा', '6 दिन · 5 रातें', 'पहाड़ों की सैर', 'चीड़ के जंगलों में सैर और आरामदायक ठहराव।'],
  ],
}
const languageOrder = ['fr', 'de', 'es', 'hi']

export function localizedTour(tour, language) {
  if (language === 'en') return tour
  if (tour.localized) return tour.localized
  const entry = content[tour.id]?.[languageOrder.indexOf(language)]
  if (!entry) return null
  const [name, duration, tag, summary] = entry
  return { name, duration, tag, summary, region: tour.region }
}
