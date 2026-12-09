import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import { useI18n } from '@hooks/useI18n'
import styles from './PolicyPages.module.css'

export function PrivacyPage() {
  const { t } = useI18n()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.privacy.eyebrow}</p>
        <h1 className={styles.title}>{t.privacy.title}</h1>
        <p className={styles.subtitle}>{t.privacy.subtitle}</p>
      </header>

      <div className={styles.stack}>
        {t.privacy.sections.map((section) => (
          <Card key={section.heading}>
            <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.5rem' }}>
              {section.heading}
            </h2>
            <p style={{ margin: 0 }}>{section.body}</p>
          </Card>
        ))}
      </div>

      <EmergencyBanner />
    </div>
  )
}

export default PrivacyPage
