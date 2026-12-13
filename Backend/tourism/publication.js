const { createHash } = require('node:crypto')
const TourismPage = require('../models/TourismPage')
const seed = require('./seed')

async function seedTourismPages() {
  await TourismPage.init()
  const now = new Date()
  await TourismPage.bulkWrite(seed.map(({ aliases = [], ...page }) => ({
    updateOne: {
      filter: { key: page.key },
      update: { $setOnInsert: { ...page, aliases, routes: [page.path, ...aliases], createdAt: now, updatedAt: now } },
      upsert: true,
      timestamps: false,
    },
  })), { ordered: false })
}

async function getTourismPublication() {
  const records = await TourismPage.find().sort({ _id: 1 }).lean()
  const assets = {}
  const photo = ({ data, alt, width, height }) => {
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 24)
    const src = '/images/tourism/' + hash + '.webp'
    assets[src] = data
    return { src, alt, width, height, caption: alt }
  }
  return {
    pages: records.filter(({ published }) => published).map(({
      _id, __v, key, routes, createdAt, updatedAt, hero, gallery, ...page
    }) => ({
      ...page,
      ...(hero && { hero: photo(hero) }),
      ...(gallery?.length && { gallery: gallery.map(photo) }),
    })),
    hiddenPaths: records.filter(({ published }) => !published).flatMap(({ routes }) => routes),
    assets,
  }
}

module.exports = { seedTourismPages, getTourismPublication }
