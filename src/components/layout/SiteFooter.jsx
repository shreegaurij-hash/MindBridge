import AppLink from '@components/common/AppLink'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import styles from './SiteFooter.module.css'

export function SiteFooter() {
  const { t } = useI18n()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <div className={styles.brandBlock}>
            <h2 className={styles.brandTitle}>{t.siteName}</h2>
            <p className={styles.notice}>{t.footer.notice}</p>
            <p className={styles.quickSupport}>{t.footer.quickSupport}</p>
          </div>

          <nav aria-label="Footer">
            <ul className={styles.linksList}>
              <li>
                <AppLink to={ROUTES.ABOUT} className={styles.footerLink}>
                  {t.footer.about}
                </AppLink>
              </li>
              <li>
                <AppLink to={ROUTES.SCOPE} className={styles.footerLink}>
                  {t.footer.scope}
                </AppLink>
              </li>
              <li>
                <AppLink to={ROUTES.PRIVACY} className={styles.footerLink}>
                  {t.footer.privacy}
                </AppLink>
              </li>
              <li>
                <AppLink to={ROUTES.SOURCES} className={styles.footerLink}>
                  {t.footer.sources}
                </AppLink>
              </li>
              <li>
                <AppLink to={ROUTES.EMERGENCY} className={styles.footerLink}>
                  {t.footer.emergency}
                </AppLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className={styles.bottomRow}>
          <span>{t.siteTagline}</span>
          <span>
            <a href="tel:112">112</a> · <a href="tel:14416">14416 (Tele-MANAS)</a>
          </span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
