import Plane from 'lucide-react/icons/plane'
import { Local } from '../i18n/Localized.jsx'

export default function InternationalToursNotice() {
  return (
    <aside className="international-coming-soon">
      <span className="international-coming-soon-icon" aria-hidden="true"><Plane size={20} /></span>
      <div>
        <Local.strong>Coming soon</Local.strong>
        <Local.p>We’re preparing our international tour services. Explore the destination guides in the meantime.</Local.p>
      </div>
    </aside>
  )
}
