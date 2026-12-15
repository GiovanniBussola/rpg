import { useState, type KeyboardEvent } from 'react'
import type { Character } from '../lib/types'
import { Avatar } from './Avatar'
import { Section } from './Section'

type Props = {
  /** Personagens mostrados: o jogador vê só o próprio; o mestre vê todos. */
  characters: Character[]
  /** O mestre vê o nome e a imagem de cada personagem. */
  showNames: boolean
  onUpdate: (id: string, patch: Partial<Character>) => void
}

/** PV e PM atuais na aba Mesa, com o máximo da ficha ao lado para lembrar. */
export function VitalsPanel({ characters, showNames, onUpdate }: Props) {
  if (characters.length === 0) return null
  return (
    <Section id="pv-pm" title="PV e PM">
      <div className="vitals-list">
        {characters.map((c) => (
          <div key={c.id} className="vitals">
            {showNames && (
              <div className="vitals-name">
                <Avatar character={c} size={20} />
                <span>{c.name}</span>
              </div>
            )}
            <Vital kind="hp" label="PV" value={c.hp} max={c.hp_max} onChange={(hp) => onUpdate(c.id, { hp })} />
            <Vital kind="mp" label="PM" value={c.mp} max={c.mp_max} onChange={(mp) => onUpdate(c.id, { mp })} />
          </div>
        ))}
      </div>
    </Section>
  )
}

type VitalProps = {
  kind: 'hp' | 'mp'
  label: string
  value: number | null
  max: number | null
  onChange: (v: number | null) => void
}

/** Um valor atual editável (grava ao sair do campo ou com Enter) e o máximo ao lado. */
function Vital({ kind, label, value, max, onChange }: VitalProps) {
  // Enquanto a pessoa digita, o campo mostra o texto dela; fora disso, o valor do banco.
  const [text, setText] = useState<string | null>(null)
  const shown = text ?? (value === null ? '' : String(value))
  const pct = max && value !== null ? Math.max(0, Math.min(1, value / max)) : 0

  function commit() {
    if (text === null) return
    setText(null)
    const t = text.trim()
    if (t === '') return value === null ? undefined : onChange(null)
    const v = Number(t)
    if (!Number.isInteger(v) || v < -9999 || v > 9999) return // inválido: volta ao valor salvo
    if (v !== value) onChange(v)
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') e.currentTarget.blur()
    if (e.key === 'Escape') {
      setText(null)
      // Sem texto pendente, o blur não grava nada.
      requestAnimationFrame(() => (e.target as HTMLInputElement).blur())
    }
  }

  return (
    <label className={`vital ${kind}`}>
      <span className="vital-label">{label}</span>
      <span className="vital-bar">
        <span className="fill" style={{ width: `${pct * 100}%` }} />
        <input
          type="number"
          step={1}
          value={shown}
          placeholder="–"
          aria-label={`${label} atual`}
          onChange={(e) => setText(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={commit}
          onKeyDown={onKey}
        />
      </span>
      <span className="vital-max" title={max === null ? 'Preencha o máximo na ficha' : `${label} máximo (da ficha)`}>
        / {max ?? '?'}
      </span>
    </label>
  )
}
