// Habilidades dos personagens: o que antes eram combos e magias (ver supabase/migrations/0012_habilidades.sql
// e docs/DOCUMENTACAO.md 3.8). A interface só mostra e altera as habilidades do personagem escolhido;
// o banco não impede mais que isso.

import { rollExpression } from './dice'
import { KIND_LABEL, sizeLabel } from './areas'
import type { AreaKind } from './types'

/** Como a imagem da área é desenhada: repetida em cada casa (Bola de Fogo) ou uma só cobrindo a área (Consagrar). */
export type SpriteMode = 'quadrado' | 'geral'

export const SPRITE_MODE_LABEL: Record<SpriteMode, string> = {
  quadrado: 'Por quadrado',
  geral: 'Geral',
}

export type Habilidade = {
  id: string
  character_id: string
  name: string
  description: string | null
  /** Dados com modificadores (sintaxe do rolador). Nulo = não rola nada. */
  expression: string | null
  mp_cost: number
  /** Cor da área. Nula = cor do personagem. */
  color: string | null
  area_kind: AreaKind | null
  /** Em quadrados de 1,5 m. */
  area_size: number | null
  sprite_url: string | null
  sprite_mode: SpriteMode
  sprite_frames: number
  projectile_url: string | null
  sort: number
  created_at: string
}

export type HabilidadeDraft = Omit<Habilidade, 'id' | 'character_id' | 'sort' | 'created_at'> & { id?: string }

export const EMPTY_HABILIDADE: HabilidadeDraft = {
  name: '',
  description: null,
  expression: null,
  mp_cost: 0,
  color: null,
  area_kind: null,
  area_size: null,
  sprite_url: null,
  sprite_mode: 'quadrado',
  sprite_frames: 1,
  projectile_url: null,
}

/** Imagem de área pronta para desenhar (vem da habilidade e fica gravada na área do mapa). */
export type AreaSprite = { url: string; mode: SpriteMode; frames: number }

/** Habilidade sendo usada no mapa: a ferramenta de área abre com isto e, ao colocar, a área sai com a imagem. */
export type HabilidadeUse = {
  name: string
  color: string
  sprite: AreaSprite | null
  projectileUrl: string | null
  /** Personagem que usa: o projétil sai do token dele na cena. */
  characterId: string
}

/** Confere um rascunho antes de salvar. Devolve a mensagem de erro ou null. */
export function validarHabilidade(d: HabilidadeDraft): string | null {
  if (!d.name.trim()) return 'Dê um nome à habilidade.'
  if (d.name.trim().length > 60) return 'Nome muito longo (até 60 caracteres).'
  if ((d.description ?? '').length > 300) return 'Descrição muito longa (até 300 caracteres).'
  if (d.expression) {
    if (d.expression.length > 80) return 'Expressão muito longa.'
    try {
      rollExpression(d.expression, () => 1)
    } catch (e) {
      return `Dados: ${(e as Error).message}`
    }
  }
  if (!Number.isInteger(d.mp_cost) || d.mp_cost < 0 || d.mp_cost > 999) return 'O custo em PM precisa ser um número inteiro de 0 a 999.'
  if (!Number.isInteger(d.sprite_frames) || d.sprite_frames < 1 || d.sprite_frames > 60) return 'Quadros da imagem: de 1 a 60.'
  if ((d.sprite_url || d.projectile_url) && !d.area_kind) return 'Imagem e projétil precisam de uma área de efeito.'
  return null
}

/** Texto da área da habilidade, ex.: "Cone 9 m (6 quadrados)". */
export function areaTexto(h: Pick<Habilidade, 'area_kind' | 'area_size'>): string | null {
  if (h.area_kind && h.area_size) return `${KIND_LABEL[h.area_kind]} ${sizeLabel(h.area_kind, h.area_size)}`
  return null
}
