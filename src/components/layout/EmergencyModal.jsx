import { useEffect, useRef } from 'react'
import Button from '@components/common/Button'
import { useEmergencyDrawer } from '@hooks/useEmergencyDrawer'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import styles from './EmergencyModal.module.css'

export function EmergencyModal() {
  const { isOpen, closeEmergency } = useEmergencyDrawer()
  const { t } = useI18n()
  const closeBtnRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    closeBtnRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeEmergency()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeEmergency])

  if (!isOpen) return null

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeEmergency()
      }}
    >
      <div className={styles.dialog}>
        <div className={styles.header}>
          <h2 id="emergency-modal-title" className={styles.title}>
            {t.emergency.modalTitle}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={closeEmergency}
          >
            {t.common.close}
          </button>
        </div>

        <p className={styles.subtitle}>{t.emergency.subtitle}</p>

        <div className={styles.actions}>
          <Button variant="crisis" href="tel:112">
            {t.common.call112}
          </Button>
          <Button variant="primary" href="tel:14416">
            {t.common.callTeleManas}
          </Button>
        </div>

        <div className={styles.box}>
          <h3 className={styles.boxHeading}>{t.emergency.distinctionTitle}</h3>
          <p className={styles.subtitle}>{t.emergency.distinctionBody}</p>
          <h3 className={styles.boxHeading}>{t.emergency.stepsTitle}</h3>
          <ol className={styles.steps}>
            {t.emergency.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className={styles.footerActions}>
          <Button
            variant="secondary"
            to={ROUTES.EMERGENCY}
            onClick={closeEmergency}
          >
            {t.nav.emergency}
          </Button>
          <Button
            variant="soft"
            to={ROUTES.DIRECTORY}
            onClick={closeEmergency}
          >
            {t.common.openDirectory}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default EmergencyModal
