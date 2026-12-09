import { useState } from 'react'
import Button from '@components/common/Button'
import { useI18n } from '@hooks/useI18n'
import {
  buildTrustedSmsHref,
  buildTrustedTelHref,
  isValidContactNumber,
} from '@logic/trustedContact'
import { SAFETY_LEVELS } from '@safety/crisisProtocol'
import styles from './CrisisOverridePanel.module.css'

export function CrisisOverridePanel({
  safetyLevel,
  onResetSafetyMode,
  showResetButton = true,
}) {
  const { t } = useI18n()
  const [trustedName, setTrustedName] = useState('')
  const [trustedPhone, setTrustedPhone] = useState('')
  const [consentChecked, setConsentChecked] = useState(false)
  const [customMessage, setCustomMessage] = useState(t.crisis.trustedDefaultMessage)
  const [copied, setCopied] = useState(false)
  const [validationError, setValidationError] = useState('')

  const isImmediate = safetyLevel >= SAFETY_LEVELS.IMMEDIATE_DANGER
  const title = isImmediate ? t.crisis.level3Title : t.crisis.level2Title
  const bodyParagraphs = isImmediate ? t.crisis.level3Body : t.crisis.level2Body

  const messageToUse = customMessage.trim() || t.crisis.trustedDefaultMessage
  const fullMessage = trustedName.trim()
    ? `${trustedName.trim()}: ${messageToUse}`
    : messageToUse

  const canLaunchPhone = consentChecked && isValidContactNumber(trustedPhone)
  const telHref = canLaunchPhone ? buildTrustedTelHref(trustedPhone) : null
  const smsHref = canLaunchPhone
    ? buildTrustedSmsHref(trustedPhone, fullMessage)
    : null

  const handleActionCheck = (event) => {
    if (!canLaunchPhone) {
      event.preventDefault()
      setValidationError(t.crisis.trustedInvalidPhone)
    } else {
      setValidationError('')
    }
  }

  const handleCopy = async () => {
    try {
      await window.navigator.clipboard.writeText(fullMessage)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 3000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      className={styles.panel}
      role="alert"
      aria-live="assertive"
      aria-labelledby="crisis-override-title"
    >
      <h2 id="crisis-override-title" className={styles.title}>
        {title}
      </h2>

      <div className={styles.paragraphs}>
        {bodyParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <p className={styles.safetyNote}>{t.crisis.safetyNote}</p>

      <div className={styles.actionsSection}>
        <h3 className={styles.actionsHeading}>{t.crisis.actionsTitle}</h3>

        <div className={styles.actionGrid}>
          <div className={styles.actionCard}>
            <div>
              <h4 className={styles.actionCardTitle}>1. {t.common.call112}</h4>
              <p className={styles.actionCardDesc}>{t.crisis.action112Desc}</p>
            </div>
            <Button variant="crisis" href="tel:112">
              {t.common.call112}
            </Button>
          </div>

          <div className={styles.actionCard}>
            <div>
              <h4 className={styles.actionCardTitle}>2. {t.common.callTeleManas}</h4>
              <p className={styles.actionCardDesc}>{t.crisis.action14416Desc}</p>
            </div>
            <Button variant={isImmediate ? 'secondary' : 'primary'} href="tel:14416">
              {t.common.callTeleManas}
            </Button>
          </div>
        </div>

        <div className={styles.trustedCard}>
          <div>
            <h4 className={styles.actionCardTitle}>{t.crisis.trustedTitle}</h4>
            <p className={styles.actionCardDesc}>{t.crisis.trustedDesc}</p>
          </div>

          <div className={styles.fieldGrid}>
            <div className={styles.field}>
              <label htmlFor="trusted-name" className={styles.label}>
                {t.crisis.trustedNameLabel}
              </label>
              <input
                id="trusted-name"
                type="text"
                className={styles.input}
                value={trustedName}
                onChange={(event) => setTrustedName(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="trusted-phone" className={styles.label}>
                {t.crisis.trustedPhoneLabel}
              </label>
              <input
                id="trusted-phone"
                type="tel"
                className={styles.input}
                value={trustedPhone}
                onChange={(event) => {
                  setTrustedPhone(event.target.value)
                  setValidationError('')
                }}
                placeholder={t.crisis.trustedPhonePlaceholder}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="trusted-message" className={styles.label}>
              {t.crisis.trustedMessageLabel}
            </label>
            <textarea
              id="trusted-message"
              className={styles.textarea}
              value={customMessage}
              onChange={(event) => setCustomMessage(event.target.value)}
            />
          </div>

          <label className={styles.consentRow}>
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(event) => {
                setConsentChecked(event.target.checked)
                setValidationError('')
              }}
            />
            <span>{t.crisis.trustedConsentLabel}</span>
          </label>

          {validationError && (
            <p className={styles.validationMsg}>{validationError}</p>
          )}

          <div className={styles.buttonRow}>
            <Button
              variant="primary"
              href={telHref || '#trusted-phone'}
              onClick={handleActionCheck}
            >
              {t.crisis.trustedCallBtn}
            </Button>
            <Button
              variant="secondary"
              href={smsHref || '#trusted-phone'}
              onClick={handleActionCheck}
            >
              {t.crisis.trustedSmsBtn}
            </Button>
            <Button variant="soft" onClick={handleCopy}>
              {t.crisis.trustedCopyBtn}
            </Button>
            {copied && (
              <span className={styles.copiedMsg}>{t.crisis.trustedCopied}</span>
            )}
          </div>
        </div>
      </div>

      {showResetButton && (
        <div className={styles.resetWrap}>
          <Button variant="ghost" onClick={onResetSafetyMode}>
            {t.crisis.resetSafetyMode}
          </Button>
        </div>
      )}
    </section>
  )
}

export default CrisisOverridePanel
