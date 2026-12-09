import { useEffect, useState } from 'react'
import Button from '@components/common/Button'
import { useI18n } from '@hooks/useI18n'
import styles from './StudioActivities.module.css'

const PATTERNS = {
  gentle: [
    { key: 'inhale', seconds: 4 },
    { key: 'hold', seconds: 4 },
    { key: 'exhale', seconds: 6 },
  ],
  box: [
    { key: 'inhale', seconds: 4 },
    { key: 'hold', seconds: 4 },
    { key: 'exhale', seconds: 4 },
    { key: 'rest', seconds: 4 },
  ],
}

export function BreathingExercise({ onExit }) {
  const { t } = useI18n()
  const [patternKey, setPatternKey] = useState('gentle')
  const [isRunning, setIsRunning] = useState(false)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(PATTERNS.gentle[0].seconds)
  const [cycles, setCycles] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const phases = PATTERNS[patternKey]
  const currentPhase = phases[phaseIndex] || phases[0]

  useEffect(() => {
    if (!isRunning) return undefined

    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1
        setPhaseIndex((idx) => {
          const nextIdx = (idx + 1) % phases.length
          if (nextIdx === 0) {
            setCycles((c) => c + 1)
          }
          setSecondsLeft(phases[nextIdx].seconds)
          return nextIdx
        })
        return prev
      })
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [isRunning, phases])

  const handlePatternChange = (nextKey) => {
    setPatternKey(nextKey)
    setIsRunning(false)
    setPhaseIndex(0)
    setSecondsLeft(PATTERNS[nextKey][0].seconds)
    setCycles(0)
    setElapsedSeconds(0)
  }

  const handleReset = () => {
    setIsRunning(false)
    setPhaseIndex(0)
    setSecondsLeft(phases[0].seconds)
    setCycles(0)
    setElapsedSeconds(0)
  }

  const phaseStyleMap = {
    inhale: styles.phaseInhale,
    hold: styles.phaseHold,
    exhale: styles.phaseExhale,
    rest: styles.phaseRest,
  }

  const activePhaseClass = isRunning ? phaseStyleMap[currentPhase.key] || '' : ''
  const phaseLabel = isRunning
    ? t.studio.breathing.phases[currentPhase.key]
    : t.studio.breathing.phases.ready

  const minutes = Math.floor(elapsedSeconds / 60)
  const secs = String(elapsedSeconds % 60).padStart(2, '0')

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>{t.nav.selfHelp} — {t.studio.breathing.patternLabel}</h2>
        </div>
        <Button variant="ghost" onClick={onExit}>
          {t.common.exit}
        </Button>
      </div>

      <div className={styles.controlsRow}>
        <label htmlFor="breathing-pattern" className="sr-only">
          {t.studio.breathing.patternLabel}
        </label>
        <select
          id="breathing-pattern"
          className={styles.patternSelect}
          value={patternKey}
          onChange={(event) => handlePatternChange(event.target.value)}
        >
          <option value="gentle">{t.studio.breathing.patternGentle}</option>
          <option value="box">{t.studio.breathing.patternBox}</option>
        </select>
      </div>

      <div className={styles.breatheStage} aria-live="polite">
        <div className={`${styles.breatheCircleOuter} ${activePhaseClass}`.trim()}>
          <div className={styles.breatheInner}>
            <span className={styles.breatheSeconds}>
              {isRunning ? `${secondsLeft}s` : '•'}
            </span>
            <span className={styles.breathePhaseLabel}>{phaseLabel}</span>
          </div>
        </div>

        <div className={styles.controlsRow}>
          <Button
            variant="primary"
            onClick={() => setIsRunning((prev) => !prev)}
          >
            {isRunning
              ? t.studio.breathing.pause
              : elapsedSeconds > 0
                ? t.studio.breathing.resume
                : t.studio.breathing.start}
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            {t.common.reset}
          </Button>
        </div>

        <div className={styles.statsRow}>
          <span>
            {t.studio.breathing.cycles}: <strong>{cycles}</strong>
          </span>
          <span>
            {t.studio.breathing.elapsed}: <strong>{minutes}:{secs}</strong>
          </span>
        </div>
      </div>
    </div>
  )
}

export default BreathingExercise
