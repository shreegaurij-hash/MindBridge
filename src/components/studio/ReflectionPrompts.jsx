import { useState } from 'react'
import Button from '@components/common/Button'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import styles from './StudioActivities.module.css'

export function ReflectionPrompts({ onExit }) {
  const { t } = useI18n()
  const prompts = t.studio.reflection.prompts
  const [selectedPrompt, setSelectedPrompt] = useState(0)
  const [notes, setNotes] = useState('')

  const handleReset = () => {
    setNotes('')
    setSelectedPrompt(0)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div>
          <p className={styles.subtitle}>{t.studio.reflection.promptLabel}</p>
        </div>
        <Button variant="ghost" onClick={onExit}>
          {t.common.exit}
        </Button>
      </div>

      <div className={styles.privacyNotice}>{t.studio.reflection.privacyBanner}</div>

      <div className={styles.promptChips} role="group" aria-label={t.studio.reflection.promptLabel}>
        {prompts.map((prompt, idx) => (
          <button
            key={prompt}
            type="button"
            className={`${styles.promptChip} ${
              selectedPrompt === idx ? styles.promptChipActive : ''
            }`.trim()}
            onClick={() => setSelectedPrompt(idx)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="private-reflection-notes" className={styles.breathePhaseLabel}>
          {t.studio.reflection.textareaLabel}
        </label>
        <p className={styles.subtitle}>{prompts[selectedPrompt]}</p>
        <textarea
          id="private-reflection-notes"
          className={styles.textarea}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder={t.studio.reflection.textareaPlaceholder}
        />
      </div>

      <div className={styles.controlsRow}>
        <Button variant="secondary" onClick={handleReset}>
          {t.studio.reflection.clearNotes}
        </Button>
        <Button variant="ghost" onClick={onExit}>
          {t.common.exit}
        </Button>
      </div>

      <div className={styles.unsafeBox}>
        <span>{t.studio.reflection.unsafePromptLabel}</span>
        <div className={styles.controlsRow}>
          <Button variant="crisis" to={ROUTES.EMERGENCY}>
            {t.nav.emergency}
          </Button>
          <Button variant="secondary" href="tel:14416">
            {t.common.callTeleManas}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ReflectionPrompts
