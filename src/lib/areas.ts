// Áreas de efeito de Tormenta20 (Edição Jogo do Ano), em quadrados de 1,5 m.
//
// As formas seguem a ilustração "Áreas de Efeitos" do livro (capítulo de habilidades e magias):
// - Esfera: nasce na interseção de quatro quadrados. Um quadrado a (i, j) casas do centro
//   (contando a partir de 1 em cada eixo) está dentro se i + j <= raio + 1.
//   Dá 2×2 com raio 1,5 m, uma cruz de 12 casas com 3 m e um losango de 8 de largura com 6 m.
// - Cone: nasce adjacente a quem usa. Reto, cada coluna d (1..comprimento) tem largura
//   2·⌊d/2⌋ + 1 (1, 3, 3, 5, 5, 7…). Na diagonal, é o triângulo i + j <= comprimento + 1.
//   Só existem essas 8 direções no livro; a direção escolhida é arredondada para a mais próxima.
// - Linha: nasce adjacente a quem usa, 1,5 m de largura, afeta os quadrados que atravessa.
//   O livro só ilustra a linha reta; em ângulo usamos o comprimento real (Euclidiano).
// - Quadrado (ou cubo): ocupa N×N quadrados escolhidos.

import type { AreaKind } from './types'

export const SQUARE_M = 1.5
export const MAX_SQUARES = 100

export type Cell = [col: number, row: number]

export type AreaShape = {
  kind: AreaKind
  size: number // em quadrados
  gx: number
  gy: number
  dir: number
}

export const KIND_LABEL: Record<AreaKind, string> = {
  esfera: 'Esfera',
  cone: 'Cone',
  linha: 'Linha',
  quadrado: 'Quadrado',
}

/** Rótulo do tamanho, como no livro: raio para esfera, lado para quadrado, comprimento para cone e linha. */
export function sizeLabel(kind: AreaKind, squares: number) {
  const m = formatMeters(squares * SQUARE_M)
  const q = `${squares} ${squares === 1 ? 'quadrado' : 'quadrados'}`
  if (kind === 'esfera') return `raio ${m} (${q})`
  if (kind === 'quadrado') return `${m} × ${m} (${squares}×${squares})`
  return `${m} (${q})`
}

export function formatMeters(m: number) {
  return `${Number(m.toFixed(1)).toLocaleString('pt-BR')} m`
}

/** Converte metros em quadrados (1,5 m cada), arredondando para o mais próximo. */
export function metersToSquares(m: number) {
  return Math.min(MAX_SQUARES, Math.max(1, Math.round(m / SQUARE_M)))
}

// Direções do cone, de 45 em 45 graus, com y para baixo (como na tela).
const DIRS: Cell[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
]

/** Arredonda um ângulo (radianos) para uma das 8 direções do cone. */
export function snapDir8(angle: number) {
  return ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8
}

/** Quadrados do grid afetados pela área. */
export function areaCells(a: AreaShape): Cell[] {
  const n = Math.max(1, Math.min(MAX_SQUARES, Math.round(a.size)))
  const out: Cell[] = []

  if (a.kind === 'esfera') {
    // (gx, gy) = interseção; a casa (gx, gy) fica abaixo e à direita dela.
    for (let dy = -n; dy < n; dy++) {
      for (let dx = -n; dx < n; dx++) {
        const i = dx >= 0 ? dx + 1 : -dx
        const j = dy >= 0 ? dy + 1 : -dy
        if (i + j <= n + 1) out.push([a.gx + dx, a.gy + dy])
      }
    }
    return out
  }

  if (a.kind === 'quadrado') {
    for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) out.push([a.gx + dx, a.gy + dy])
    return out
  }

  if (a.kind === 'cone') {
    const [ux, uy] = DIRS[((Math.round(a.dir) % 8) + 8) % 8]
    if (ux !== 0 && uy !== 0) {
      for (let i = 1; i <= n; i++) {
        for (let j = 1; i + j <= n + 1; j++) out.push([a.gx + i * ux, a.gy + j * uy])
      }
    } else {
      const [px, py] = [-uy, ux]
      for (let d = 1; d <= n; d++) {
        const half = Math.floor(d / 2)
        for (let k = -half; k <= half; k++) out.push([a.gx + d * ux + k * px, a.gy + d * uy + k * py])
      }
    }
    return out
  }

  // Linha: segmento a partir do centro da casa de origem, com n quadrados além dela.
  const seen = new Set<string>()
  const len = n + 0.5 - 1e-3
  const cx = a.gx + 0.5
  const cy = a.gy + 0.5
  const ux = Math.cos(a.dir)
  const uy = Math.sin(a.dir)
  const steps = Math.ceil(len * 20)
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * len
    // Pequeno desvio para não cair exatamente em cima de uma quina.
    const col = Math.floor(cx + ux * t + 1e-6)
    const row = Math.floor(cy + uy * t + 1e-6)
    if (col === a.gx && row === a.gy) continue
    const key = `${col},${row}`
    if (!seen.has(key)) {
      seen.add(key)
      out.push([col, row])
    }
  }
  return out
}
