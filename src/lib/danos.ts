// Tipos de dano das habilidades (supabase/migrations/0021_tipos_de_dano.sql e docs/DOCUMENTACAO.md 3.8).
// Só dá nome ao que foi rolado: o site não aplica resistência nem desconta PV.

export const TIPOS_DANO = [
  'ácido',
  'corte',
  'eletricidade',
  'essência',
  'fogo',
  'frio',
  'impacto',
  'luz',
  'perfuração',
  'psíquico',
  'trevas',
] as const

/** Dados de um tipo de dano. Tipo nulo = não informado. */
export type Dano = { dados: string; tipo: string | null }

/** Quanto saiu de um tipo numa rolagem. */
export type DanoRolado = { tipo: string | null; total: number }

const limpar = (dados: string) => dados.replace(/\s+/g, '').replace(/^\+/, '')

/** Tira espaços e linhas sem dados. */
export function limparDanos(danos: Dano[]): Dano[] {
  return danos.map((d) => ({ dados: limpar(d.dados), tipo: d.tipo || null })).filter((d) => d.dados)
}

/** Todos os dados numa expressão só, para o rolador: 4d6 e 4d6 = "4d6+4d6". */
export function juntarDados(danos: Dano[]): string {
  return limparDanos(danos)
    .map((d, i) => (i === 0 || d.dados.startsWith('-') ? d.dados : `+${d.dados}`))
    .join('')
}

/** Separa os dados por tipo. Se os tipos não baterem com os dados (editados por fora), valem os dados, sem tipo. */
export function danosDe(dados: string | null | undefined, danos: Dano[] | null | undefined): Dano[] {
  const texto = limpar(dados ?? '')
  if (Array.isArray(danos) && juntarDados(danos) === texto) return danos
  return texto ? [{ dados: texto, tipo: null }] : []
}

/** Texto para mostrar, ex.: "4d6 perfuração + 4d6 fogo". */
export function danosTexto(danos: Dano[]): string {
  return limparDanos(danos)
    .map((d) => (d.tipo ? `${d.dados} ${d.tipo}` : d.dados))
    .join(' + ')
}

/** Soma o resultado de cada termo da expressão (rollExpression) no tipo a que ele pertence. */
export function totaisPorTipo(danos: Dano[], termos: number[]): DanoRolado[] {
  const totais = new Map<string | null, number>()
  let i = 0
  for (const d of limparDanos(danos)) {
    const n = d.dados.match(/[+-]?[^+-]+/g)?.length ?? 0
    const soma = termos.slice(i, i + n).reduce((s, t) => s + t, 0)
    totais.set(d.tipo, (totais.get(d.tipo) ?? 0) + soma)
    i += n
  }
  return [...totais].map(([tipo, total]) => ({ tipo, total }))
}

/** Lê a coluna danos de uma rolagem com tolerância: qualquer jogador grava rolagens. */
export function danosRolados(r: { danos?: unknown }): DanoRolado[] {
  if (!Array.isArray(r.danos)) return []
  return r.danos.filter((d): d is DanoRolado => typeof d?.total === 'number' && (d.tipo === null || typeof d.tipo === 'string'))
}
