import { Local } from '../../i18n/Localized.jsx'
import { getPageBreadcrumbs } from '../../seo/seoLandingPages.js'
import { findTravelPage } from '../../seo/travelPages.js'

export default function Breadcrumbs({ page }) {
  const items = getPageBreadcrumbs(page, findTravelPage)

  return (
    <Local.nav className="seo-breadcrumbs" aria-label="Breadcrumb">
      <Local.ol>
        {items.map(({ label, path }) => (
          <Local.li key={path}>
            {path === page.path ? <Local.span aria-current="page">{label}</Local.span> : <Local.a href={path}>{label}</Local.a>}
          </Local.li>
        ))}
      </Local.ol>
    </Local.nav>
  )
}
