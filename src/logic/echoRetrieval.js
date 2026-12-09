import articles from '@data/articles.json'
import echoResponses from '@data/echoResponses.json'
import helplines from '@data/helplines.json'
import mythsFacts from '@data/mythsFacts.json'
import pathwayData from '@data/pathway.json'
import selfHelpData from '@data/selfHelp.json'
import { getLocalizedField } from '@data/translations'

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[\s,?.!;:'"()/-]+/)
    .filter((token) => token.length >= 2)
}

function scoreMatch(tokens, corpus) {
  const haystack = corpus.toLowerCase()
  return tokens.reduce((score, token) => {
    if (haystack.includes(token)) {
      return score + (token.length >= 5 ? 2 : 1)
    }
    return score
  }, 0)
}

/**
 * Pure, deterministic retrieval over approved MindBridge resources.
 * Used both as grounding context for optional server AI and as verified static
 * fallback when live AI is unavailable or unconfigured.
 */
export function retrieveMindBridgeResources(query, language = 'en') {
  const tokens = tokenize(query)
  const resources = []

  // 1. Check approved static Echo guides
  const matchedGuide = echoResponses.guides.find((guide) =>
    guide.keywords.some((kw) => query.toLowerCase().includes(kw.toLowerCase())),
  )

  // 2. Score helplines
  helplines.forEach((item) => {
    const corpus = [
      item.name.en,
      item.name[language] || '',
      item.phone,
      item.state,
      item.city,
      item.description.en,
      item.description[language] || '',
      item.languages.en,
    ].join(' ')

    const score = scoreMatch(tokens, corpus)
    if (score > 0) {
      resources.push({
        type: 'helpline',
        score,
        id: item.id,
        title: `${getLocalizedField(item.name, language)} (${item.phone})`,
        summary: getLocalizedField(item.description, language),
        route: `/directory?q=${encodeURIComponent(item.phone)}`,
        sourceLabel: item.sourceLabel,
        externalUrl: item.officialUrl,
      })
    }
  })

  // 3. Score articles
  articles.forEach((article) => {
    const corpus = [
      article.title.en,
      article.title[language] || '',
      article.summary.en,
      article.summary[language] || '',
      article.category.en,
    ].join(' ')
    const score = scoreMatch(tokens, corpus)
    if (score > 0) {
      resources.push({
        type: 'article',
        score,
        id: article.id,
        title: getLocalizedField(article.title, language),
        summary: getLocalizedField(article.summary, language),
        route: `/awareness?article=${article.id}`,
        sourceLabel: article.sources[0]?.label || 'MindBridge Awareness',
        externalUrl: article.sources[0]?.url || null,
      })
    }
  })

  // 4. Score self-help activities
  selfHelpData.activities.forEach((activity) => {
    const corpus = [
      activity.title.en,
      activity.title[language] || '',
      activity.summary.en,
      activity.summary[language] || '',
    ].join(' ')
    const score = scoreMatch(tokens, corpus)
    if (score > 0) {
      resources.push({
        type: 'self-help',
        score,
        id: activity.id,
        title: getLocalizedField(activity.title, language),
        summary: getLocalizedField(activity.summary, language),
        route: `/self-help?activity=${activity.id}`,
        sourceLabel: 'MindBridge Self-Help Studio',
        externalUrl: null,
      })
    }
  })

  // 5. Score pathway tracks
  pathwayData.tracks.forEach((track) => {
    const corpus = [
      track.title.en,
      track.title[language] || '',
      track.summary.en,
      track.summary[language] || '',
    ].join(' ')
    const score = scoreMatch(tokens, corpus)
    if (score > 0) {
      resources.push({
        type: 'pathway',
        score,
        id: track.id,
        title: getLocalizedField(track.title, language),
        summary: getLocalizedField(track.summary, language),
        route: `/pathway?track=${track.id}`,
        sourceLabel: 'MindBridge Pathway',
        externalUrl: null,
      })
    }
  })

  // 6. Score myths & facts
  mythsFacts.forEach((item) => {
    const corpus = [
      item.myth.en,
      item.myth[language] || '',
      item.fact.en,
      item.fact[language] || '',
    ].join(' ')
    const score = scoreMatch(tokens, corpus)
    if (score > 0) {
      resources.push({
        type: 'myth-fact',
        score,
        id: item.id,
        title: getLocalizedField(item.myth, language),
        summary: getLocalizedField(item.fact, language),
        route: '/myths-facts',
        sourceLabel: item.sourceLabel,
        externalUrl: item.sourceUrl,
      })
    }
  })

  resources.sort((a, b) => b.score - a.score)

  return {
    guide: matchedGuide
      ? {
          text: getLocalizedField(matchedGuide.response, language),
          links: matchedGuide.links.map((link) => ({
            label: getLocalizedField(link.label, language),
            route: link.route,
          })),
        }
      : null,
    resources: resources.slice(0, 4),
  }
}
