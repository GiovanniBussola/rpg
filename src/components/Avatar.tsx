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
      className={character.image_url ? 'avatar has-image' : 'avatar'}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        ...(character.image_url
          ? { backgroundImage: `url(${character.image_url})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }
          : { backgroundColor: character.color }),
      }}
    >
      {!character.image_url && initials(character.name)}
    </span>
  )
}
