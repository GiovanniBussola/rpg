// Magias pré-definidas (por enquanto fixas no código).
// Cada magia usa uma área de efeito já configurada e, opcionalmente, um projétil que sai de quem lança.

import type { AreaSpriteId, SpriteId } from './sprites'

export type Spell = {
  id: string
  name: string
  description: string
  /** Área que aparece para escolher o alvo. Por enquanto só esfera (centro na interseção do grid). */
  area: { kind: 'esfera'; meters: number }
  color: string
  projectile: SpriteId | null
  /** Imagem da área que fica no mapa depois do impacto. Nula = nada fica no mapa. */
  areaSprite: AreaSpriteId | null
}

export const SPELLS: Spell[] = [
  {
    id: 'bola-de-fogo',
    name: 'Bola de Fogo',
    description: 'Esfera com 6 m de raio. Um projétil de fogo sai de você e a área fica em chamas no mapa.',
    area: { kind: 'esfera', meters: 6 },
    color: '#f07c1a',
    projectile: 'bola-de-fogo',
    areaSprite: 'fogo',
  },
]
