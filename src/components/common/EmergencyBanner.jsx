import { useI18n } from '@hooks/useI18n'
import Button from './Button'
import styles from './EmergencyBanner.module.css'

export function EmergencyBanner({ title, message, className = '' }) {
  const { t } = useI18n()

  return (
    <aside
      className={`${styles.banner} ${className}`.trim()}
      aria-label={t.emergency.title}
    >
      <div className={styles.copy}>
        <h2 className={styles.title}>{title || t.emergency.title}</h2>
        <p className={styles.body}>{message || t.emergency.distinctionBody}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="crisis" href="tel:112">
          {t.common.call112}
        </Button>
        <Button variant="secondary" href="tel:14416">
          {t.common.callTeleManas}
        </Button>
      </div>
    </aside>
  )
}

export default EmergencyBanner
