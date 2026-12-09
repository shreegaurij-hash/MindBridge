import { getLocalizedField } from '@data/translations'

export function extractDirectoryOptions(helplines) {
  const states = new Set()
  const citiesByState = new Map()
  const categories = new Set()
  const providers = new Set()

  helplines.forEach((entry) => {
    if (entry.state) {
      states.add(entry.state)
      if (!citiesByState.has(entry.state)) {
        citiesByState.set(entry.state, new Set())
      }
      if (entry.city) {
        citiesByState.get(entry.state).add(entry.city)
      }
    }
    if (entry.category) categories.add(entry.category)
    if (entry.providerType) providers.add(entry.providerType)
  })

  return {
    states: Array.from(states).sort((a, b) => {
      if (a === 'All India') return -1
      if (b === 'All India') return 1
      return a.localeCompare(b)
    }),
    citiesByState,
    allCities: Array.from(
      new Set(helplines.map((entry) => entry.city).filter(Boolean)),
    ).sort((a, b) => {
      if (a === 'All India') return -1
      if (b === 'All India') return 1
      return a.localeCompare(b)
    }),
    categories: Array.from(categories),
    providers: Array.from(providers),
  }
}

export function filterHelplines(helplines, filters = {}, language = 'en') {
  const {
    query = '',
    state = 'all',
    city = 'all',
    category = 'all',
    providerType = 'all',
  } = filters

  const q = query.trim().toLowerCase()

  return helplines.filter((entry) => {
    if (state !== 'all') {
      // When filtering by a specific state, include both that state and Pan-India services unless user strictly picks city
      const matchesState = entry.state === state || entry.state === 'All India'
      if (!matchesState) return false
    }

    if (city !== 'all') {
      const matchesCity = entry.city === city || entry.city === 'All India'
      if (!matchesCity) return false
    }

    if (category !== 'all' && entry.category !== category) {
      return false
    }

    if (providerType !== 'all' && entry.providerType !== providerType) {
      return false
    }

    if (!q) return true

    const searchableParts = [
      getLocalizedField(entry.name, language),
      entry.name.en,
      entry.phone,
      entry.alternatePhone || '',
      getLocalizedField(entry.description, language),
      getLocalizedField(entry.operatedBy, language),
      getLocalizedField(entry.languages, language),
      entry.state,
      entry.city,
    ]

    return searchableParts.some((part) => part.toLowerCase().includes(q))
  })
}
