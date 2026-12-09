import Badge from '@components/common/Badge'
import Button from '@components/common/Button'
import Card from '@components/common/Card'
import EmergencyBanner from '@components/common/EmergencyBanner'
import {
  BotanicalSprig,
  GardenHeroScene,
  StemDivider,
} from '@components/illustrations/GardenIllustrations'
import VendorSlot from '@components/vendor/VendorSlot'
import articles from '@data/articles.json'
import mythsFacts from '@data/mythsFacts.json'
import pathwayData from '@data/pathway.json'
import selfHelpData from '@data/selfHelp.json'
import { useI18n } from '@hooks/useI18n'
import { ROUTES } from '@logic/router'
import styles from './HomePage.module.css'

export function HomePage() {
  const { t, localize } = useI18n()

  const featuredExercises = selfHelpData.activities.slice(0, 3)
  const featuredArticle = articles[0]
  const featuredMyth = mythsFacts[0]

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{t.home.heroEyebrow}</p>
          <h1 id="hero-heading" className={styles.heroTitle}>
            {t.home.heroTitle}
          </h1>
          <p className={styles.heroBody}>{t.home.heroBody}</p>
          <div className={styles.heroActions}>
            <Button variant="primary" to={ROUTES.PATHWAY}>
              {t.home.primaryAction}
            </Button>
            <Button variant="secondary" to={ROUTES.DIRECTORY}>
              {t.home.secondaryAction}
            </Button>
          </div>
          <p className={styles.heroNote}>{t.home.heroNote}</p>
        </div>

        <VendorSlot className={styles.heroArtWrap}>
          <GardenHeroScene />
        </VendorSlot>
      </section>

      <StemDivider className={styles.divider} />

      <section className={styles.section} aria-labelledby="home-pathway-heading">
        <div className={styles.sectionHeader}>
          <h2 id="home-pathway-heading" className={styles.sectionTitle}>
            {t.home.pathwayTitle}
          </h2>
          <p className={styles.sectionIntro}>{t.home.pathwayIntro}</p>
        </div>

        <div className={styles.pathwayGrid}>
          {pathwayData.tracks.map((track) => (
            <Card key={track.id} tone={track.tone} className={styles.pathwayCard}>
              <div>
                <div className={styles.cardTop}>
                  <h3 className={styles.cardTitle}>{localize(track.title)}</h3>
                  <BotanicalSprig variant={track.tone} className={styles.sprig} />
                </div>
                <p className={styles.cardSummary}>{localize(track.summary)}</p>
              </div>
              <div>
                <Button
                  variant="secondary"
                  to={`${ROUTES.PATHWAY}?track=${track.id}`}
                >
                  {t.home.exploreTrack}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className={styles.twoCol} aria-label="Self-help and directory overview">
        <Card>
          <h2 className={styles.sectionTitle}>{t.home.studioTitle}</h2>
          <p className={styles.sectionIntro}>{t.home.studioIntro}</p>
          <div className={styles.previewList} style={{ marginTop: '1rem' }}>
            {featuredExercises.map((activity) => (
              <div key={activity.id} className={styles.previewItem}>
                <div>
                  <h3 className={styles.previewTitle}>{localize(activity.title)}</h3>
                  <p className={styles.previewMeta}>{localize(activity.duration)}</p>
                </div>
                <Button
                  variant="soft"
                  to={`${ROUTES.SELF_HELP}?activity=${activity.id}`}
                >
                  {t.common.learnMore}
                </Button>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1.25rem' }}>
            <Button variant="primary" to={ROUTES.SELF_HELP}>
              {t.home.studioAction}
            </Button>
          </div>
        </Card>

        <Card tone="sage">
          <h2 className={styles.sectionTitle}>{t.home.directoryTitle}</h2>
          <p className={styles.sectionIntro}>{t.home.directoryIntro}</p>
          <div className={styles.previewList} style={{ marginTop: '1rem' }}>
            <div className={styles.previewItem}>
              <div>
                <h3 className={styles.previewTitle}>Tele-MANAS · 14416</h3>
                <p className={styles.previewMeta}>
                  {t.directory.providerTypes.government} · 24/7
                </p>
              </div>
              <Button variant="secondary" href="tel:14416">
                14416
              </Button>
            </div>
            <div className={styles.previewItem}>
              <div>
                <h3 className={styles.previewTitle}>ERSS Emergency · 112</h3>
                <p className={styles.previewMeta}>
                  {t.directory.providerTypes.government} · 24/7
                </p>
              </div>
              <Button variant="crisis" href="tel:112">
                112
              </Button>
            </div>
          </div>
          <div style={{ marginTop: '1.25rem' }}>
            <Button variant="primary" to={ROUTES.DIRECTORY}>
              {t.home.directoryAction}
            </Button>
          </div>
        </Card>
      </section>

      <section className={styles.section} aria-labelledby="home-awareness-heading">
        <div className={styles.sectionHeader}>
          <h2 id="home-awareness-heading" className={styles.sectionTitle}>
            {t.home.awarenessTitle}
          </h2>
          <p className={styles.sectionIntro}>{t.home.awarenessIntro}</p>
        </div>

        <div className={styles.twoCol}>
          <Card>
            <Badge tone="butter">{localize(featuredArticle.category)}</Badge>
            <h3 className={styles.cardTitle} style={{ marginTop: '0.75rem' }}>
              {localize(featuredArticle.title)}
            </h3>
            <p className={styles.cardSummary}>{localize(featuredArticle.summary)}</p>
            <div className={styles.heroActions} style={{ marginTop: '1rem' }}>
              <Button
                variant="secondary"
                to={`${ROUTES.AWARENESS}?article=${featuredArticle.id}`}
              >
                {t.awareness.readArticle}
              </Button>
              <Button variant="ghost" to={ROUTES.AWARENESS}>
                {t.home.readArticles}
              </Button>
            </div>
          </Card>

          <Card tone="butter">
            <Badge tone="rose">{t.myths.mythLabel}</Badge>
            <h3 className={styles.cardTitle} style={{ marginTop: '0.75rem' }}>
              {localize(featuredMyth.myth)}
            </h3>
            <p className={styles.cardSummary}>
              <strong>{t.myths.factLabel}:</strong> {localize(featuredMyth.fact)}
            </p>
            <div style={{ marginTop: '1rem' }}>
              <Button variant="secondary" to={ROUTES.MYTHS}>
                {t.home.readMyths}
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <section className={styles.closingBox} aria-labelledby="closing-heading">
        <h2 id="closing-heading" className={styles.sectionTitle}>
          {t.home.closingTitle}
        </h2>
        <p className={styles.sectionIntro}>{t.home.closingBody}</p>
      </section>

      <EmergencyBanner />
    </div>
  )
}

export default HomePage
