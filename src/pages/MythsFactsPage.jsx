import { useMemo, useState } from 'react'
import Badge from '@components/common/Badge'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import mythsFacts from '@data/mythsFacts.json'
import { useI18n } from '@hooks/useI18n'
import styles from './MythsFactsPage.module.css'

export function MythsFactsPage() {
  const { t, localize } = useI18n()
  const [keyword, setKeyword] = useState('')

  const visibleEntries = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return mythsFacts
    return mythsFacts.filter((entry) => {
      const mythText = localize(entry.myth).toLowerCase()
      const factText = localize(entry.fact).toLowerCase()
      return (
        mythText.includes(q) ||
        factText.includes(q) ||
        entry.myth.en.toLowerCase().includes(q) ||
        entry.fact.en.toLowerCase().includes(q)
      )
    })
  }, [keyword, localize])

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.myths.eyebrow}</p>
        <h1 className={styles.title}>{t.myths.title}</h1>
        <p className={styles.subtitle}>{t.myths.subtitle}</p>
      </header>

      <div className={styles.filterBar}>
        <label htmlFor="myths-filter" className={styles.label}>
          {t.myths.filterLabel}
        </label>
        <input
          id="myths-filter"
          type="search"
          className={styles.input}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder={t.myths.filterPlaceholder}
        />
      </div>

      <div className={styles.grid}>
        {visibleEntries.map((item) => (
          <Card key={item.id} as="article" className={styles.card}>
            <div>
              <Badge tone="rose">{t.myths.mythLabel}</Badge>
              <h2 className={styles.mythText}>{localize(item.myth)}</h2>

              <div className={styles.factBox}>
                <Badge tone="sage">{t.myths.factLabel}</Badge>
                <p className={styles.factText}>{localize(item.fact)}</p>
              </div>
            </div>

            <div className={styles.source}>
              {t.common.source}:{' '}
              <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                {item.sourceLabel} ↗
              </a>
            </div>
          </Card>
        ))}
      </div>

      <EmergencyBanner />
    </div>
  )
}

export default MythsFactsPage
