import { useMemo, useState } from 'react'
import Badge from '@components/common/Badge'
import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import helplines from '@data/helplines.json'
import { useI18n } from '@hooks/useI18n'
import { useRouter } from '@hooks/useRouter'
import { extractDirectoryOptions, filterHelplines } from '@logic/directoryFilter'
import styles from './DirectoryPage.module.css'

export function DirectoryPage() {
  const { t, language, localize, format } = useI18n()
  const { query } = useRouter()

  const [searchQuery, setSearchQuery] = useState(query.q || '')
  const [stateFilter, setStateFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [providerFilter, setProviderFilter] = useState('all')

  const options = useMemo(() => extractDirectoryOptions(helplines), [])

  const availableCities = useMemo(() => {
    if (stateFilter === 'all') return options.allCities
    const set = options.citiesByState.get(stateFilter)
    if (!set) return ['All India']
    return Array.from(new Set(['All India', ...set]))
  }, [stateFilter, options])

  const filtered = useMemo(
    () =>
      filterHelplines(
        helplines,
        {
          query: searchQuery,
          state: stateFilter,
          city: cityFilter,
          category: categoryFilter,
          providerType: providerFilter,
        },
        language,
      ),
    [searchQuery, stateFilter, cityFilter, categoryFilter, providerFilter, language],
  )

  const handleStateChange = (nextState) => {
    setStateFilter(nextState)
    setCityFilter('all')
  }

  const handleClear = () => {
    setSearchQuery('')
    setStateFilter('all')
    setCityFilter('all')
    setCategoryFilter('all')
    setProviderFilter('all')
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.directory.eyebrow}</p>
        <h1 className={styles.title}>{t.directory.title}</h1>
        <p className={styles.subtitle}>{t.directory.subtitle}</p>
      </header>

      <div className={styles.distinction}>{t.directory.distinctionNote}</div>

      <Card className={styles.filterCard}>
        <div className={styles.filterGrid}>
          <div className={`${styles.field} ${styles.fieldWide}`.trim()}>
            <label htmlFor="directory-search" className={styles.label}>
              {t.directory.searchLabel}
            </label>
            <input
              id="directory-search"
              type="search"
              className={styles.input}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t.directory.searchPlaceholder}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="directory-state" className={styles.label}>
              {t.directory.stateLabel}
            </label>
            <select
              id="directory-state"
              className={styles.select}
              value={stateFilter}
              onChange={(event) => handleStateChange(event.target.value)}
            >
              <option value="all">{t.directory.allStates}</option>
              {options.states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="directory-city" className={styles.label}>
              {t.directory.cityLabel}
            </label>
            <select
              id="directory-city"
              className={styles.select}
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
            >
              <option value="all">{t.directory.allCities}</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="directory-category" className={styles.label}>
              {t.directory.categoryLabel}
            </label>
            <select
              id="directory-category"
              className={styles.select}
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">{t.directory.allCategories}</option>
              {options.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {t.directory.categories[cat] || cat}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="directory-provider" className={styles.label}>
              {t.directory.providerLabel}
            </label>
            <select
              id="directory-provider"
              className={styles.select}
              value={providerFilter}
              onChange={(event) => setProviderFilter(event.target.value)}
            >
              <option value="all">{t.directory.allProviders}</option>
              {options.providers.map((prov) => (
                <option key={prov} value={prov}>
                  {t.directory.providerTypes[prov] || prov}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.filterFooter}>
          <span className={styles.count} aria-live="polite">
            {format(t.directory.resultsCount, { count: filtered.length })}
          </span>
          <Button variant="secondary" onClick={handleClear}>
            {t.directory.clearFilters}
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <p style={{ margin: 0 }}>{t.directory.noResults}</p>
        </Card>
      ) : (
        <div className={styles.cardsGrid}>
          {filtered.map((entry) => (
            <Card key={entry.id} as="article" className={styles.entryCard}>
              <div>
                <div className={styles.badges}>
                  <Badge tone={entry.isEmergencyOnly ? 'crisis' : 'sage'}>
                    {t.directory.categories[entry.category] || entry.category}
                  </Badge>
                  <Badge tone="butter">
                    {t.directory.providerTypes[entry.providerType] || entry.providerType}
                  </Badge>
                  <Badge
                    tone={
                      entry.verificationStatus === 'verified' ? 'default' : 'apricot'
                    }
                  >
                    {t.directory.verification[entry.verificationStatus] ||
                      entry.verificationStatus}
                  </Badge>
                </div>

                <h2 className={styles.entryTitle}>{localize(entry.name)}</h2>
                <p className={styles.entryDesc}>{localize(entry.description)}</p>

                <dl className={styles.metaList}>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.directory.hoursLabel}</dt>
                    <dd className={styles.metaVal}>{localize(entry.hours)}</dd>
                  </div>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.directory.coverageLabel}</dt>
                    <dd className={styles.metaVal}>
                      {entry.city === entry.state
                        ? entry.state
                        : `${entry.city}, ${entry.state}`}
                    </dd>
                  </div>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.directory.audienceLabel}</dt>
                    <dd className={styles.metaVal}>{localize(entry.audience)}</dd>
                  </div>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.directory.languagesLabel}</dt>
                    <dd className={styles.metaVal}>{localize(entry.languages)}</dd>
                  </div>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.directory.operatedByLabel}</dt>
                    <dd className={styles.metaVal}>{localize(entry.operatedBy)}</dd>
                  </div>
                  <div className={styles.metaRow}>
                    <dt className={styles.metaTerm}>{t.common.lastVerified}</dt>
                    <dd className={styles.metaVal}>{entry.lastVerified}</dd>
                  </div>
                </dl>
              </div>

              <div className={styles.cardActions}>
                <Button
                  variant={entry.isEmergencyOnly ? 'crisis' : 'primary'}
                  href={entry.telHref}
                >
                  {format(t.directory.callPrimary, { phone: entry.phone })}
                </Button>
                {entry.alternatePhone && (
                  <Button
                    variant="secondary"
                    href={`tel:${entry.alternatePhone.replace(/[^\d+]/g, '')}`}
                  >
                    {format(t.directory.alternateNumber, {
                      phone: entry.alternatePhone,
                    })}
                  </Button>
                )}
                <a
                  href={entry.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.sourceLink}
                >
                  {t.common.officialWebsite}: {entry.sourceLabel} ↗
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}

      <EmergencyBanner />
    </div>
  )
}

export default DirectoryPage
