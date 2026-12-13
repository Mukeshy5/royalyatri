import { Local } from '../../i18n/Localized.jsx'

export function PhotoCredit({ credit }) {
  return <Local.small>
    <Local.a href={credit.source}>{credit.author}</Local.a>
    {' · '}
    <Local.a href={credit.licenseUrl}>{credit.license}</Local.a>
    {credit.modifications && <> · {credit.modifications}</>}
  </Local.small>
}

export function PhotoCaption({ photo, detail = false }) {
  return (
    <Local.figcaption className="travel-photo-caption">
      <Local.strong>{photo.caption}</Local.strong>
      {photo.context && <Local.small>{photo.context}</Local.small>}
      {detail && photo.detail && <Local.p>{photo.detail}</Local.p>}
      {photo.illustration && <Local.small>Travel illustration</Local.small>}
      {photo.credit && <PhotoCredit credit={photo.credit} />}
    </Local.figcaption>
  )
}

export function TravelPhoto({ photo, className = '', priority = false, detail = false }) {
  if (!photo) return null

  return (
    <Local.figure className={['travel-photo', className].filter(Boolean).join(' ')}>
      <Local.div className="travel-photo-media">
        <Local.img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
          srcSet={photo.srcSet} sizes={photo.sizes} loading={priority ? undefined : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      </Local.div>
      <PhotoCaption photo={photo} detail={detail} />
    </Local.figure>
  )
}

export function TravelGallery({ photos, title, copy, id = 'travel-photos' }) {
  if (!photos.length) return null

  return (
    <Local.section id={id} className="section page-asset-gallery" aria-labelledby={id + '-heading'}>
      <Local.div className="section-heading">
        <Local.div>
          <Local.h2 id={id + '-heading'}>{title}</Local.h2>
          {copy && <Local.p>{copy}</Local.p>}
        </Local.div>
      </Local.div>
      <Local.div className="page-asset-gallery-grid">
        {photos.map((photo) => <TravelPhoto key={photo.src} photo={photo} detail />)}
      </Local.div>
    </Local.section>
  )
}
