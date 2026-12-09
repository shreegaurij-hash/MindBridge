import { useI18n } from '@hooks/useI18n'
import EmergencyModal from './EmergencyModal'
import PageLayoutStyles from './PageLayout.module.css'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

export function PageLayout({ children }) {
  const { t } = useI18n()

  return (
    <div className={PageLayoutStyles.page}>
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className={PageLayoutStyles.main}>
        {children}
      </main>
      <SiteFooter />
      <EmergencyModal />
    </div>
  )
}

export default PageLayout
