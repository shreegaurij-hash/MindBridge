import Badge from '@components/common/Badge'
import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import articles from '@data/articles.json'
import { useI18n } from '@hooks/useI18n'
import { useRouter } from '@hooks/useRouter'
import { ROUTES } from '@logic/router'
import styles from './AwarenessPage.module.css'

export function AwarenessPage() {
  const { t, localize } = useI18n()
  const { query, navigate } = useRouter()

  const selectedArticle = articles.find((item) => item.id === query.article)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t.awareness.eyebrow}</p>
        <h1 className={styles.title}>{t.awareness.title}</h1>
        <p className={styles.subtitle}>{t.awareness.subtitle}</p>
      </header>

      {selectedArticle ? (
        <article className={styles.reader}>
          <div>
            <Button
              variant="secondary"
              onClick={() => navigate({ pathname: ROUTES.AWARENESS })}
            >
              ← {t.awareness.allArticles}
            </Button>
          </div>

          <Card>
            <div className={styles.metaRow}>
              <Badge tone="butter">{localize(selectedArticle.category)}</Badge>
              <span className={styles.readTime}>
                {localize(selectedArticle.readTime)}
              </span>
            </div>

            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '0.75rem' }}>
              {localize(selectedArticle.title)}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              {localize(selectedArticle.summary)}
            </p>

            <div className={styles.sectionBlock}>
              {selectedArticle.sections.map((section) => (
                <section key={section.heading.en} className={styles.sectionBlock}>
                  <h3 style={{ margin: 0 }}>{localize(section.heading)}</h3>
                  {localize(section.paragraphs).map((paragraph) => (
                    <p key={paragraph} style={{ margin: 0 }}>
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <div className={styles.sourcesBox} style={{ marginTop: '1.5rem' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--text-base)' }}>
                {t.awareness.sourcesHeading}
              </h3>
              <ul className={styles.sourcesList}>
                {selectedArticle.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </article>
      ) : (
        <div className={styles.articleGrid}>
          {articles.map((article) => (
            <Card key={article.id} as="article" className={styles.articleCard}>
              <div>
                <div className={styles.metaRow}>
                  <Badge tone="butter">{localize(article.category)}</Badge>
                  <span className={styles.readTime}>
                    {localize(article.readTime)}
                  </span>
                </div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.5rem' }}>
                  {localize(article.title)}
                </h2>
                <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                  {localize(article.summary)}
                </p>
              </div>
              <div>
                <Button
                  variant="primary"
                  onClick={() =>
                    navigate({
                      pathname: ROUTES.AWARENESS,
                      query: { article: article.id },
                    })
                  }
                >
                  {t.awareness.readArticle}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <EmergencyBanner />
    </div>
  )
}

export default AwarenessPage
