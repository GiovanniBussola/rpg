// Habilidades dos personagens: o que antes eram combos e magias (ver supabase/migrations/0012_habilidades.sql
// e docs/DOCUMENTACAO.md 3.8). A interface só mostra e altera as habilidades do personagem escolhido;
// o banco não impede mais que isso.

import { danosDe, danosTexto, juntarDados, type Dano } from './danos'
import { rollExpression } from './dice'
import { KIND_LABEL, sizeLabel } from './areas'
import { MAX_AJUDANTES, TOKEN_SIZES, type Invocacao } from './ajudantes'
import type { AreaKind } from './types'

/** Como a imagem da área é desenhada: repetida em cada casa (Bola de Fogo) ou uma só cobrindo a área (Consagrar). */
export type SpriteMode = 'quadrado' | 'geral'

export const SPRITE_MODE_LABEL: Record<SpriteMode, string> = {
  quadrado: 'Por quadrado',
  geral: 'Geral',
}

/** Quem uma habilidade sem área afeta: o alvo clicado, quem usa (sem clique) ou vários alvos marcados no mapa. */
export type EfeitoEm = 'alvo' | 'voce' | 'varios'

export const EFEITO_EM_LABEL: Record<EfeitoEm, string> = {
  alvo: 'Um alvo clicado',
  varios: 'Vários alvos (marca cada um)',
  voce: 'Quem usa (sem clique)',
}

export const DESCRICAO_MAX = 1000
/** O resumo cabe em duas ou três linhas da lista. */
export const RESUMO_MAX = 140

export type Habilidade = {
  id: string
  character_id: string
  name: string
  /** Frase curta mostrada na lista (0019_resumo.sql). */
  resumo: string | null
  description: string | null
  /** Dados com modificadores (sintaxe do rolador). Nulo = não rola nada. */
  expression: string | null
  /** Os mesmos dados separados por tipo de dano (0021_tipos_de_dano.sql). Ler com danosDe. */
  danos: Dano[] | null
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
  /** Sem área, a imagem toca uma vez: no alvo clicado ou no token de quem usa (0017_ajudantes_e_alvos.sql). */
  efeito_em: EfeitoEm
  /** Lado da imagem no alvo, em quadrados. */
  efeito_tamanho: number
  /** Sem área: quem é afetado fica com uma aura na cor da habilidade até alguém remover (0020_auras.sql). */
  aura: boolean
  /** Tokens de ajudante que a habilidade põe no mapa. */
  invocacao: Invocacao | null
  /** Acréscimos escolhidos na hora de usar (0013_melhorias.sql). */
  melhorias: Melhoria[]
  /** Círculo da magia: preenchido = está no grimório; nulo = não é magia (0027_grimorio.sql). */
  circulo: number | null
  /** Magia da biblioteca de onde esta foi copiada. */
  magia_id: string | null
  sort: number
  created_at: string
}

export type HabilidadeDraft = Omit<Habilidade, 'id' | 'character_id' | 'circulo' | 'magia_id' | 'sort' | 'created_at'> & { id?: string }

export type TipoMagia = 'arcana' | 'divina' | 'universal'

/** Magia da biblioteca (0027_grimorio.sql): todos leem, só o mestre altera. Os textos do cabeçalho podem faltar. */
export type Magia = Omit<Habilidade, 'character_id' | 'circulo' | 'magia_id' | 'sort'> & {
  circulo: number
  tipo: TipoMagia | null
  escola: string | null
  execucao: string | null
  alcance: string | null
  alvo: string | null
  duracao: string | null
  resistencia: string | null
  fonte: string | null
}

/** O que uma magia da biblioteca leva para o grimório: uma cópia, que o personagem pode mudar sem mexer na biblioteca. */
export function paraGrimorio(m: Magia) {
  return {
    magia_id: m.id,
    circulo: m.circulo,
    name: m.name,
    resumo: m.resumo,
    description: m.description,
    expression: m.expression,
    danos: m.danos,
    mp_cost: m.mp_cost,
    color: m.color,
    area_kind: m.area_kind,
    area_size: m.area_size,
    sprite_url: m.sprite_url,
    sprite_mode: m.sprite_mode,
    sprite_frames: m.sprite_frames,
    projectile_url: m.projectile_url,
    efeito_em: m.efeito_em,
    efeito_tamanho: m.efeito_tamanho,
    aura: m.aura,
    invocacao: m.invocacao,
    melhorias: m.melhorias,
  }
}

export const EMPTY_HABILIDADE: HabilidadeDraft = {
  name: '',
  resumo: null,
  description: null,
  expression: null,
  danos: null,
  mp_cost: 0,
  color: null,
  area_kind: null,
  area_size: null,
  sprite_url: null,
  sprite_mode: 'quadrado',
  sprite_frames: 1,
  projectile_url: null,
  efeito_em: 'alvo',
  efeito_tamanho: 2,
  aura: false,
  invocacao: null,
  melhorias: [],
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
  /** Sem área: imagem que toca uma vez no alvo (ou em cada ajudante que aparece). */
  impacto: Impacto | null
  /** Sem área: 'voce' dispensa o clique e usa o token de quem lança. */
  em: EfeitoEm
  /** Sem área: deixa uma aura nos tokens afetados. */
  aura: boolean
  invocacao: Invocacao | null
  /** PM a gastar e dados a rolar no momento em que a habilidade acontece (no clique final, não no botão Usar). */
  custo: number
  expression: string | null
  /** Os dados separados por tipo de dano. Nulo = nenhum tipo informado. */
  danos: Dano[] | null
  /** Rótulo da rolagem: nome e melhorias. */
  rotulo: string
}

/** Imagem que toca uma vez num ponto do mapa. */
export type Impacto = { url: string; frames: number; /** Lado, em quadrados. */ size: number }

/** Confere um rascunho antes de salvar. Devolve a mensagem de erro ou null. */
export function validarHabilidade(d: HabilidadeDraft): string | null {
  if (!d.name.trim()) return 'Dê um nome à habilidade.'
  if (d.name.trim().length > 60) return 'Nome muito longo (até 60 caracteres).'
  if ((d.resumo ?? '').length > RESUMO_MAX) return `Resumo muito longo (até ${RESUMO_MAX} caracteres).`
  if ((d.description ?? '').length > DESCRICAO_MAX) return `Descrição muito longa (até ${DESCRICAO_MAX} caracteres).`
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
  if (!(d.efeito_tamanho >= 0.5 && d.efeito_tamanho <= 40)) return 'Tamanho da imagem no alvo: de 0,5 a 40 quadrados.'
  if (d.invocacao) {
    const inv = d.invocacao
    if (!inv.nome.trim()) return 'Ajudantes: dê um nome.'
    if (inv.nome.trim().length > 40) return 'Ajudantes: nome muito longo (até 40 caracteres).'
    if (!Number.isInteger(inv.quantidade) || inv.quantidade < 1 || inv.quantidade > MAX_AJUDANTES) return `Ajudantes: de 1 a ${MAX_AJUDANTES}.`
    if (!TOKEN_SIZES.includes(inv.tamanho)) return 'Ajudantes: escolha um tamanho da lista.'
  }
  if (d.melhorias.length > 20) return 'No máximo 20 melhorias.'
  for (const [i, m] of d.melhorias.entries()) {
    const quem = m.nome.trim() ? `Melhoria "${m.nome.trim()}"` : `Melhoria ${i + 1}`
    if (!m.nome.trim()) return `Melhoria ${i + 1}: dê um nome.`
    if (m.nome.trim().length > 60) return `${quem}: nome muito longo (até 60 caracteres).`
    if (!Number.isInteger(m.custo) || m.custo < 0 || m.custo > 999) return `${quem}: o custo em PM precisa ser um inteiro de 0 a 999.`
    if (m.dados) {
      if (m.dados.length > 40) return `${quem}: dados muito longos.`
      try {
        rollExpression(m.dados, () => 1)
      } catch (e) {
        return `${quem}: ${(e as Error).message}`
      }
    }
  }
  return null
}

/** Texto da área da habilidade, ex.: "Cone 9 m (6 quadrados)". */
export function areaTexto(h: Pick<Habilidade, 'area_kind' | 'area_size'>): string | null {
  if (h.area_kind && h.area_size) return `${KIND_LABEL[h.area_kind]} ${sizeLabel(h.area_kind, h.area_size)}`
  return null
}

/** Melhoria de uma habilidade: custa PM a mais e pode somar dados (ex.: +2 PM, +2d6). */
export type Melhoria = {
  nome: string
  /** PM a mais por vez que é escolhida. */
  custo: number
  /** Dados somados por vez (mesma sintaxe do rolador, sem o "+" inicial). Vazio = não muda a rolagem. */
  dados: string
  /** Os mesmos dados separados por tipo. Sem tipo = o da habilidade, quando ela só tem um. */
  danos?: Dano[] | null
  /** Pode ser escolhida mais de uma vez no mesmo uso. */
  repetivel: boolean
  /** O que a melhoria faz, mostrado na hora de escolher. */
  descricao?: string
  /** Truque: a magia sai por 0 PM e não aceita outras melhorias. */
  truque?: boolean
  /** Troca os dados da habilidade ('' = não rola nada). */
  dados_base?: string
  /** Troca a área da habilidade (nula = fica sem área). A imagem não informada continua a da habilidade. */
  area?: AreaMelhoria | null
  /** Troca quem é afetado. */
  alvo?: EfeitoEm
  /** Liga ou desliga a aura. */
  aura?: boolean
  /** Muda os ajudantes: quantidade soma por vez; nome, imagem e tamanho trocam. */
  ajudante?: Partial<Pick<Invocacao, 'nome' | 'quantidade' | 'tamanho' | 'imagem'>>
}

export type AreaMelhoria = {
  kind: AreaKind
  size: number
  sprite_url?: string | null
  sprite_mode?: SpriteMode
  sprite_frames?: number
}

export const MAX_REPETICOES = 20

export const EMPTY_MELHORIA: Melhoria = { nome: '', custo: 1, dados: '', repetivel: false }

/** Custo de uma melhoria: "+2 PM", "sem custo" ou "truque" (a magia inteira sai por 0 PM). */
export const custoTexto = (m: Melhoria) => (m.truque ? 'truque, 0 PM' : m.custo > 0 ? `+${m.custo} PM` : 'sem custo')

/** Lê a coluna melhorias com tolerância (antes do 0013 ela não existe). */
export function melhoriasDe(h: { melhorias?: Melhoria[] | null }): Melhoria[] {
  return Array.isArray(h.melhorias) ? h.melhorias : []
}

/** Poder do personagem que muda todas as habilidades dele (coluna characters.poder_magia, 0023). */
export type PoderMagia = {
  /** Gasta só metade dos PM. */
  meio_pm: boolean
  /** Somado ao dano, uma vez por uso. */
  dano: number
  /** Dados a mais, do mesmo tamanho dos primeiros dados de dano. */
  dados: number
}

/** Lê a coluna com tolerância: jogadores gravam nela. Nulo = o personagem não tem o poder. */
export function poderDe(c: { poder_magia?: Partial<PoderMagia> | null }): PoderMagia | null {
  const p = c.poder_magia
  if (!p || typeof p !== 'object') return null
  const inteiro = (n: unknown, min: number, max: number) => (Number.isInteger(n) ? Math.min(max, Math.max(min, n as number)) : 0)
  return { meio_pm: p.meio_pm === true, dano: inteiro(p.dano, -999, 999), dados: inteiro(p.dados, 0, 20) }
}

/** Metade do custo total, arredondada para baixo; o que custa PM nunca sai por menos de 1. */
const metade = (custo: number) => (custo > 0 ? Math.max(1, Math.floor(custo / 2)) : 0)

/** Põe o bônus no dano. Só vale com tipo de dano informado e entra uma vez, no primeiro tipo que tem dados. */
function comBonus(danos: Dano[], p: PoderMagia): Dano[] {
  const alvo = danos.findIndex((d) => d.tipo && /d/i.test(d.dados))
  if (alvo < 0) return danos
  return danos.map((d, i) => {
    if (i !== alvo) return d
    const dados = d.dados.replace(/(\d*)d/i, (_, n: string) => `${Number(n || 1) + p.dados}d`)
    return { ...d, dados: p.dano ? `${dados}${p.dano > 0 ? '+' : ''}${p.dano}` : dados }
  })
}

/** Partes da habilidade que o uso leva em conta (as novas são opcionais: antes do 0017 não existem). */
type Usavel = Pick<Habilidade, 'expression' | 'mp_cost'> &
  Partial<Pick<Habilidade, 'area_kind' | 'area_size' | 'sprite_url' | 'sprite_mode' | 'sprite_frames' | 'invocacao' | 'efeito_em' | 'aura' | 'danos'>> & {
    melhorias?: Melhoria[] | null
  }

/**
 * Junta a habilidade com as melhorias escolhidas (quantas vezes cada uma): custo, dados, área e ajudantes.
 * O poder do personagem entra no fim: metade do custo total e o bônus no dano.
 * Dados simples iguais repetidos viram um grupo só: 2d6 escolhida 3 vezes = 6d6. Os dados do mesmo tipo de dano ficam juntos.
 */
export function montarUso(h: Usavel, qtd: number[] = [], poder: PoderMagia | null = null) {
  let base = danosDe(h.expression, h.danos)
  const tipos = new Set(base.map((d) => d.tipo))
  const tipoPadrao = tipos.size === 1 ? [...tipos][0] : null
  const extras: Dano[] = []
  const nomes: string[] = []
  let custo = h.mp_cost
  let truque = false
  let em: EfeitoEm = h.efeito_em ?? 'alvo'
  let aura = Boolean(h.aura)
  let area: { kind: AreaKind; size: number; sprite: AreaSprite | null } | null =
    h.area_kind && h.area_size
      ? {
          kind: h.area_kind,
          size: h.area_size,
          sprite: h.sprite_url ? { url: h.sprite_url, mode: h.sprite_mode ?? 'quadrado', frames: h.sprite_frames ?? 1 } : null,
        }
      : null
  const invocacao: Invocacao | null = h.invocacao ? { ...h.invocacao } : null
  melhoriasDe(h).forEach((m, i) => {
    const n = qtd[i] ?? 0
    if (n <= 0) return
    custo += m.custo * n
    nomes.push(n > 1 ? `${m.nome} ×${n}` : m.nome)
    if (m.truque) truque = true
    if (m.alvo) em = m.alvo
    if (m.aura !== undefined) aura = m.aura
    if (m.dados_base !== undefined) base = m.dados_base ? [{ dados: m.dados_base, tipo: tipoPadrao }] : []
    if (m.area === null) area = null
    else if (m.area) {
      const url = m.area.sprite_url === undefined ? h.sprite_url : m.area.sprite_url
      const sprite: AreaSprite | null = url
        ? { url, mode: m.area.sprite_mode ?? h.sprite_mode ?? 'quadrado', frames: m.area.sprite_frames ?? h.sprite_frames ?? 1 }
        : null
      area = { kind: m.area.kind, size: m.area.size, sprite }
    }
    if (m.ajudante && invocacao) {
      const { quantidade, ...troca } = m.ajudante
      Object.assign(invocacao, troca)
      invocacao.quantidade += (quantidade ?? 0) * n
    }
    for (const { dados, tipo: proprio } of danosDe(m.dados, m.danos)) {
      const tipo = proprio ?? tipoPadrao
      const simples = /^(\d*)d(\d+|%)$/i.exec(dados)
      if (simples) extras.push({ dados: `${Number(simples[1] || 1) * n}d${simples[2]}`, tipo })
      else for (let k = 0; k < n; k++) extras.push({ dados, tipo })
    }
  })
  const porTipo = new Map<string | null, Dano[]>()
  for (const d of [...base, ...extras]) porTipo.set(d.tipo, [...(porTipo.get(d.tipo) ?? []), d])
  const somados = [...porTipo].map(([tipo, ds]) => ({ dados: juntarDados(ds), tipo }))
  const danos = poder ? comBonus(somados, poder) : somados
  const custoCheio = truque ? 0 : custo
  return { expression: juntarDados(danos) || null, danos: danos.some((d) => d.tipo) ? danos : null, dadosTexto: danosTexto(danos), custo: poder?.meio_pm ? metade(custoCheio) : custoCheio, custoCheio, nomes, area, invocacao, em, aura: aura && !area }
}

/** Marca a melhoria i com n vezes. Um truque não combina com nada: escolher um tira o resto, e vice-versa. */
export function escolherMelhoria(mels: Melhoria[], qtd: number[], i: number, n: number): number[] {
  return mels.map((m, j) => {
    if (j === i) return n
    if (n > 0 && (mels[i].truque || m.truque)) return 0
    return qtd[j] ?? 0
  })
}

/** O que uma melhoria muda além dos campos do formulário (vem do cadastro das magias). Vazio = nada. */
export function extrasTexto(m: Melhoria): string {
  const p: string[] = []
  if (m.dados_base !== undefined) p.push(m.dados_base ? `os dados passam a ser ${m.dados_base}` : 'não rola os dados')
  if (m.area === null) p.push('sem área')
  else if (m.area) p.push(`área: ${areaTexto({ area_kind: m.area.kind, area_size: m.area.size })}`)
  if (m.alvo) p.push(`afeta: ${EFEITO_EM_LABEL[m.alvo].toLowerCase()}`)
  if (m.aura !== undefined) p.push(m.aura ? 'deixa aura' : 'sem aura')
  if (m.ajudante) {
    const a = m.ajudante
    if (a.quantidade) p.push(`+${a.quantidade} ajudante${a.quantidade === 1 ? '' : 's'}`)
    if (a.nome) p.push(`ajudante: ${a.nome}`)
    if (a.tamanho) p.push(`token ${a.tamanho}×${a.tamanho}`)
  }
  return p.join(' · ')
}
