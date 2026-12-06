import { Local } from '../../i18n/Localized.jsx'
import { TravelPhoto } from './TravelPhoto.jsx'

export function PageMasthead({ label, title, intro, photo, variant = 'guide', children }) {
  return (
    <Local.header className={'travel-masthead travel-masthead--' + variant}>
      <Local.div className="travel-masthead-copy">
        {label && <Local.span className="eyebrow">{label}</Local.span>}
        <Local.h1>{title}</Local.h1>
        <Local.p className="travel-masthead-intro">{intro}</Local.p>
        {children}
      </Local.div>
      <TravelPhoto className="travel-masthead-photo" photo={photo} priority detail />
    </Local.header>
  )
}

export function PageContents({ links }) {
  return (
    <Local.nav className="page-contents" aria-label="On this page">
      <Local.ul>
        {links.map(([id, label]) => (
          <Local.li key={id}><Local.a href={'#' + id}>{label}</Local.a></Local.li>
        ))}
      </Local.ul>
    </Local.nav>
  )
}
