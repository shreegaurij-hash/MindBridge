export const ROUTES = {
  HOME: '/',
  PATHWAY: '/pathway',
  SELF_HELP: '/self-help',
  DIRECTORY: '/directory',
  AWARENESS: '/awareness',
  MYTHS: '/myths-facts',
  ECHO: '/echo',
  EMERGENCY: '/emergency',
  PRIVACY: '/privacy',
  ABOUT: '/about',
  SCOPE: '/scope-limitations',
  SOURCES: '/sources-verification',
}

export const KNOWN_PATHS = new Set(Object.values(ROUTES))

export function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/'
  const cleaned = pathname.replace(/\/+$/, '')
  return KNOWN_PATHS.has(cleaned) ? cleaned : ROUTES.HOME
}

export function parseLocation(locationLike = window.location) {
  const pathname = normalizePathname(locationLike.pathname)
  const searchParams = new URLSearchParams(locationLike.search || '')
  const query = {}
  for (const [key, value] of searchParams.entries()) {
    query[key] = value
  }
  return { pathname, query }
}

export function buildPath(pathname, query = {}) {
  const cleanPath = normalizePathname(pathname)
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  })
  const search = params.toString()
  return search ? `${cleanPath}?${search}` : cleanPath
}
