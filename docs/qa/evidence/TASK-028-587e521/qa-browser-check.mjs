import { chromium } from 'playwright'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'

const realGif = readFileSync('tests/e2e/battle-tools/motion.gif')

const BASE = 'http://localhost:4173/pokefile/'
const EV = 'docs/qa/evidence/TASK-028-587e521'
const results = {}

mkdirSync(EV, { recursive: true })

const browser = await chromium.launch()

async function newPage(opts = {}) {
  const context = await browser.newContext(opts)
  const page = await context.newPage()
  page.on('pageerror', (e) => console.error('pageerror:', e))
  page.on('console', (m) => { if (m.type() === 'error') console.error('console.error:', m.text()) })
  return { context, page }
}

async function step(name, fn) {
  try {
    await fn()
    console.error(`STEP OK: ${name}`)
  } catch (error) {
    results[name + '_ERROR'] = String(error)
    console.error(`STEP FAILED: ${name}`, error)
  }
}

// --- 1. REAL DATA: Charizard Mega-X, OFF (no-preference), desktop 1280 light ---
await step('realMegaXOff', async () => {
  const { context, page } = await newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto(BASE + '#/pokemon/6?form=mega-x')
  const portrait = page.getByRole('group', { name: '대표 이미지', exact: true })
  const img = portrait.getByRole('img', { name: '메가리자몽X', exact: true })
  await img.waitFor({ timeout: 15000 })
  const src = await img.getAttribute('src')
  results.realMegaXOff = { src, expectGif: src?.includes('/showdown/10034.gif') }
  await page.screenshot({ path: `${EV}/real-megax-off-1280-light.png` })
  await context.close()
})

// --- 2. REAL DATA: Charizard Mega-X, ON (reduced motion), desktop 1440 dark + live toggle back ---
await step('realMegaXOn', async () => {
  const { context, page } = await newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto(BASE + '#/pokemon/6?form=mega-x')
  const portrait = page.getByRole('group', { name: '대표 이미지', exact: true })
  const img = portrait.getByRole('img', { name: '메가리자몽X', exact: true })
  await img.waitFor({ timeout: 15000 })
  const src = await img.getAttribute('src')
  results.realMegaXOn = { src, isDataPng: src?.startsWith('data:image/png') }
  await page.screenshot({ path: `${EV}/real-megax-on-1440-dark.png` })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(500)
  const srcAfterLiveToggle = await img.getAttribute('src')
  results.realMegaXLiveToggleBackToGif = { srcAfterLiveToggle, ok: srcAfterLiveToggle?.includes('/showdown/10034.gif') }
  await context.close()
})

// --- 3. REAL DATA: Koraidon sprinting-build -> base-form substitution disclosure, mobile 320 light ---
await step('realKoraidonSprintingBuild', async () => {
  const { context, page } = await newPage({ viewport: { width: 320, height: 760 }, colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.goto(BASE + '#/pokemon/1007?form=sprinting-build')
  const portrait = page.getByRole('group', { name: '대표 이미지', exact: true })
  await portrait.waitFor({ timeout: 15000 })
  await page.waitForTimeout(1500)
  const bodyText = await portrait.innerText().catch(() => '')
  const img = portrait.locator('img')
  const imgCount = await img.count()
  const altOrSrc = imgCount > 0 ? { src: await img.first().getAttribute('src'), alt: await img.first().getAttribute('alt') } : null
  const noticeVisible = await portrait.getByText('기본 모습으로 표시 중').isVisible().catch(() => false)
  const scrollWidthOk = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  results.realKoraidonSprintingBuild = { imgCount, altOrSrc, noticeVisible, scrollWidthOk, bodyTextSnippet: bodyText.slice(0, 200) }
  await page.screenshot({ path: `${EV}/real-koraidon-sprinting-build-320-light.png` })
  await context.close()
})

// --- 4. SYNTHETIC: GIF-only candidate + createImageBitmap unsupported -> static-image-unavailable guidance, not fallback ---
await step('syntheticGifOnlyUnsupportedBitmap', async () => {
  const { context, page } = await newPage({ viewport: { width: 1280, height: 900 } })
  await page.addInitScript(() => { Object.defineProperty(window, 'createImageBitmap', { value: undefined }) })
  const assets = 'https://qa-synth.example.test/'
  await page.route('https://pokeapi.co/api/v2/**', (route) => {
    const path = new URL(route.request().url()).pathname
    return route.fulfill({ json: path.endsWith('/encounters') ? [] : {} })
  })
  await page.route('https://pokeapi.co/api/v2/pokemon-species/6', (route) => route.fulfill({ json: {
    id: 6, name: 'charizard', names: [{ name: '리자몽', language: { name: 'ko', url: '' } }], genera: [], flavor_text_entries: [], evolution_chain: null, generation: { name: 'generation-i', url: '' }, varieties: [{ is_default: true, pokemon: { name: 'charizard-mega-x', url: '' } }],
  } }))
  await page.route('https://pokeapi.co/api/v2/pokemon/charizard-mega-x', (route) => route.fulfill({ json: {
    id: 10034, name: 'charizard-mega-x', height: 17, weight: 1105, abilities: [], forms: [{ name: 'charizard-mega-x', url: '' }], cries: {}, stats: [], types: [{ slot: 1, type: { name: 'fire', url: '' } }],
    sprites: { front_default: null, front_shiny: null, other: { showdown: { front_default: assets + 'synthetic.gif', front_shiny: null }, home: { front_default: null, front_shiny: null } } },
  } }))
  await page.route('https://data.pkmn.cc/**', (route) => route.fulfill({ json: {} }))
  await page.route(assets + '**', (route) => route.fulfill({ contentType: 'image/gif', headers: { 'Access-Control-Allow-Origin': '*' },
    body: Buffer.from('47494638396101000100800000ffffff000000002c00000000010001000002024401003b', 'hex') }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(BASE + '#/pokemon/6?form=mega-x')
  const portrait = page.getByRole('group', { name: '대표 이미지', exact: true })
  await portrait.waitFor({ timeout: 15000 })
  await page.waitForTimeout(500)
  const emptyMsg = await portrait.getByText('움직임 줄이기 설정에서 표시할 정적 이미지가 없습니다.').isVisible().catch(() => false)
  const imgCount = await portrait.locator('img').count()
  const baseNotice = await portrait.getByText('기본 모습으로 표시 중').isVisible().catch(() => false)
  results.syntheticGifOnlyUnsupportedBitmap = { emptyMsg, imgCount, baseNotice }
  await page.screenshot({ path: `${EV}/synthetic-gif-only-unsupported-bitmap-1280.png` })
  await context.close()
})

// --- 5. SYNTHETIC: race condition — switch to shiny mid-conversion must not let the stale normal-mode result overwrite the new shiny image ---
await step('syntheticRaceCondition', async () => {
  const { context, page } = await newPage({ viewport: { width: 1280, height: 900 } })
  const assets = 'https://qa-synth2.example.test/'
  await page.route('https://pokeapi.co/api/v2/**', (route) => {
    const path = new URL(route.request().url()).pathname
    return route.fulfill({ json: path.endsWith('/encounters') ? [] : {} })
  })
  await page.route('https://pokeapi.co/api/v2/pokemon-species/6', (route) => route.fulfill({ json: {
    id: 6, name: 'charizard', names: [{ name: '리자몽', language: { name: 'ko', url: '' } }], genera: [], flavor_text_entries: [], evolution_chain: null, generation: { name: 'generation-i', url: '' }, varieties: [{ is_default: true, pokemon: { name: 'charizard-mega-x', url: '' } }],
  } }))
  await page.route('https://pokeapi.co/api/v2/pokemon/charizard-mega-x', (route) => route.fulfill({ json: {
    id: 10034, name: 'charizard-mega-x', height: 17, weight: 1105, abilities: [], forms: [{ name: 'charizard-mega-x', url: '' }], cries: {}, stats: [], types: [{ slot: 1, type: { name: 'fire', url: '' } }],
    sprites: { front_default: null, front_shiny: null, other: { showdown: { front_default: assets + 'normal.gif', front_shiny: assets + 'shiny.gif' }, home: { front_default: null, front_shiny: null } } },
  } }))
  await page.route('https://data.pkmn.cc/**', (route) => route.fulfill({ json: {} }))
  // normal.gif responds SLOWLY (simulating an in-flight still-image conversion), shiny.gif responds fast. Both use the project's own real 2-frame fixture GIF (tests/e2e/battle-tools/motion.gif) so createImageBitmap decoding genuinely succeeds.
  await page.route(assets + 'normal.gif', async (route) => {
    await new Promise((r) => setTimeout(r, 2000))
    return route.fulfill({ contentType: 'image/gif', headers: { 'Access-Control-Allow-Origin': '*' }, body: realGif })
  })
  await page.route(assets + 'shiny.gif', (route) => route.fulfill({ contentType: 'image/gif', headers: { 'Access-Control-Allow-Origin': '*' }, body: realGif }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(BASE + '#/pokemon/6?form=mega-x')
  const portrait = page.getByRole('group', { name: '대표 이미지', exact: true })
  await portrait.waitFor({ timeout: 15000 })
  // flip to shiny while the normal-mode still-image conversion (2s delayed fetch) is in flight
  await page.waitForTimeout(200)
  await portrait.getByRole('switch').click()
  await page.waitForTimeout(3000) // outlast the delayed normal.gif fetch
  const img = portrait.locator('img')
  const finalSrc = await img.count() > 0 ? await img.first().getAttribute('src') : null
  const finalAlt = await img.count() > 0 ? await img.first().getAttribute('alt') : null
  results.syntheticRaceCondition = { finalSrc, finalAlt, isShinyStill: finalAlt?.includes('이로치') ?? false }
  await context.close()
})

await browser.close()
writeFileSync(`${EV}/browser-check-results.json`, JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
