// TASK-025: runtime requests are unchanged; build local display names from verified sources.
// Run: node src/features/battle-tools/data/build-smogon-names-ko.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const commit = 'de6760be38b60a3024f1d9054330ff265f0dc619'
const sourceBase = `https://raw.githubusercontent.com/PokeAPI/pokeapi/${commit}/data/v2/csv/`
const filenames = ['languages.csv', 'moves.csv', 'move_names.csv', 'abilities.csv', 'ability_names.csv', 'natures.csv', 'nature_names.csv', 'items.csv', 'item_names.csv']
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

function parseCsv(text) {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++ } else quoted = !quoted
    } else if (!quoted && char === ',') { row.push(field); field = '' }
    else if (!quoted && char === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = '' }
    else field += char
  }
  if (field || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row) }
  if (quoted) throw new Error('Unclosed CSV field')
  const header = rows.shift()
  if (!header) throw new Error('Missing CSV header')
  return rows.filter(row => row.some(Boolean)).map(row => Object.fromEntries(header.map((key, index) => [key, row[index] ?? ''])))
}

const files = await Promise.all(filenames.map(async file => {
  const url = sourceBase + file
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`${response.status}: ${url}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  return { file, url, sha256: sha256(bytes), rows: parseCsv(bytes.toString('utf8')) }
}))
const tables = Object.fromEntries(files.map(file => [file.file, file.rows]))
const ko = tables['languages.csv'].find(row => row.identifier === 'ko')?.id
const en = tables['languages.csv'].find(row => row.identifier === 'en')?.id
if (!ko || !en) throw new Error('Required language identifier missing')

function addName(result, name, label, ambiguous) {
  const key = normalize(name)
  if (!key || !label) throw new Error(`Empty name: ${name}`)
  if (ambiguous?.has(key)) { ambiguous.get(key).add(label); return }
  if (Object.hasOwn(result, key) && result[key] !== label) {
    if (!ambiguous) throw new Error(`Conflicting translation: ${name}`)
    ambiguous.set(key, new Set([result[key], label]))
    delete result[key] // A shared English name cannot disambiguate different localized items.
    return
  }
  result[key] = label
}

function buildNames(rows, translations, idColumn, allowMissing = false) {
  const korean = new Map(translations.filter(row => row.local_language_id === ko).map(row => [row[idColumn], row.name]))
  const english = new Map(translations.filter(row => row.local_language_id === en).map(row => [row[idColumn], row.name]))
  const result = Object.create(null)
  const missing = []
  const ambiguous = allowMissing ? new Map() : undefined
  for (const row of rows) {
    const label = korean.get(row.id)
    if (!label) {
      if (!allowMissing) throw new Error(`Missing Korean name: ${row.identifier}`)
      missing.push(Number(row.id))
      continue // In particular, empty Roseli Berry #2279 must not overwrite #723.
    }
    for (const name of [row.identifier, english.get(row.id)].filter(Boolean)) addName(result, name, label, ambiguous)
  }
  return { names: result, missing, korean, ambiguous }
}

const moves = tables['moves.csv']
const abilities = tables['abilities.csv'].filter(row => row.is_main_series === '1')
const natures = tables['natures.csv']
const items = tables['items.csv']
const itemNames = buildNames(items, tables['item_names.csv'], 'item_id', true)
const supplementFile = 'smogon-items-ko-supplement.json'
const supplementBytes = readFileSync(new URL(`./${supplementFile}`, import.meta.url))
const supplement = JSON.parse(supplementBytes.toString('utf8'))
if (supplement.sourceCommit !== commit) throw new Error('Supplement source commit mismatch')
const missingIds = new Set(itemNames.missing)
const appliedIds = [], withheldIds = []
for (const entry of supplement.entries) {
  const row = items.find(row => Number(row.id) === entry.id)
  if (!row || row.identifier !== entry.identifier || !missingIds.has(entry.id)) throw new Error(`Invalid supplement item: ${entry.id}`)
  if (entry.status === 'provisional') { withheldIds.push(entry.id); continue }
  if (!entry.sourceUrl || !entry.nameKo) throw new Error(`Missing supplement evidence: ${entry.id}`)
  if (entry.canonicalApiId && itemNames.korean.get(String(entry.canonicalApiId)) !== entry.nameKo) throw new Error(`Canonical name mismatch: ${entry.id}`)
  addName(itemNames.names, entry.identifier, entry.nameKo, itemNames.ambiguous)
  if (entry.nameEn) addName(itemNames.names, entry.nameEn, entry.nameKo, itemNames.ambiguous)
  appliedIds.push(entry.id)
}
// Z-crystal held/bag identifiers and their common English name converge only when Korean names agree.
const sort = names => Object.fromEntries(Object.entries(names).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
const data = {
  source: {
    provider: 'PokéAPI', commit,
    files: files.map(({ file, url, sha256 }) => ({ file, url, sha256 })),
    moveCount: moves.length, abilityCount: abilities.length, natureCount: natures.length,
    itemCount: items.length, apiItemKoreanCount: items.length - itemNames.missing.length,
    itemSupplement: { file: supplementFile, sha256: sha256(supplementBytes), appliedIds, withheldIds },
    ambiguousItemAliases: sort(Object.fromEntries([...itemNames.ambiguous].map(([key, labels]) => [key, [...labels].sort()]))),
  },
  moves: sort(buildNames(moves, tables['move_names.csv'], 'move_id').names),
  abilities: sort(buildNames(abilities, tables['ability_names.csv'], 'ability_id').names),
  natures: sort(buildNames(natures, tables['nature_names.csv'], 'nature_id').names),
  items: sort(itemNames.names),
}
writeFileSync(new URL('./smogon-names-ko.json', import.meta.url), JSON.stringify(data, null, 2) + '\n')
console.log(`PokéAPI ${commit}: ${moves.length} moves, ${abilities.length} main-series abilities, ${natures.length} natures, ${data.source.apiItemKoreanCount}/${items.length} API item names + ${appliedIds.length} supplements; ${withheldIds.length} provisional name withheld`)
