import { useState } from 'react'
import AppLink from '@components/common/AppLink'
import LanguageSwitcher from '@components/common/LanguageSwitcher'
import { useEmergencyDrawer } from '@hooks/useEmergencyDrawer'
import { useI18n } from '@hooks/useI18n'
import { useRouter } from '@hooks/useRouter'
import { ROUTES } from '@logic/router'
import styles from './SiteHeader.module.css'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { t } = useI18n()
  const { pathname } = useRouter()
  const { openEmergency } = useEmergencyDrawer()

  const navItems = [
    { path: ROUTES.HOME, label: t.nav.home },
    { path: ROUTES.PATHWAY, label: t.nav.pathway },
    { path: ROUTES.SELF_HELP, label: t.nav.selfHelp },
    { path: ROUTES.DIRECTORY, label: t.nav.directory },
    { path: ROUTES.AWARENESS, label: t.nav.awareness },
    { path: ROUTES.MYTHS, label: t.nav.myths },
    { path: ROUTES.ECHO, label: t.nav.echo },
    { path: ROUTES.EMERGENCY, label: t.nav.emergency, isEmergency: true },
  ]

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <AppLink
          to={ROUTES.HOME}
          className={styles.brand}
          onClick={() => setMenuOpen(false)}
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className={styles.brandMark}
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="14" fill="#DCE5D9" stroke="#354638" strokeWidth="1.4" />
            <path
              d="M16 24 C16 18 16 13 18 8"
              stroke="#354638"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M16 19 C11 18 9 14 11 11 C14 12 16 15 16 19 Z"
              fill="#A8B69A"
              stroke="#354638"
              strokeWidth="1.2"
            />
            <path
              d="M16 15 C20 14 23 11 21 8 C18 9 17 12 16 15 Z"
              fill="#E8AD83"
              stroke="#354638"
              strokeWidth="1.2"
            />
          </svg>
          <span>{t.siteName}</span>
        </AppLink>

        <nav
          id="primary-navigation"
          aria-label="Primary"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`.trim()}
        >
          <ul className={styles.navList}>
            {navItems.map((item) => {
              const isActive = pathname === item.path
              return (
                <li key={item.path}>
                  <AppLink
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={[
                      styles.navLink,
                      isActive ? styles.navLinkActive : '',
                      item.isEmergency ? styles.navEmergency : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {item.label}
                  </AppLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.emergencyBtn}
            onClick={openEmergency}
          >
            112 / 14416
          </button>
          <LanguageSwitcher />
          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? t.common.close : 'Menu'}
          </button>
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
