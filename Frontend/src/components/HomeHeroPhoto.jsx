import ArrowUpRight from 'lucide-react/icons/arrow-up-right'
import MapPin from 'lucide-react/icons/map-pin'
import { Local } from '../i18n/Localized.jsx'

export default function HomeHeroPhoto() {
  const path = '/destinations-in-india'
  const image = '/images/home/india-collage-640.webp'
  const imageSrcSet = [
    '/images/home/india-collage-640.webp 640w',
    '/images/home/india-collage-1200.webp 1200w',
    '/images/home/india-collage-1920.webp 1920w',
  ].join(', ')

  return (
    <figure className="coastal-hero-photo">
      <Local.img className="coastal-hero-image" src={image} srcSet={imageSrcSet} sizes="100vw"
        alt="India travel collage with the Taj Mahal, India Gate, Varanasi ghats, road travel and an airplane"
        width={1967} height={799} fetchPriority="high" />
      <Local.aside className="coastal-hero-feature" aria-label="Featured destination">
        <Local.span className="coastal-hero-feature-label">A place to begin</Local.span>
        <Local.strong>One country, countless journeys</Local.strong>
        <Local.a href={path}>Discover destinations <ArrowUpRight size={16} aria-hidden="true" /></Local.a>
      </Local.aside>
      <figcaption className="coastal-hero-note">
        <Local.a href={path}><MapPin size={17} aria-hidden="true" /><Local.span>A journey across India</Local.span></Local.a>
        <Local.span>Travel illustration</Local.span>
      </figcaption>
    </figure>
  )
}
