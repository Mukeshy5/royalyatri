import { Local } from '../../i18n/Localized.jsx'
import { destinationRegionPath, destinationRegions, destinationStatePages } from '../../seo/destinationDirectory.js'
import NavigationMenu from './NavigationMenu.jsx'

const directoryPath = '/destinations-in-india'

const destinationGroups = destinationRegions.map((region) => {
  const path = destinationRegionPath(region)
  return {
    name: region.name,
    path,
    states: destinationStatePages.filter(({ parentPath }) => parentPath === path),
  }
})

export default function DestinationMenu({ pathname, activePanel, setActivePanel, label = 'Destinations in India' }) {
  const active = pathname.startsWith('/destinations/') ||
    pathname === directoryPath || pathname.startsWith(directoryPath + '/')

  return (
    <NavigationMenu label={label} id="destination-navigation" active={active}
      activePanel={activePanel} setActivePanel={setActivePanel}
    >
      <Local.a className="navigation-menu-directory" href={directoryPath}
        aria-current={pathname === directoryPath ? 'page' : undefined}
      >
        Explore all destinations <Local.span aria-hidden="true">&#8599;</Local.span>
      </Local.a>
      <Local.div className="navigation-menu-groups">
        {destinationGroups.map(({ name, path, states }) => (
          <Local.div className="navigation-menu-group" key={path}>
            <Local.a href={path} aria-current={pathname === path ? 'page' : undefined}>{name}</Local.a>
            <Local.ul>
              {states.map((state) => (
                <Local.li key={state.path}>
                  <Local.a href={state.path} aria-current={pathname === state.path ? 'page' : undefined}>
                    {state.breadcrumbLabel}
                  </Local.a>
                </Local.li>
              ))}
            </Local.ul>
          </Local.div>
        ))}
      </Local.div>
    </NavigationMenu>
  )
}
