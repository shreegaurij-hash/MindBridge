import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  formatMessage,
  getLocalizedField,
  SUPPORTED_LANGUAGES,
  translations,
} from '@data/translations'
import { EmergencyContext, I18nContext, RouterContext } from '@hooks/contexts'
import { buildPath, parseLocation, ROUTES } from '@logic/router'

const STORAGE_KEY = 'mindbridge_language'

function readInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && translations[saved]) return saved
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'en'
}

function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(readInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Ignore storage write errors
    }
  }, [language])

  const setLanguage = useCallback((nextLang) => {
    if (translations[nextLang]) {
      setLanguageState(nextLang)
    }
  }, [])

  const dict = translations[language] || translations.en

  const localize = useCallback(
    (field) => getLocalizedField(field, language),
    [language],
  )

  const format = useCallback(
    (template, values) => formatMessage(template, values),
    [],
  )

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      languages: SUPPORTED_LANGUAGES,
      t: dict,
      localize,
      format,
    }),
    [language, setLanguage, dict, localize, format],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

function RouterProvider({ children }) {
  const [route, setRoute] = useState(() => parseLocation(window.location))

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocation(window.location))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const targetUrl =
      typeof to === 'string' ? to : buildPath(to.pathname, to.query)

    const currentFull = window.location.pathname + window.location.search
    if (targetUrl !== currentFull) {
      if (options.replace) {
        window.history.replaceState({}, '', targetUrl)
      } else {
        window.history.pushState({}, '', targetUrl)
      }
    }

    setRoute(parseLocation(window.location))
    window.scrollTo({ top: 0, behavior: 'auto' })

    window.requestAnimationFrame(() => {
      const mainEl = document.getElementById('main-content')
      if (mainEl) {
        mainEl.focus({ preventScroll: true })
      }
    })
  }, [])

  const value = useMemo(
    () => ({
      pathname: route.pathname || ROUTES.HOME,
      query: route.query,
      navigate,
    }),
    [route.pathname, route.query, navigate],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

function EmergencyProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)

  const openEmergency = useCallback(() => setIsOpen(true), [])
  const closeEmergency = useCallback(() => setIsOpen(false), [])

  const value = useMemo(
    () => ({
      isOpen,
      openEmergency,
      closeEmergency,
    }),
    [isOpen, openEmergency, closeEmergency],
  )

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  )
}

export function AppProviders({ children }) {
  return (
    <I18nProvider>
      <RouterProvider>
        <EmergencyProvider>{children}</EmergencyProvider>
      </RouterProvider>
    </I18nProvider>
  )
}

export default AppProviders
