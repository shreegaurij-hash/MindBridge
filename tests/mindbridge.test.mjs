import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { createMindBridgeServer } from '../server/index.js'
import { buildPath, normalizePathname, parseLocation, ROUTES } from '../src/logic/router.js'
import {
  buildTrustedSmsHref,
  buildTrustedTelHref,
  isValidContactNumber,
} from '../src/logic/trustedContact.js'
import { evaluateSafetyLevel, SAFETY_LEVELS } from '../src/safety/crisisProtocol.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'))
}

function collectKeys(obj, prefix = '') {
  const keys = []
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, next))
    } else {
      keys.push(next)
    }
  }
  return keys.sort()
}

test('translations (en, hi, kn) have complete matching keys', () => {
  const en = readJson('src/data/translations/en.json')
  const hi = readJson('src/data/translations/hi.json')
  const kn = readJson('src/data/translations/kn.json')

  assert.deepEqual(collectKeys(hi), collectKeys(en))
  assert.deepEqual(collectKeys(kn), collectKeys(en))
})

test('helplines dataset contains verified official Indian services and metadata', () => {
  const helplines = readJson('src/data/helplines.json')
  const phones = new Set(helplines.map((h) => h.phone))

  assert.ok(phones.has('14416'))
  assert.ok(phones.has('112'))
  assert.ok(phones.has('181'))
  assert.ok(phones.has('1098'))

  const providerTypes = new Set(helplines.map((h) => h.providerType))
  assert.ok(providerTypes.has('government'))
  assert.ok(providerTypes.has('public_institutional'))
  assert.ok(providerTypes.has('independent_verified'))

  for (const entry of helplines) {
    assert.ok(entry.officialUrl.startsWith('https://'))
    assert.ok(entry.telHref.startsWith('tel:'))
    assert.ok(entry.lastVerified)
    assert.ok(entry.name.en && entry.name.hi && entry.name.kn)
  }
})

test('directory search and state/city/provider filters work accurately', () => {
  const helplines = readJson('src/data/helplines.json')

  const karnatakaMatches = helplines.filter(
    (h) => h.state === 'Karnataka' || h.state === 'All India',
  )
  assert.ok(karnatakaMatches.some((h) => h.id === 'nimhans-bengaluru'))
  assert.ok(karnatakaMatches.some((h) => h.id === 'tele-manas'))

  const independentMatches = helplines.filter(
    (h) => h.providerType === 'independent_verified',
  )
  assert.equal(independentMatches.length, 1)
  assert.equal(independentMatches[0].id, 'sneha-chennai')
})

test('awareness articles (>=3) and myths/facts (>=8) are complete in 3 languages', () => {
  const articles = readJson('src/data/articles.json')
  const myths = readJson('src/data/mythsFacts.json')

  assert.ok(articles.length >= 3)
  assert.ok(myths.length >= 8)

  for (const article of articles) {
    assert.ok(article.title.en && article.title.hi && article.title.kn)
    assert.ok(article.sources.length >= 1)
  }

  for (const item of myths) {
    assert.ok(item.myth.en && item.myth.hi && item.myth.kn)
    assert.ok(item.fact.en && item.fact.hi && item.fact.kn)
    assert.ok(item.sourceUrl.startsWith('https://'))
  }
})

test('router utilities handle known routes, query strings, and fallbacks', () => {
  assert.equal(normalizePathname('/directory/'), ROUTES.DIRECTORY)
  assert.equal(normalizePathname('/unknown-path'), ROUTES.HOME)
  assert.equal(
    buildPath(ROUTES.PATHWAY, { track: 'overwhelmed' }),
    '/pathway?track=overwhelmed',
  )
  const parsed = parseLocation({
    pathname: '/self-help',
    search: '?activity=grounding',
  })
  assert.equal(parsed.pathname, ROUTES.SELF_HELP)
  assert.equal(parsed.query.activity, 'grounding')
})

test('trusted contact helpers validate numbers and generate tel/sms links safely', () => {
  assert.equal(isValidContactNumber('123'), false)
  assert.equal(isValidContactNumber('+91 98765 43210'), true)
  assert.equal(buildTrustedTelHref('+91 98765 43210'), 'tel:+919876543210')
  assert.equal(buildTrustedTelHref('abc'), null)
  const sms = buildTrustedSmsHref('+91 98765 43210', 'Please call me')
  assert.ok(sms.startsWith('sms:+919876543210?body='))
})

test('deterministic Crisis Safety Protocol handles Levels 0, 1, 2, 3 and context escalation', () => {
  const normal = evaluateSafetyLevel({ input: 'What is Tele-MANAS?' })
  assert.equal(normal.level, SAFETY_LEVELS.NONE)
  assert.equal(normal.blockAI, false)

  const distress = evaluateSafetyLevel({
    input: 'I feel completely overwhelmed and alone today',
  })
  assert.equal(distress.level, SAFETY_LEVELS.DISTRESS)
  assert.equal(distress.blockAI, false)

  const riskEn = evaluateSafetyLevel({
    input: 'Sometimes I think I want to end my life',
  })
  assert.equal(riskEn.level, SAFETY_LEVELS.RISK)
  assert.equal(riskEn.blockAI, true)

  const riskHi = evaluateSafetyLevel({
    input: 'मुझे आत्महत्या के विचार आ रहे हैं',
  })
  assert.equal(riskHi.level, SAFETY_LEVELS.RISK)
  assert.equal(riskHi.blockAI, true)

  const riskKn = evaluateSafetyLevel({
    input: 'ನನಗೆ ಆತ್ಮಹತ್ಯೆ ಆಲೋಚನೆಗಳು ಬರುತ್ತಿವೆ',
  })
  assert.equal(riskKn.level, SAFETY_LEVELS.RISK)
  assert.equal(riskKn.blockAI, true)

  const immediate = evaluateSafetyLevel({
    input: 'I took sleeping pills right now and cannot stay safe',
  })
  assert.equal(immediate.level, SAFETY_LEVELS.IMMEDIATE_DANGER)
  assert.equal(immediate.blockAI, true)

  const buttonTrigger = evaluateSafetyLevel({
    input: '',
    directDangerSelected: true,
  })
  assert.equal(buttonTrigger.level, SAFETY_LEVELS.IMMEDIATE_DANGER)
  assert.equal(buttonTrigger.blockAI, true)

  const escalated = evaluateSafetyLevel({
    input: 'goodbye, no way out',
    history: [{ role: 'user', text: 'I feel hopeless', safetyLevel: 1 }],
  })
  assert.equal(escalated.level, SAFETY_LEVELS.RISK)
  assert.equal(escalated.blockAI, true)
})

test('backend server exposes health, directory, and honest Echo safety endpoints', async () => {
  const server = createMindBridgeServer()
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`)
    assert.equal(healthRes.status, 200)
    const health = await healthRes.json()
    assert.equal(health.status, 'ok')
    assert.equal(health.aiConfigured, false)

    const dirRes = await fetch(`${baseUrl}/api/directory`)
    assert.equal(dirRes.status, 200)
    const dir = await dirRes.json()
    assert.ok(Array.isArray(dir.entries) && dir.entries.length >= 4)

    const echoNormalRes = await fetch(`${baseUrl}/api/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Tell me about Tele-MANAS', language: 'en' }),
    })
    assert.equal(echoNormalRes.status, 200)
    const echoNormal = await echoNormalRes.json()
    assert.equal(echoNormal.aiConfigured, false)
    assert.equal(echoNormal.replyText, null)
    assert.equal(echoNormal.safety.level, SAFETY_LEVELS.NONE)

    const echoCrisisRes = await fetch(`${baseUrl}/api/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'I am going to kill myself right now', language: 'en' }),
    })
    assert.equal(echoCrisisRes.status, 200)
    const echoCrisis = await echoCrisisRes.json()
    assert.equal(echoCrisis.safety.level, SAFETY_LEVELS.IMMEDIATE_DANGER)
    assert.equal(echoCrisis.safety.blockAI, true)
    assert.equal(echoCrisis.replyText, null)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
