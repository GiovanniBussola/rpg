// Converte o texto de detalhe de uma rolagem ("2d20kh1 [17, (4)] + 1d6 [3] + 5")
// na notação predeterminada da dice-box-threejs ("2d20+1d6@17,4,3"),
// para que todos vejam os dados caírem exatamente nos valores rolados.

//
// O d100 cai como na mesa física: um dado de dezenas (00 a 90) e um d10 de unidades (0 a 9).
// 47 = 40 e 7, 7 = 00 e 7, 100 = 00 e 0.

const ANIMATABLE = new Set([4, 6, 8, 10, 12, 20, 100])
const MAX_DICE = 30 // dados na tela; cada d100 conta como dois

export function detailToNotation(detail: string): string | null {
  // A biblioteca junta grupos do mesmo tipo no primeiro deles, então os valores
  // precisam ir agrupados por tipo, na ordem em que cada tipo aparece.
  const byType = new Map<number, number[]>()
  const add = (sides: number, vals: number[]) => byType.set(sides, [...(byType.get(sides) ?? []), ...vals])
  const re = /(\d*)d(\d+|%)(?:k[hl]?\d+)?\s\[([^\]]*)\]/g
  for (const m of detail.matchAll(re)) {
    const sides = m[2] === '%' ? 100 : Number(m[2])
    if (!ANIMATABLE.has(sides)) continue
    const vals = m[3].split(',').map((v) => Number(v.replace(/[()\s]/g, '')))
    if (vals.some((v) => Number.isNaN(v))) continue
    if (sides === 100) {
      // Na biblioteca, a face "00" do d100 vale 100 e a face "0" do d10 vale 10.
      add(100, vals.map((v) => (Math.floor(v / 10) % 10) * 10 || 100))
      add(10, vals.map((v) => v % 10 || 10))
    } else {
      add(sides, vals)
    }
  }
  const values = [...byType.values()].flat()
  if (values.length === 0 || values.length > MAX_DICE) return null
  const groups = [...byType].map(([sides, vals]) => `${vals.length}d${sides}`)
  return `${groups.join('+')}@${values.join(',')}`
}
