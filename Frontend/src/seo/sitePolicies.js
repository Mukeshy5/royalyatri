export const sitePolicies = [
  {
    path: '/privacy-policy',
    pageType: 'policy',
    title: 'Privacy policy',
    description: 'See what Royal Yatri collects through travel enquiries and optional analytics, how the details are used, and how to contact us about them.',
    intro: 'Royal Yatri uses the contact and trip details you share to respond to your request and discuss the arrangements you ask us about.',
    sections: [
      ['What you share', 'A travel or hotel enquiry can include your name, email, phone number, route, travel dates, group size and message. For a hotel request, it can also include the property address and room details. The travel updates form records your email and your request to receive updates.'],
      ['How we use enquiry details', 'The website sends enquiries to Royal Yatri’s booking system so the team can review them and follow up. If you choose to open a prefilled WhatsApp message, review the recipient and message before sending. WhatsApp applies its own privacy terms.'],
      ['Preferences and analytics', 'Your browser can remember your preferred language, currency and analytics choice. When optional analytics is available, you can turn it on or off in the footer. If enabled, Google Analytics receives page views and enquiry completion events.'],
      ['Questions about your information', 'Contact the travel team if you want to ask about the information in your enquiry, request a correction or stop travel updates. Keep passport scans and card details out of website enquiry messages.'],
    ],
    links: ['/contact', '/booking-and-cancellation-policy'],
  },
  {
    path: '/terms-and-conditions',
    pageType: 'policy',
    title: 'Terms and conditions',
    description: 'Review how Royal Yatri enquiries, indicative prices, written quotes and trip confirmations work before committing to a booking.',
    intro: 'A website enquiry starts a conversation. Review the written quote and booking conditions for your specific itinerary before sending payment.',
    sections: [
      ['Itineraries and prices', 'Itineraries on the site help you compare possible routes. Availability, travel times, stays and activities depend on the requested dates and the services agreed for your trip. Display prices and currency conversions are indicative.'],
      ['What to confirm in writing', 'Check the route, dates, accommodation and room type, transport, guide arrangements, inclusions and exclusions. Ask the team to confirm the total price, payment currency and payment schedule for the agreed services.'],
      ['Confirming your trip', 'Keep the final quote and written booking confirmation together. Use the contact details listed on the website to check any change to payment instructions or booking details.'],
    ],
    links: ['/booking-and-cancellation-policy', '/online-payment', '/contact'],
  },
  {
    path: '/booking-and-cancellation-policy',
    pageType: 'policy',
    title: 'Booking and cancellation policy',
    description: 'Find out what to check about booking confirmation, deposits, trip changes, cancellation deadlines and refund terms with Royal Yatri.',
    intro: 'Ask for the change, cancellation and refund conditions for each part of your itinerary before accepting the quote. Keep a copy with your booking reference.',
    sections: [
      ['Before committing to a booking', 'Check the deposit amount and due date, balance deadline, payment currency and the services covered by the quote. Ask which stays, tickets or transfers have their own terms.'],
      ['Changes and cancellations', 'If you need to change or cancel a confirmed trip, contact Royal Yatri with the booking reference, travel dates and affected services. Ask the team to confirm receipt and explain the options under your written booking conditions.'],
      ['Reviewing charges and refunds', 'Check cutoff dates and time zones, any supplier charges and the amount and method of an applicable refund. Ask for written details before agreeing to a replacement itinerary or revised booking.'],
    ],
    links: ['/terms-and-conditions', '/online-payment', '/contact'],
  },
]
