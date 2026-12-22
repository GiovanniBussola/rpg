export type RollResult = {
  total: number
  detail: string
  nat: 'crit' | 'fumble' | null
  /** Resultado de cada termo, com sinal: 2d6+3 = [7, 3]. */
  termos: number[]
}

/** Inteiro uniforme em [1, sides], usando o gerador criptográfico do navegador. */
export function rollDie(sides: number): number {
  const limit = Math.floor(0x100000000 / sides) * sides
  const buf = new Uint32Array(1)
  let v: number
  do {
    crypto.getRandomValues(buf)
    v = buf[0]
  } while (v >= limit)
  return (v % sides) + 1
}

/**
 * Rola uma expressão como "1d20+5", "2d6+1d4-1", "d%", "2d20kh1" (maior) ou "2d20kl1" (menor).
 * Lança Error com mensagem em português se a expressão for inválida.
 */
export function rollExpression(input: string, rng: (sides: number) => number = rollDie): RollResult {
  const expr = input.toLowerCase().replace(/\s+/g, '')
  if (!expr) throw new Error('Digite uma expressão, por exemplo 1d20+5')
  const parts = expr.match(/[+-]?[^+-]+/g)
  if (!parts || parts.join('') !== expr) throw new Error('Expressão inválida')

  const termos: number[] = []
  let nat: RollResult['nat'] = null
  let d20Groups = 0
  const out: string[] = []

  parts.forEach((raw, i) => {
    const sign = raw.startsWith('-') ? -1 : 1
    const body = raw.replace(/^[+-]/, '')
    const signStr = i === 0 ? (sign < 0 ? '-' : '') : sign < 0 ? ' - ' : ' + '

    const m = body.match(/^(\d*)d(\d+|%)(?:(kh|kl|k)(\d+))?$/)
    if (m) {
      const count = m[1] ? Number(m[1]) : 1
      const sides = m[2] === '%' ? 100 : Number(m[2])
      if (count < 1 || count > 100) throw new Error('Use entre 1 e 100 dados por grupo')
      if (sides < 2 || sides > 1000) throw new Error('Dados precisam ter entre 2 e 1000 lados')
      const rolls = Array.from({ length: count }, () => rng(sides))
      let keptIdx = rolls.map((_, j) => j)
      if (m[3]) {
        const n = Math.max(1, Math.min(Number(m[4]), count))
        const low = m[3] === 'kl'
        keptIdx = [...keptIdx].sort((a, b) => (low ? rolls[a] - rolls[b] : rolls[b] - rolls[a])).slice(0, n)
      }
      const kept = new Set(keptIdx)
      const sum = keptIdx.reduce((s, j) => s + rolls[j], 0)
      termos.push(sign * sum)
      out.push(`${signStr}${body} [${rolls.map((r, j) => (kept.has(j) ? `${r}` : `(${r})`)).join(', ')}]`)
      if (sides === 20) {
        d20Groups++
        if (keptIdx.length === 1) {
          const v = rolls[keptIdx[0]]
          nat = v === 20 ? 'crit' : v === 1 ? 'fumble' : null
        }
      }
      return
    }
    if (/^\d+$/.test(body)) {
      termos.push(sign * Number(body))
      out.push(`${signStr}${body}`)
      return
    }
    throw new Error(`Não entendi "${body}"`)
  })

  if (d20Groups !== 1) nat = null
  const total = termos.reduce((s, t) => s + t, 0)
  return { total, termos, detail: out.join(''), nat }
}

/** Uma das rolagens de uma expressão rolada no modo individual. */
export type RolagemIndividual = { detail: string; total: number; nat: RollResult['nat'] }

const SEPARADOR = ' | '
const MAX_INDIVIDUAIS = 20

/**
 * Rola a expressão inteira uma vez para cada dado do primeiro grupo: 2d20+34 vira 1d20+34 duas vezes.
 * O detalhe junta as rolagens ("1d20 [17] + 34 = 51 | 1d20 [4] + 34 = 38") e o total é o da maior.
 */
export function rollIndividual(input: string, rng: (sides: number) => number = rollDie): RollResult {
  const expr = input.toLowerCase().replace(/\s+/g, '')
  const m = expr.match(/^([+-]?)(\d+)(d(?:\d+|%)(k[hl]?\d+)?.*)$/)
  // Sem dados no começo ou com um dado só, não há o que separar.
  if (!m || Number(m[2]) === 1) return rollExpression(input, rng)
  if (m[4]) throw new Error('No modo individual, escreva sem kh/kl, por exemplo 2d20+5')
  const vezes = Number(m[2])
  if (vezes < 1 || vezes > MAX_INDIVIDUAIS) throw new Error(`No modo individual, use entre 1 e ${MAX_INDIVIDUAIS} dados`)

  const rolagens = Array.from({ length: vezes }, () => rollExpression(`${m[1]}1${m[3]}`, rng))
  const maior = rolagens.reduce((a, b) => (b.total > a.total ? b : a))
  return {
    total: maior.total,
    termos: maior.termos,
    detail: rolagens.map((r) => `${r.detail} = ${r.total}`).join(SEPARADOR),
    // O 20 e o 1 naturais são de cada rolagem, não do conjunto (veja lerIndividuais).
    nat: null,
  }
}

/** Separa o detalhe gravado por rollIndividual. Devolve null se a rolagem for comum. */
export function lerIndividuais(detail: string): RolagemIndividual[] | null {
  if (!detail.includes(SEPARADOR)) return null
  const out: RolagemIndividual[] = []
  for (const parte of detail.split(SEPARADOR)) {
    const m = parte.match(/^(.*) = (-?\d+)$/)
    if (!m) return null
    // Mesma regra de rollExpression: um único grupo de d20 com um único dado mantido.
    const d20 = [...m[1].matchAll(/d20(?:k[hl]?\d+)? \[([^\]]*)\]/g)]
    const mantidos = d20.length === 1 ? d20[0][1].split(', ').filter((v) => !v.startsWith('(')) : []
    const v = mantidos.length === 1 ? Number(mantidos[0]) : null
    out.push({ detail: m[1], total: Number(m[2]), nat: v === 20 ? 'crit' : v === 1 ? 'fumble' : null })
  }
  return out
}
