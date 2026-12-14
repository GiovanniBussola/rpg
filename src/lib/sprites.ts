// Folhas de sprite direcionais (projéteis de magia etc.).
//
// Padrão das folhas (todas iguais à da Bola de Fogo):
// - Uma única linha com 9 quadros quadrados lado a lado. O lado do quadro é a altura da imagem
//   (ex.: 288×32 = 9 quadros de 32×32).
// - Os 9 quadros são uma grade 3×3 "achatada", lida da esquerda para a direita e de cima para baixo.
//   O quadro do meio (índice 4) fica vazio:
//
//     índice:  0    1    2    3    4      5    6    7    8
//     sentido: NO   N    NE   O    (vazio) L    SO   S    SE
//
//   Ou seja, o quadro i aponta para (dx, dy) = (i % 3 − 1, ⌊i / 3⌋ − 1), com y para baixo (como na tela).
//   O "sentido" é para onde o projétil está indo (a ponta/cabeça), não para onde aponta o rastro.
// - Fundo transparente, pixel art (desenhada sem suavização).
//
// Para adicionar uma folha nova: coloque o PNG em public/sprites/projeteis/ e registre em SPRITES.
// Se uma folha vier fora do padrão, ajuste `frames` (ordem dos índices por direção) só nela.

export type SpriteId = 'bola-de-fogo'

export type DirectionalSprite = {
  url: string
  /** Lado de cada quadro, em pixels da imagem. */
  frame: number
  /** Índice do quadro para cada uma das 8 direções, na ordem de snapDir8 (L, SE, S, SO, O, NO, N, NE). */
  frames: number[]
}

/** Ordem padrão: direção de snapDir8 → índice na grade 3×3 achatada. */
export const GRID_FRAMES = [5, 8, 7, 6, 3, 0, 1, 2]

export const SPRITES: Record<SpriteId, DirectionalSprite> = {
  'bola-de-fogo': { url: '/sprites/projeteis/bola-de-fogo.png', frame: 32, frames: GRID_FRAMES },
}

/** Recorte do quadro da folha para uma direção (0 a 7, como em snapDir8). */
export function spriteCrop(sprite: DirectionalSprite, dir8: number) {
  const index = sprite.frames[((dir8 % 8) + 8) % 8]
  return { x: index * sprite.frame, y: 0, width: sprite.frame, height: sprite.frame }
}

export type AreaSpriteId = 'fogo'

/**
 * Imagens de área, repetidas em cada casa afetada, abaixo dos tokens.
 * Cada folha é uma faixa horizontal de quadros quadrados (lado = altura da imagem), tocada em loop a cada
 * `frameMs`. `frames = 1` = imagem parada.
 */
export const AREA_SPRITES: Record<AreaSpriteId, { url: string; frames: number; frameMs: number }> = {
  fogo: { url: '/sprites/areas/fogo.png', frames: 5, frameMs: 100 },
}

/** Duração do voo do projétil (s), a 14 quadrados por segundo, entre 0,35 s e 1,6 s. Usada na animação e para gravar a área quando ele chega. */
export function projectileSeconds(distPx: number, cell: number) {
  return Math.min(1.6, Math.max(0.35, distPx / (cell * 14)))
}
