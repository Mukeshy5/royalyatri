import { TravelPhoto } from './TravelPhoto.jsx'

export function PageMasthead({ label, title, intro, photo, variant = 'guide', children }) {
  return (
    <header className={'travel-masthead travel-masthead--' + variant}>
      <div className="travel-masthead-copy">
        {label && <span className="eyebrow">{label}</span>}
        <h1>{title}</h1>
        <p className="travel-masthead-intro">{intro}</p>
        {children}
      </div>
      <TravelPhoto className="travel-masthead-photo" photo={photo} priority detail />
    </header>
  )
}

export function PageContents({ links }) {
  return (
    <nav className="page-contents" aria-label="On this page">
      <ul>
        {links.map(([id, label]) => (
          <li key={id}><a href={'#' + id}>{label}</a></li>
        ))}
      </ul>
    </nav>
  )
}
