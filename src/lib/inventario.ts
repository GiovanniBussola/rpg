/** Item de um inventário (0030_inventario.sql). */
export type Item = {
  id: string
  /** De quem é. Nulo = inventário geral. */
  character_id: string | null
  texto: string
  /** Nula = item sem quantidade. 0 = acabou. */
  quantidade: number | null
  /** Preço de uma unidade, em T$. */
  valor: number | null
  created_at: string
}

/** Tibares de um personagem ou do inventário geral. Só o banco altera, pela função mexer_tibares. */
export type Bolsa = { id: string; character_id: string | null; tibares: number; created_at: string }

export const TIBARES_MAX = 99_999_999
export const QUANTIDADE_MAX = 99_999
export const TEXTO_MAX = 200

/** 1250.5 → "T$ 1.250,50"; valor inteiro sai sem centavos. */
export function emTibares(v: number): string {
  return `T$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`
}

/** Lê um valor como se escreve em português: "15", "0,5", "1.250" (mil) e também "0.5". Nulo = não é um valor válido. */
export function lerTibares(texto: string): number | null {
  let t = texto.trim()
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replaceAll('.', '')
  if (!/^\d+([.,]\d{1,2})?$/.test(t)) return null
  const v = Number(t.replace(',', '.'))
  return v <= TIBARES_MAX ? v : null
}

/** Um inventário para onde um item pode ir. id nulo = geral. */
export type Destino = { id: string | null; nome: string }

/** Destinos possíveis: os personagens informados e o geral. */
export function destinosDe(characters: { id: string; name: string }[]): Destino[] {
  return [...characters.map((c) => ({ id: c.id, nome: c.name })), { id: null, nome: 'Inventário geral' }]
}
