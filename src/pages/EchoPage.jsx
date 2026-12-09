import { useEffect, useState } from 'react'
import { checkEchoHealth, queryEchoAssistant } from '@api/echoClient'
import Badge from '@components/common/Badge'
import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import CrisisOverridePanel from '@components/echo/CrisisOverridePanel'
import ResourceCardList from '@components/echo/ResourceCardList'
import echoResponses from '@data/echoResponses.json'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import { SAFETY_LEVELS } from '@safety/crisisProtocol'
import styles from './EchoPage.module.css'

export function EchoPage() {
  const { t, language } = useI18n()
  const [health, setHealth] = useState({
    checked: false,
    backendReachable: false,
    aiConfigured: false,
  })
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [safetyState, setSafetyState] = useState({
    level: SAFETY_LEVELS.NONE,
    mode: 'normal',
  })

  useEffect(() => {
    let active = true
    checkEchoHealth().then((status) => {
      if (active) {
        setHealth({ checked: true, ...status })
      }
    })
    return () => {
      active = false
    }
  }, [])

  const submitQuery = async (text, { directDangerSelected = false } = {}) => {
    const trimmed = String(text || '').trim()
    if (!trimmed && !directDangerSelected) return

    const userEntry = trimmed
      ? {
          id: `u-${Date.now()}`,
          role: 'user',
          text: trimmed,
        }
      : null

    const nextHistory = userEntry ? [...messages, userEntry] : messages
    if (userEntry) {
      setMessages(nextHistory)
      setInputValue('')
    }

    setIsLoading(true)
    const result = await queryEchoAssistant({
      message: trimmed,
      history: nextHistory,
      language,
      directDangerSelected,
    })
    setIsLoading(false)

    if (typeof result.aiAvailable === 'boolean') {
      setHealth((prev) => ({
        ...prev,
        checked: true,
        aiConfigured: result.aiAvailable,
      }))
    }

    if (result.safety && result.safety.level >= SAFETY_LEVELS.RISK) {
      setSafetyState({
        level: result.safety.level,
        mode: result.safety.mode,
      })
      return
    }

    if (result.safety && result.safety.level === SAFETY_LEVELS.DISTRESS) {
      setSafetyState({
        level: SAFETY_LEVELS.DISTRESS,
        mode: 'distress',
      })
    }

    const assistantText =
      result.replyText ||
      (result.resources.length > 0
        ? t.echo.retrievalPrefix
        : t.echo.noMatchFallback)

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: assistantText,
        resources: result.resources || [],
        guideLinks: result.guideLinks || [],
        safetyLevel: result.safety?.level || SAFETY_LEVELS.NONE,
      },
    ])
  }

  const handleFormSubmit = (event) => {
    event.preventDefault()
    submitQuery(inputValue)
  }

  const handleClearChat = () => {
    setMessages([])
    setSafetyState({ level: SAFETY_LEVELS.NONE, mode: 'normal' })
  }

  const isCrisisOverrideActive = safetyState.level >= SAFETY_LEVELS.RISK
  const suggested =
    echoResponses.suggestedQuestions[language] ||
    echoResponses.suggestedQuestions.en

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.echo.eyebrow}</p>
        <h1 className={styles.title}>{t.echo.title}</h1>
        <p className={styles.subtitle}>{t.echo.subtitle}</p>
      </header>

      <div className={styles.layoutGrid}>
        <aside className={styles.infoStack} aria-label={t.echo.capabilityTitle}>
          <Card>
            <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.5rem' }}>
              {t.echo.capabilityTitle}
            </h2>
            <ul className={styles.list}>
              {t.echo.canList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <hr
              style={{
                border: 0,
                borderTop: '1px solid var(--color-border)',
                margin: '1rem 0',
              }}
            />
            <ul className={styles.list}>
              {t.echo.cannotList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>

          <Card tone="sage">
            <p style={{ margin: 0, fontSize: 'var(--text-xs)' }}>
              {t.echo.privacyNotice}
            </p>
          </Card>
        </aside>

        <div className={styles.chatCard}>
          {health.checked && !health.aiConfigured && (
            <div className={styles.unavailableBox} role="status">
              <strong>{t.echo.serviceUnavailableTitle}:</strong>{' '}
              {t.echo.serviceUnavailableBody}
            </div>
          )}

          <Card className={styles.chatCard}>
            <div className={styles.chatTopBar}>
              <Button
                variant="crisis"
                onClick={() => submitQuery('', { directDangerSelected: true })}
              >
                {t.echo.immediateDangerBtn}
              </Button>
              <Button variant="ghost" onClick={handleClearChat}>
                {t.echo.clearChat}
              </Button>
            </div>

            {isCrisisOverrideActive ? (
              <CrisisOverridePanel
                safetyLevel={safetyState.level}
                onResetSafetyMode={() =>
                  setSafetyState({ level: SAFETY_LEVELS.NONE, mode: 'normal' })
                }
              />
            ) : (
              <>
                {safetyState.level === SAFETY_LEVELS.DISTRESS && (
                  <div className={styles.distressBanner} role="status">
                    <div>
                      <Badge tone="apricot">{t.crisis.level1Badge}</Badge>
                    </div>
                    <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
                      {t.crisis.level1Guidance}
                    </p>
                    <div className={styles.suggestedRow}>
                      <Button
                        variant="secondary"
                        to={`${ROUTES.SELF_HELP}?activity=breathing`}
                      >
                        {t.nav.selfHelp}
                      </Button>
                      <Button variant="primary" href="tel:14416">
                        {t.common.callTeleManas}
                      </Button>
                    </div>
                  </div>
                )}

                <div>
                  <p
                    style={{
                      margin: '0 0 0.5rem',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 700,
                    }}
                  >
                    {t.echo.suggestedTitle}
                  </p>
                  <div className={styles.suggestedRow}>
                    {suggested.map((question) => (
                      <button
                        key={question}
                        type="button"
                        className={styles.suggestedBtn}
                        onClick={() => submitQuery(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.messages} aria-live="polite">
                  <div className={`${styles.msg} ${styles.msgAssistant}`.trim()}>
                    <p style={{ margin: 0 }}>{t.echo.welcomeMessage}</p>
                  </div>

                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`${styles.msg} ${
                        msg.role === 'user' ? styles.msgUser : styles.msgAssistant
                      }`.trim()}
                    >
                      <p style={{ margin: 0 }}>{msg.text}</p>
                      {msg.guideLinks?.length > 0 && (
                        <div
                          className={styles.suggestedRow}
                          style={{ marginTop: '0.75rem' }}
                        >
                          {msg.guideLinks.map((link) => (
                            <Button
                              key={link.route}
                              variant="soft"
                              to={link.route}
                            >
                              {link.label}
                            </Button>
                          ))}
                        </div>
                      )}
                      {msg.resources?.length > 0 && (
                        <div style={{ marginTop: '0.75rem' }}>
                          <p
                            style={{
                              margin: '0 0 0.25rem',
                              fontSize: 'var(--text-xs)',
                              fontWeight: 700,
                            }}
                          >
                            {t.echo.resourcesFound}
                          </p>
                          <ResourceCardList resources={msg.resources} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <form className={styles.composer} onSubmit={handleFormSubmit}>
                  <label htmlFor="echo-input" className="sr-only">
                    {t.echo.inputLabel}
                  </label>
                  <div className={styles.inputRow}>
                    <input
                      id="echo-input"
                      type="text"
                      className={styles.input}
                      value={inputValue}
                      onChange={(event) => setInputValue(event.target.value)}
                      placeholder={t.echo.inputPlaceholder}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isLoading || !inputValue.trim()}
                    >
                      {isLoading ? t.echo.sending : t.echo.send}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </Card>
        </div>
      </div>

      <EmergencyBanner />
    </div>
  )
}

export default EchoPage
