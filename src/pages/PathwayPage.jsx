import Badge from '@components/common/Badge'
import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import { BotanicalSprig } from '@components/illustrations/GardenIllustrations'
import pathwayData from '@data/pathway.json'
import { useI18n } from '@hooks/useI18n'
import { useRouter } from '@hooks/useRouter'
import { ROUTES } from '@logic/router'
import styles from './PathwayPage.module.css'

export function PathwayPage() {
  const { t, localize } = useI18n()
  const { query, navigate } = useRouter()

  const activeTrack =
    pathwayData.tracks.find((track) => track.id === query.track) ||
    pathwayData.tracks[0]

  const selectTrack = (trackId) => {
    navigate({ pathname: ROUTES.PATHWAY, query: { track: trackId } })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.pathway.eyebrow}</p>
        <h1 className={styles.title}>{t.pathway.title}</h1>
        <p className={styles.subtitle}>{t.pathway.subtitle}</p>
      </header>

      <div className={styles.disclaimer}>{localize(pathwayData.disclaimer)}</div>

      <section aria-label={t.pathway.selectPrompt}>
        <div className={styles.trackGrid}>
          {pathwayData.tracks.map((track) => {
            const isSelected = track.id === activeTrack.id
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={isSelected}
                className={`${styles.trackButton} ${
                  isSelected ? styles.trackButtonActive : ''
                }`.trim()}
                onClick={() => selectTrack(track.id)}
              >
                <div className={styles.trackHead}>
                  <span className={styles.trackTitle}>{localize(track.title)}</span>
                  <BotanicalSprig variant={track.tone} className={styles.sprig} />
                </div>
                <p className={styles.trackSummary}>{localize(track.summary)}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className={styles.detailBox} aria-live="polite">
        <Card tone={activeTrack.tone}>
          <Badge tone={activeTrack.tone}>{t.pathway.selectedBadge}</Badge>
          <h2 style={{ marginTop: '0.75rem', marginBottom: '0.5rem' }}>
            {localize(activeTrack.title)}
          </h2>
          <p style={{ margin: 0, maxWidth: '58ch' }}>
            {localize(activeTrack.intro)}
          </p>
        </Card>

        {activeTrack.guidanceCards && (
          <div className={styles.guidanceGrid}>
            {activeTrack.guidanceCards.map((card) => (
              <Card key={card.heading.en}>
                <h3 style={{ margin: 0 }}>{localize(card.heading)}</h3>
                <ul className={styles.pointsList}>
                  {localize(card.points).map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}

        <div>
          <h2 style={{ marginBottom: '1rem' }}>{t.pathway.stepsHeading}</h2>
          <div className={styles.stepsGrid}>
            {activeTrack.steps.map((step) => (
              <Card key={step.title.en} className={styles.stepCard}>
                <div>
                  <h3 style={{ marginBottom: '0.4rem' }}>{localize(step.title)}</h3>
                  <p className={styles.trackSummary}>
                    {localize(step.description)}
                  </p>
                </div>
                <div>
                  <Button variant="primary" to={step.route}>
                    {localize(step.actionLabel)}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <EmergencyBanner message={t.pathway.emergencyNote} />
    </div>
  )
}

export default PathwayPage
