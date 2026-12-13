import type { Character } from '../lib/types'

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function Avatar({ character, size = 32 }: { character: Pick<Character, 'name' | 'color' | 'image_url'>; size?: number }) {
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        background: character.color,
        fontSize: size * 0.4,
        backgroundImage: character.image_url ? `url(${character.image_url})` : undefined,
      }}
    >
      {!character.image_url && initials(character.name)}
    </span>
  )
}
