import { danosRolados } from '../lib/danos'
import type { Roll } from '../lib/types'

/** Total de cada tipo de dano de uma rolagem, no histórico e na animação. */
export function DanosRolados({ roll }: { roll: Pick<Roll, 'danos'> }) {
  const danos = danosRolados(roll)
  if (danos.length === 0) return null
  return (
    <span className="danos">
      {danos.map((d, i) => (
        <span key={i} className="dano">
          <b>{d.total}</b> {d.tipo ?? 'sem tipo'}
        </span>
      ))}
    </span>
  )
}
