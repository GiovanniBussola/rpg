// Converte o texto de detalhe de uma rolagem ("2d20kh1 [17, (4)] + 1d6 [3] + 5")
// na notação predeterminada da dice-box-threejs ("2d20+1d6@17,4,3"),
// para que todos vejam os dados caírem exatamente nos valores rolados.

const ANIMATABLE = new Set([4, 6, 8, 10, 12, 20, 100])
const MAX_DICE = 20

export function detailToNotation(detail: string): string | null {
  const groups: string[] = []
  const values: number[] = []
  const re = /(\d*)d(\d+|%)(?:k[hl]?\d+)?\s\[([^\]]*)\]/g
  for (const m of detail.matchAll(re)) {
    const sides = m[2] === '%' ? 100 : Number(m[2])
    if (!ANIMATABLE.has(sides)) continue
    const vals = m[3].split(',').map((v) => Number(v.replace(/[()\s]/g, '')))
    if (vals.some((v) => Number.isNaN(v))) continue
    groups.push(`${vals.length}d${sides}`)
    values.push(...vals)
  }
  if (values.length === 0 || values.length > MAX_DICE) return null
  return `${groups.join('+')}@${values.join(',')}`
}
