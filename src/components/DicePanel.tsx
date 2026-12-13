import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { rollExpression } from '../lib/dice'
import type { Character, Roll } from '../lib/types'
import { Section } from './Section'
import { diceAnimEnabled, setDiceAnimEnabled } from './DiceOverlay'

type Props = {
  rolls: Roll[]
  characters: Character[]
  isGm: boolean
  author: string
  characterId: string | null
}

const QUICK_DICE = [4, 6, 8, 10, 12, 20, 100]

export function DicePanel({ rolls, characters, isGm, author, characterId }: Props) {
  const [expr, setExpr] = useState('1d20+')
  const [label, setLabel] = useState('')
  const [mod, setMod] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [anim, setAnim] = useState(diceAnimEnabled)
  const [view, setView] = useState<'todos' | 'minhas'>('todos')

  const colorById = new Map(characters.map((c) => [c.id, c.color]))

  async function roll(expression: string) {
    setError(null)
    let result
    try {
      result = rollExpression(expression)
    } catch (e) {
      setError((e as Error).message)
      return
    }
    const { error } = await supabase.from('rolls').insert({
      author,
      character_id: characterId,
      expression: expression.replace(/\s+/g, ''),
      label: label.trim() || null,
      total: result.total,
      detail: result.detail,
      nat: result.nat,
      is_hidden: isGm && hidden,
    })
    if (error) setError(error.message)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    roll(expr)
  }

  async function clearHistory() {
    if (!confirm('Apagar todo o histórico de rolagens?')) return
    const { error } = await supabase.from('rolls').delete().gte('created_at', '1970-01-01')
    if (error) alert(error.message)
  }

  const shown =
    view === 'todos'
      ? rolls
      : rolls.filter((r) => (isGm ? !r.character_id && r.author === author : r.character_id === characterId))

  const modStr = mod === 0 ? '' : mod > 0 ? `+${mod}` : `${mod}`

  return (
    <Section id="dados" title="Dados" className="dice">
      <form className="dice-form" onSubmit={submit}>
        <input
          className="expr"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="1d20+5"
          aria-label="Expressão"
        />
        <button className="primary">Rolar</button>
      </form>
      <input
        className="label-input"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Descrição (opcional): Ataque, Furtividade…"
      />
      <div className="quick">
        {QUICK_DICE.map((n) => (
          <button key={n} type="button" onClick={() => roll(`1d${n}${modStr}`)}>
            d{n}
          </button>
        ))}
        <label className="mod">
          mod
          <input type="number" value={mod} onChange={(e) => setMod(Number(e.target.value) || 0)} />
        </label>
      </div>
      <label className="check small-text">
        <input
          type="checkbox"
          checked={anim}
          onChange={(e) => {
            setAnim(e.target.checked)
            setDiceAnimEnabled(e.target.checked)
          }}
        />
        Animação 3D dos dados
      </label>
      {isGm && (
        <div className="row between">
          <label className="check">
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
            Rolagem escondida (só o mestre vê)
          </label>
          <button type="button" className="ghost small" onClick={clearHistory}>
            Limpar histórico
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <nav className="tabs log-tabs">
        <button className={view === 'minhas' ? 'active' : ''} onClick={() => setView('minhas')}>
          Minhas
        </button>
        <button className={view === 'todos' ? 'active' : ''} onClick={() => setView('todos')}>
          Todos
        </button>
      </nav>
      <ol className="log">
        {shown.map((r) => (
          <li key={r.id} className={`roll ${r.nat ?? ''} ${r.is_hidden ? 'hidden-roll' : ''}`}>
            <div className="roll-head">
              <span className="who" style={{ color: r.character_id ? colorById.get(r.character_id) : undefined }}>
                {r.author}
              </span>
              {r.label && <span className="what">{r.label}</span>}
              {r.is_hidden && <span className="badge">escondida</span>}
              <time>{new Date(r.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time>
            </div>
            <div className="roll-body">
              <span className="detail">{r.detail}</span>
              <span className="total">{r.total}</span>
            </div>
            {r.nat === 'crit' && <div className="nat">20 natural!</div>}
            {r.nat === 'fumble' && <div className="nat">1 natural</div>}
          </li>
        ))}
        {shown.length === 0 && <li className="muted">Nenhuma rolagem ainda.</li>}
      </ol>
    </Section>
  )
}
