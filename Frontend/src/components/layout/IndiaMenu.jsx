import { Local } from '../../i18n/Localized.jsx'
import { packagesPath, priorityTourPackagePages } from '../../seo/tourPackagePages.js'
import NavigationMenu from './NavigationMenu.jsx'

const indiaLinks = [
  ...priorityTourPackagePages.filter(({ path }) => path !== packagesPath),
  { path: '/pilgrimage-places-in-india', title: 'Pilgrimage in India' },
]

export default function IndiaMenu({ label = 'India Trip', pathname, activePanel, setActivePanel }) {
  const active = indiaLinks.some(({ path }) => path === pathname)

  return (
    <NavigationMenu label={label} id="india-navigation" active={active}
      activePanel={activePanel} setActivePanel={setActivePanel} keepOpenOnHoverClick
    >
      <Local.ul className="india-menu-links" aria-label="India travel and booking options">
        {indiaLinks.map(({ title, path }) => (
          <Local.li key={path}>
            <Local.a href={path} aria-current={pathname === path ? 'page' : undefined}>{title}</Local.a>
          </Local.li>
        ))}
      </Local.ul>
    </NavigationMenu>
  )
}
