import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import styles from './PolicyPages.module.css'

export function AboutPolicyPage({ sectionKey = 'about' }) {
  const { t } = useI18n()
  const content = t.policy[sectionKey] || t.policy.about

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{content.eyebrow}</p>
        <h1 className={styles.title}>{content.title}</h1>
      </header>

      <Card>
        <div className={styles.stack}>
          {content.paragraphs.map((paragraph) => (
            <p key={paragraph} style={{ margin: 0 }}>
              {paragraph}
            </p>
          ))}
        </div>
      </Card>

      <div className={styles.actions}>
        <Button variant="secondary" to={ROUTES.DIRECTORY}>
          {t.common.openDirectory}
        </Button>
        <Button variant="soft" to={ROUTES.PRIVACY}>
          {t.footer.privacy}
        </Button>
      </div>

      <EmergencyBanner />
    </div>
  )
}

export default AboutPolicyPage
