import { useState } from 'react'
import Button from '@components/common/Button'
import { useI18n } from '@hooks/useI18n'
import styles from './StudioActivities.module.css'

export function GroundingExercise({ onExit }) {
  const { t, format } = useI18n()
  const steps = t.studio.grounding.steps
  const [stepIndex, setStepIndex] = useState(0)
  const [completed, setCompleted] = useState(false)

  const currentStep = steps[stepIndex]

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1)
    } else {
      setCompleted(true)
    }
  }

  const handleReset = () => {
    setStepIndex(0)
    setCompleted(false)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div>
          <span className={styles.stepBadge}>
            {format(t.studio.grounding.stepCounter, {
              current: completed ? steps.length : stepIndex + 1,
              total: steps.length,
            })}
          </span>
        </div>
        <Button variant="ghost" onClick={onExit}>
          {t.common.exit}
        </Button>
      </div>

      {completed ? (
        <div className={styles.stepCard} aria-live="polite">
          <h2 className={styles.title}>{t.studio.grounding.completedTitle}</h2>
          <p className={styles.subtitle}>{t.studio.grounding.completedBody}</p>
          <div className={styles.controlsRow}>
            <Button variant="primary" onClick={handleReset}>
              {t.common.reset}
            </Button>
            <Button variant="secondary" onClick={onExit}>
              {t.common.exit}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.stepCard} aria-live="polite">
          <h2 className={styles.stepHeadline}>
            <span className={styles.stepNumber}>{currentStep.count}</span>
            <span>{currentStep.sense}</span>
          </h2>
          <p>{currentStep.prompt}</p>
          <div className={styles.controlsRow}>
            <Button
              variant="secondary"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            >
              {t.studio.grounding.previousStep}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {t.studio.grounding.nextStep}
            </Button>
            <Button variant="ghost" onClick={handleReset}>
              {t.common.reset}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default GroundingExercise
