const TourPackage = require('../models/TourPackage')

const { languageCode } = require('../services/internationalSettings')

async function listPackages(request, response, next) {
  try {
    const requested = request.query.language
    const language = typeof requested === 'string' && languageCode.test(requested) ? requested : 'en'
    const packages = await TourPackage.find().sort({ name: 1 }).lean()
    const localized = packages.map(({ catalogueId, translations, ...tour }) => ({
      ...tour,
      id: catalogueId,
      ...(language === 'en' ? {} : { localized: translations?.[language] ?? null }),
    }))
    return response.json({
      data: localized,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = { listPackages }
