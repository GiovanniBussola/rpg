// Tokens de ajudante: criaturas e cópias que uma habilidade põe no mapa (Conjurar Monstro, Imagem Espelhada…).
// O token guarda o personagem dono em dono_id; o dono e o mestre o movem e tiram (0017_ajudantes_e_alvos.sql).

import type { Npc, Scene, Token } from './types'

/** O que uma habilidade conjura (coluna habilidades.invocacao). */
export type Invocacao = {
  nome: string
  quantidade: number
  /** Lado do token em quadrados. */
  tamanho: number
  /** URL, 'personagem' (a imagem do token de quem usa) ou nula (círculo com as iniciais). */
  imagem: string | null
  /** Cor do círculo sem imagem. Nula = cor do personagem. */
  cor: string | null
}

export const MAX_AJUDANTES = 30

/** Tamanhos de token em quadrados. 6 = Colossal (9 m). */
export const TOKEN_SIZES = [0.5, 1, 2, 3, 4, 6]

export const EMPTY_INVOCACAO: Invocacao = { nome: '', quantidade: 1, tamanho: 1, imagem: null, cor: null }

/** Número de um token repetido pelo rótulo: "Troll" = 1, "Troll - 3" (ou o antigo "Troll 3") = 3. */
export function npcNumber(label: string | null, name: string): number {
  const m = label?.startsWith(name) ? /^ (?:- )?(\d+)$/.exec(label.slice(name.length)) : null
  return m ? Number(m[1]) : 1
}

/** Rótulos dos próximos tokens com esse nome: continua do maior número que já está na lista. */
export function proximosNomes(existentes: Token[], nome: string, quantos: number): string[] {
  const iguais = existentes.filter((t) => t.label === nome || (t.label?.startsWith(nome) && npcNumber(t.label, nome) > 1))
  const last = Math.max(0, ...iguais.map((t) => npcNumber(t.label, nome)))
  return Array.from({ length: quantos }, (_, i) => (last + i === 0 ? nome : `${nome} - ${last + i + 1}`))
}

/** Tokens novos de um NPC da biblioteca, um por posição. A numeração continua do maior número dele na cena. */
export function tokensDoNpc(npc: Npc, sceneId: string, tokens: Token[], spots: { x: number; y: number }[]) {
  // Tirar o 1 não renumera os outros; sem nenhum na cena, recomeça.
  const last = Math.max(0, ...tokens.filter((t) => t.npc_id === npc.id).map((t) => npcNumber(t.label, npc.name)))
  return spots.map((spot, i) => ({
    scene_id: sceneId,
    npc_id: npc.id,
    label: last + i === 0 ? npc.name : `${npc.name} - ${last + i + 1}`,
    color: npc.color,
    image_url: npc.image_url,
    size: npc.size,
    ...spot,
  }))
}

/**
 * Casas livres mais próximas de um ponto (pixels do mapa), para tokens de `size` quadrados.
 * O primeiro fica no próprio ponto, se ele estiver livre. Considera o espaço inteiro de cada token.
 */
export function casasLivres(scene: Scene, tokens: Pick<Token, 'x' | 'y' | 'size'>[], ponto: { x: number; y: number }, count: number, size: number) {
  const cell = Math.max(4, scene.grid_size)
  const lado = Math.max(1, Math.ceil(size))
  const toC = (x: number) => (x - scene.grid_offset_x) / cell
  const toR = (y: number) => (y - scene.grid_offset_y) / cell
  const usados = tokens.map((t) => ({ c: toC(t.x), r: toR(t.y), s: t.size }))
  // Canto superior esquerdo que deixa o token centrado no ponto.
  const c0 = Math.round(toC(ponto.x) - lado / 2)
  const r0 = Math.round(toR(ponto.y) - lado / 2)
  const livre = (c: number, r: number) =>
    usados.every((u) => c + lado <= u.c + 0.01 || u.c + u.s <= c + 0.01 || r + lado <= u.r + 0.01 || u.r + u.s <= r + 0.01)
  const naMesa = (c: number, r: number) => scene.grid_offset_x + c * cell > -cell && scene.grid_offset_y + r * cell > -cell

  const out: { x: number; y: number }[] = []
  for (let anel = 0; out.length < count && anel <= 60; anel++) {
    const casas: [number, number][] = []
    for (let dr = -anel; dr <= anel; dr++) {
      for (let dc = -anel; dc <= anel; dc++) {
        if (Math.max(Math.abs(dc), Math.abs(dr)) === anel) casas.push([dc, dr])
      }
    }
    casas.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
    for (const [dc, dr] of casas) {
      if (out.length >= count) break
      const c = c0 + dc
      const r = r0 + dr
      if (!naMesa(c, r) || !livre(c, r)) continue
      usados.push({ c, r, s: lado })
      out.push({ x: scene.grid_offset_x + c * cell, y: scene.grid_offset_y + r * cell })
    }
  }
  return out
}
