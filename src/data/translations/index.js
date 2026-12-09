import en from './en.json'
import hi from './hi.json'
import kn from './kn.json'

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
]

export const translations = {
  en,
  hi,
  kn,
}

export function getLocalizedField(field, language = 'en') {
  if (!field) return ''
  if (typeof field === 'string') return field
  return field[language] || field.en || ''
}

export function formatMessage(template, values = {}) {
  if (typeof template !== 'string') return ''
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  )
}
