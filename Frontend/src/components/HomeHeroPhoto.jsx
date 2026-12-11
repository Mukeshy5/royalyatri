import ArrowUpRight from 'lucide-react/icons/arrow-up-right'
import MapPin from 'lucide-react/icons/map-pin'
import { Local, useLocalization } from '../i18n/Localized.jsx'
import { homeHero } from '../travelPhotography.js'

export default function HomeHeroPhoto() {
  const { language } = useLocalization()
  const { src, srcSet, width, height, path, descriptions } = homeHero
  const { alt, caption } = descriptions[language] ?? descriptions.en

  return (
    <figure className="coastal-hero-photo">
      <img className="coastal-hero-image" src={src} srcSet={srcSet} sizes="100vw"
        alt={alt} width={width} height={height} fetchPriority="high" />
      <Local.aside className="coastal-hero-feature" aria-label="Featured destination">
        <Local.span className="coastal-hero-feature-label">A place to begin</Local.span>
        <Local.strong>Let the lake set the pace</Local.strong>
        <Local.a href={path}>Explore Udaipur <ArrowUpRight size={16} aria-hidden="true" /></Local.a>
      </Local.aside>
      <figcaption className="coastal-hero-note">
        <Local.a href={path}><MapPin size={17} aria-hidden="true" /><span>{caption}</span></Local.a>
        <Local.span>Travel illustration</Local.span>
      </figcaption>
    </figure>
  )
}
