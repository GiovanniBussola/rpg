import { useState, type KeyboardEvent } from 'react'
import type { Character } from '../lib/types'
import { applyLoss, type Pool } from '../lib/vitals'
import { Avatar } from './Avatar'
import { Section } from './Section'

type Props = {
  /** Personagens mostrados: o jogador vê só o próprio; o mestre vê todos. */
  characters: Character[]
  /** O mestre vê o nome e a imagem de cada personagem. */
  showNames: boolean
  onUpdate: (id: string, patch: Partial<Character>) => void
}

/** PV e PM atuais e temporários na aba Mesa, com o máximo da ficha ao lado para lembrar. */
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
            <Vital
              kind="hp"
              label="PV"
              pool={{ value: c.hp, temp: c.hp_temp ?? 0 }}
              max={c.hp_max}
              onChange={(p) => onUpdate(c.id, { hp: p.value, hp_temp: p.temp })}
            />
            <Vital
              kind="mp"
              label="PM"
              pool={{ value: c.mp, temp: c.mp_temp ?? 0 }}
              max={c.mp_max}
              onChange={(p) => onUpdate(c.id, { mp: p.value, mp_temp: p.temp })}
            />
          </div>
        ))}
      </div>
    </Section>
  )
}

type VitalProps = {
  kind: 'hp' | 'mp'
  label: string
  pool: Pool
  max: number | null
  /** De onde vem o máximo, para a dica do campo. */
  origem?: string
  onChange: (p: Pool) => void
}

/**
 * Uma linha de PV ou PM: barra única com o atual (vermelho/azul) e, emendado nele, o temporário
 * (verde/roxo); o máximo da ficha; e o campo do temporário. Diminuir o atual gasta antes o temporário.
 */
export function Vital({ kind, label, pool, max, origem = 'da ficha', onChange }: VitalProps) {
  const { value, temp } = pool
  // A barra vai até o máximo, ou até atual + temporário quando isso passa do máximo.
  const base = Math.max(0, value ?? 0)
  const total = max === null ? 0 : Math.max(max, base + temp)
  const pct = total > 0 ? base / total : 0
  const tempPct = total > 0 ? temp / total : 0
  const tempLabel = `${label} temporário`

  return (
    <div className={`vital ${kind}`}>
      <span className="vital-label">{label}</span>
      <span className="vital-bar">
        <span className="fill" style={{ width: `${pct * 100}%` }} />
        {tempPct > 0 && <span className="fill temp" style={{ left: `${pct * 100}%`, width: `${tempPct * 100}%` }} />}
        <NumberInput
          value={value}
          min={-9999}
          ariaLabel={`${label} atual`}
          title={temp > 0 ? `Perdas saem primeiro dos ${temp} ${tempLabel.toLowerCase()}s` : undefined}
          onCommit={(v) => onChange(applyLoss(pool, v))}
        />
      </span>
      <span className="vital-max" title={max === null ? 'Preencha o máximo na ficha' : `${label} máximo (${origem})`}>
        / {max ?? '?'}
      </span>
      <span className="vital-temp" title={`${tempLabel}: não conta para o máximo e é gasto primeiro`}>
        <span aria-hidden>+</span>
        <NumberInput
          value={temp}
          min={0}
          emptyAs={0}
          ariaLabel={tempLabel}
          onCommit={(t) => onChange({ value, temp: t ?? 0 })}
        />
      </span>
    </div>
  )
}

type NumberInputProps = {
  value: number | null
  min: number
  max?: number
  ariaLabel: string
  title?: string
  /** Valor gravado quando o campo é apagado (padrão: nulo). */
  emptyAs?: number | null
  onCommit: (v: number | null) => void
}

/** Campo numérico que grava ao sair ou com Enter; Esc desfaz; valor inválido volta ao salvo. */
export function NumberInput({ value, min, max = 9999, ariaLabel, title, emptyAs = null, onCommit }: NumberInputProps) {
  // Enquanto a pessoa digita, o campo mostra o texto dela; fora disso, o valor do banco.
  const [text, setText] = useState<string | null>(null)
  const shown = text ?? (value === null ? '' : String(value))

  function commit() {
    if (text === null) return
    setText(null)
    const t = text.trim()
    const v = t === '' ? emptyAs : Number(t)
    if (v !== null && (!Number.isInteger(v) || v < min || v > max)) return
    if (v !== value) onCommit(v)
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
    <input
      type="number"
      step={1}
      min={min}
      max={max}
      value={shown}
      placeholder="–"
      aria-label={ariaLabel}
      title={title}
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={onKey}
    />
  )
}
