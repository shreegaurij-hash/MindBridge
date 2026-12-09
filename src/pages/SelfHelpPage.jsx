import Badge from '@components/common/Badge'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import BreathingExercise from '@components/studio/BreathingExercise'
import GroundingExercise from '@components/studio/GroundingExercise'
import ReflectionPrompts from '@components/studio/ReflectionPrompts'
import SleepRoutine from '@components/studio/SleepRoutine'
import StressManagement from '@components/studio/StressManagement'
import selfHelpData from '@data/selfHelp.json'
import { useI18n } from '@hooks/useI18n'
import { useRouter } from '@hooks/useRouter'
import { ROUTES } from '@logic/router'
import styles from './SelfHelpPage.module.css'

const ACTIVITY_COMPONENTS = {
  breathing: BreathingExercise,
  grounding: GroundingExercise,
  stress: StressManagement,
  sleep: SleepRoutine,
  reflection: ReflectionPrompts,
}

export function SelfHelpPage() {
  const { t, localize } = useI18n()
  const { query, navigate } = useRouter()

  const activeId = ACTIVITY_COMPONENTS[query.activity] ? query.activity : 'breathing'
  const activeMeta =
    selfHelpData.activities.find((a) => a.id === activeId) ||
    selfHelpData.activities[0]
  const ActiveComponent = ACTIVITY_COMPONENTS[activeId]

  const handleSelect = (id) => {
    navigate({ pathname: ROUTES.SELF_HELP, query: { activity: id } })
  }

  const handleExit = () => {
    navigate({ pathname: ROUTES.SELF_HELP })
    const selector = document.getElementById('studio-activity-selector')
    selector?.focus()
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.studio.eyebrow}</p>
        <h1 className={styles.title}>{t.studio.title}</h1>
        <p className={styles.subtitle}>{t.studio.subtitle}</p>
      </header>

      <div className={styles.disclaimer}>{localize(selfHelpData.disclaimer)}</div>

      <section
        id="studio-activity-selector"
        tabIndex={-1}
        aria-label={t.studio.selectActivity}
      >
        <div className={styles.activityGrid}>
          {selfHelpData.activities.map((activity) => {
            const isSelected = activity.id === activeId
            return (
              <button
                key={activity.id}
                type="button"
                aria-pressed={isSelected}
                className={`${styles.activityBtn} ${
                  isSelected ? styles.activityBtnActive : ''
                }`.trim()}
                onClick={() => handleSelect(activity.id)}
              >
                <span className={styles.activityTitle}>
                  {localize(activity.title)}
                </span>
                <span className={styles.activityDuration}>
                  {localize(activity.duration)}
                </span>
                <p className={styles.activitySummary}>
                  {localize(activity.summary)}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      <Card>
        <div style={{ marginBottom: '1rem' }}>
          <Badge tone="sage">
            {t.studio.activeLabel}: {localize(activeMeta.title)}
          </Badge>
        </div>
        <ActiveComponent key={activeId} onExit={handleExit} />
      </Card>

      <EmergencyBanner message={t.studio.needHumanSupport} />
    </div>
  )
}

export default SelfHelpPage
