const TourPackage = require('../models/TourPackage')

async function listPackages(_request, response, next) {
  try {
    const packages = await TourPackage.find().sort({ name: 1 }).lean()
    return response.json({
      data: packages.map(({ catalogueId, ...tour }) => ({ ...tour, id: catalogueId })),
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = { listPackages }
