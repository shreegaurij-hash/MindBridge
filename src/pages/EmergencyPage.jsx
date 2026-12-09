import Button from '@components/common/Button'
import Card from '@components/common/Card'
import CrisisOverridePanel from '@components/echo/CrisisOverridePanel'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import { SAFETY_LEVELS } from '@safety/crisisProtocol'
import styles from './PolicyPages.module.css'

export function EmergencyPage() {
  const { t } = useI18n()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={`${styles.eyebrow} ${styles.crisisEyebrow}`.trim()}>
          {t.emergency.eyebrow}
        </p>
        <h1 className={styles.title}>{t.emergency.title}</h1>
        <p className={styles.subtitle}>{t.emergency.subtitle}</p>
      </header>

      <div className={styles.actions}>
        <Button variant="crisis" href="tel:112">
          {t.common.call112}
        </Button>
        <Button variant="primary" href="tel:14416">
          {t.common.callTeleManas}
        </Button>
        <Button variant="secondary" to={ROUTES.DIRECTORY}>
          {t.common.openDirectory}
        </Button>
      </div>

      <Card tone="rose">
        <h2 style={{ marginBottom: '0.5rem' }}>{t.emergency.distinctionTitle}</h2>
        <p style={{ margin: 0 }}>{t.emergency.distinctionBody}</p>
      </Card>

      <Card>
        <h2 style={{ marginBottom: '0.5rem' }}>{t.emergency.stepsTitle}</h2>
        <ol className={styles.steps}>
          {t.emergency.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>

      <CrisisOverridePanel
        safetyLevel={SAFETY_LEVELS.IMMEDIATE_DANGER}
        showResetButton={false}
      />
    </div>
  )
}

export default EmergencyPage
