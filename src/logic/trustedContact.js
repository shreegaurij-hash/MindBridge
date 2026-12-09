/**
 * Helpers for user-initiated, consent-gated trusted-person outreach.
 * Never accesses contacts, location, or persistent storage.
 */

export function sanitizePhoneNumber(raw) {
  return String(raw || '').replace(/[^\d+]/g, '')
}

export function isValidContactNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  return digits.length >= 6 && digits.length <= 15
}

export function buildTrustedTelHref(rawPhone) {
  const sanitized = sanitizePhoneNumber(rawPhone)
  return isValidContactNumber(sanitized) ? `tel:${sanitized}` : null
}

export function buildTrustedSmsHref(rawPhone, message) {
  const sanitized = sanitizePhoneNumber(rawPhone)
  if (!isValidContactNumber(sanitized)) return null
  return `sms:${sanitized}?body=${encodeURIComponent(String(message || '').trim())}`
}
