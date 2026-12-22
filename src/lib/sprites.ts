// Folhas de sprite: projéteis direcionais e imagens de área das habilidades.
//
// Projétil (padrão da Bola de Fogo, public/sprites/projeteis/bola-de-fogo.png):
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
// Imagem de área: faixa horizontal de quadros quadrados (lado = altura da imagem), tocada em loop a cada
// AREA_FRAME_MS. 1 quadro = imagem parada. Modo 'quadrado' repete o quadro em cada casa; 'geral' estica uma
// imagem no quadrado que contém a área.

/** Ordem padrão: direção de snapDir8 (L, SE, S, SO, O, NO, N, NE) → índice na grade 3×3 achatada. */
export const GRID_FRAMES = [5, 8, 7, 6, 3, 0, 1, 2]

/** Recorte do quadro da folha do projétil para uma direção (0 a 7, como em snapDir8). */
export function spriteCrop(frame: number, dir8: number) {
  const index = GRID_FRAMES[((dir8 % 8) + 8) % 8]
  return { x: index * frame, y: 0, width: frame, height: frame }
}

/** Tempo de cada quadro das imagens de área animadas. */
export const AREA_FRAME_MS = 100

// Imagem no alvo (habilidade sem área): a mesma faixa de quadros, mas tocada uma vez só e centrada no alvo.
//
// Cone no modo 'geral': a imagem é desenhada apontando para a direita (ponta no meio da borda esquerda) e gira para
// a direção escolhida.

/** Tempo de cada quadro da imagem que toca uma vez no alvo. */
export const EFFECT_FRAME_MS = 66

/** Folhas com quadros maiores que isto não são pixel art: são desenhadas com suavização. */
export const PIXEL_ART_MAX = 64

/** Duração do voo do projétil (s), a 14 quadrados por segundo, entre 0,35 s e 1,6 s. */
export function projectileSeconds(distPx: number, cell: number) {
  return Math.min(1.6, Math.max(0.35, distPx / (cell * 14)))
}
