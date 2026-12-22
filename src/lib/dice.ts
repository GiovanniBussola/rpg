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
