import { TYPE_LABELS } from '@/shared/ui'
import { toShowdownId } from '@/shared/utils'
import names from '../data/smogon-names-ko.json'

export type SmogonLocalizedTerm = 'move' | 'ability' | 'nature' | 'item'

const dictionaries: Record<SmogonLocalizedTerm, Readonly<Record<string, string>>> = {
  move: names.moves,
  ability: names.abilities,
  nature: names.natures,
  item: names.items,
}

/** Translate display names only; preserve Smogon payloads, identifiers and unknown terms. */
export function localizedSmogonName(kind: SmogonLocalizedTerm, original: string): string {
  const id = toShowdownId(original)
  // Smogon sentinel, not a PokéAPI item resource.
  if (kind === 'item' && id === 'noitem') return '도구 없음'
  const translated = dictionaries[kind][id]
  if (typeof translated === 'string') return translated
  // Smogon encodes a type in the move label; PokéAPI has one hidden-power resource.
  if (kind === 'move' && id.startsWith('hiddenpower')) {
    const type = id.slice('hiddenpower'.length)
    const typeLabel = (TYPE_LABELS as Readonly<Record<string, string>>)[type]
    if (typeof typeLabel === 'string') return `${names.moves.hiddenpower} (${typeLabel})`
  }
  return original
}
