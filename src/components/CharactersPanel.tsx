import { useState } from 'react'
import type { Character } from '../lib/types'
import { Avatar } from './Avatar'

type Props = {
  characters: Character[]
  myCharacterId: string | null
  onUpdate: (id: string, patch: Partial<Character>) => void
}

export function CharactersPanel({ characters, myCharacterId, onUpdate }: Props) {
  return (
    <section className="panel">
      <h3>Grupo</h3>
      {characters.length === 0 && <p className="muted">Nenhum personagem.</p>}
      <ul className="party">
        {characters.map((c) => (
          <li key={c.id} className={c.id === myCharacterId ? 'mine' : ''}>
            <div className="party-name">
              <Avatar character={c} size={28} />
              <strong>{c.name}</strong>
            </div>
            <Stat label="PV" kind="hp" value={c.hp} max={c.hp_max} onChange={(hp) => onUpdate(c.id, { hp })} />
            <Stat label="PM" kind="mp" value={c.mp} max={c.mp_max} onChange={(mp) => onUpdate(c.id, { mp })} />
          </li>
        ))}
      </ul>
    </section>
  )
}

type StatProps = {
  label: string
  kind: 'hp' | 'mp'
  value: number
  max: number
  onChange: (v: number) => void
}

function Stat({ label, kind, value, max, onChange }: StatProps) {
  const [editing, setEditing] = useState<string | null>(null)
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0

  function commit() {
    if (editing === null) return
    const text = editing.trim()
    setEditing(null)
    if (!text) return
    // "+5" ou "-3" aplicam uma variação, um número puro define o valor.
    const n = Number(text)
    if (Number.isNaN(n)) return
    onChange(/^[+-]/.test(text) ? value + n : n)
  }

  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <button className="step" onClick={() => onChange(value - 1)} aria-label={`${label} -1`}>
        −
      </button>
      <div className={`bar ${kind}`}>
        <div className="fill" style={{ width: `${pct}%` }} />
        {editing === null ? (
          <button className="bar-text" onClick={() => setEditing('')} title="Clique para digitar (ex.: -7, +3 ou 20)">
            {value} / {max}
          </button>
        ) : (
          <input
            autoFocus
            className="bar-input"
            value={editing}
            placeholder="-7, +3 ou 20"
            onChange={(e) => setEditing(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') setEditing(null)
            }}
          />
        )}
      </div>
      <button className="step" onClick={() => onChange(value + 1)} aria-label={`${label} +1`}>
        +
      </button>
    </div>
  )
}
