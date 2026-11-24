export function PhotoCaption({ photo, detail = false }) {
  return (
    <figcaption className="travel-photo-caption">
      <strong>{photo.caption}</strong>
      {photo.context && <small>{photo.context}</small>}
      {detail && photo.detail && <p>{photo.detail}</p>}
      {photo.illustration && <small>Travel illustration</small>}
      {photo.credit && (
        <small>
          <a href={photo.credit.source}>{photo.credit.author}</a>
          {' · '}
          <a href={photo.credit.licenseUrl}>{photo.credit.license}</a>
        </small>
      )}
    </figcaption>
  )
}

export function TravelPhoto({ photo, className = '', priority = false, detail = false }) {
  if (!photo) return null

  return (
    <figure className={['travel-photo', className].filter(Boolean).join(' ')}>
      <div className="travel-photo-media">
        <img src={photo.src} alt={photo.alt} loading={priority ? undefined : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      </div>
      <PhotoCaption photo={photo} detail={detail} />
    </figure>
  )
}

export function TravelGallery({ photos, title, copy, id = 'travel-photos' }) {
  if (!photos.length) return null

  return (
    <section id={id} className="section page-asset-gallery" aria-labelledby={id + '-heading'}>
      <div className="section-heading">
        <div>
          <h2 id={id + '-heading'}>{title}</h2>
          {copy && <p>{copy}</p>}
        </div>
      </div>
      <div className="page-asset-gallery-grid">
        {photos.map((photo) => <TravelPhoto key={photo.src} photo={photo} detail />)}
      </div>
    </section>
  )
}
