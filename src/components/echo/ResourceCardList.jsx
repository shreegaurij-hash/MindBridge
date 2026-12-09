import AppLink from '@components/common/AppLink'
import Badge from '@components/common/Badge'
import { useI18n } from '@hooks/useI18n'
import styles from './ResourceCardList.module.css'

export function ResourceCardList({ resources = [] }) {
  const { t } = useI18n()

  if (!resources.length) return null

  return (
    <div className={styles.list}>
      {resources.map((res) => (
        <div key={`${res.type}-${res.id}`} className={styles.item}>
          <div>
            <Badge tone="sage">{res.type}</Badge>
          </div>
          <h4 className={styles.title}>{res.title}</h4>
          <p className={styles.summary}>{res.summary}</p>
          <div className={styles.links}>
            <AppLink to={res.route}>{t.common.learnMore} →</AppLink>
            {res.externalUrl && (
              <a
                href={res.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {res.sourceLabel} ↗
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ResourceCardList
