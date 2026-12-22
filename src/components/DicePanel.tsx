import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { lerIndividuais, rollExpression, rollIndividual } from '../lib/dice'
import { DanosRolados } from './DanosRolados'
import { sinal, testesDaFicha } from '../lib/sheet'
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

type Mode = 'teste' | 'comum'
const MODE_KEY = 'rpg.diceMode'

export function DicePanel({ rolls, characters, isGm, author, characterId }: Props) {
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem(MODE_KEY) === 'comum' ? 'comum' : 'teste'))
  const [expr, setExpr] = useState('1d20+')
  const [individual, setIndividual] = useState(false)
  const [label, setLabel] = useState('')
  const [mod, setMod] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [anim, setAnim] = useState(diceAnimEnabled)
  const [view, setView] = useState<'todos' | 'minhas'>('todos')
  // Teste de perícia/atributo
  const [gmCharId, setGmCharId] = useState<string>('')
  const [testKey, setTestKey] = useState('')
  const [sitText, setSitText] = useState('')

  const colorById = new Map(characters.map((c) => [c.id, c.color]))

  function setMode(m: Mode) {
    setModeState(m)
    localStorage.setItem(MODE_KEY, m)
    setError(null)
  }

  // De quem é a ficha usada no teste: o jogador usa a própria; o mestre escolhe.
  const sheetCharId = (isGm ? gmCharId || characters[0]?.id : characterId) ?? ''
  const sheetChar = characters.find((c) => c.id === sheetCharId) ?? null
  const testes = testesDaFicha(sheetChar?.sheet)
  const teste = testes.find((t) => t.key === testKey) ?? testes[0] ?? null
  const sitTrim = sitText.trim()
  const sit = sitTrim === '' || sitTrim === '+' || sitTrim === '-' ? 0 : Number(sitTrim)
  const sitValid = Number.isInteger(sit)
  const testExpr = teste ? `1d20${sinal(teste.valor)}${sinal(sit)}` : ''

  async function roll(expression: string, rollLabel: string | null = label.trim() || null, separar = false) {
    setError(null)
    let result
    try {
      result = separar ? rollIndividual(expression) : rollExpression(expression)
    } catch (e) {
      setError((e as Error).message)
      return
    }
    const { error } = await supabase.from('rolls').insert({
      author,
      character_id: characterId,
      expression: expression.replace(/\s+/g, ''),
      label: rollLabel,
      total: result.total,
      detail: result.detail,
      nat: result.nat,
      is_hidden: isGm && hidden,
    })
    if (error) setError(error.message)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    roll(expr, undefined, individual)
  }

  function submitTest(e: FormEvent) {
    e.preventDefault()
    if (!teste || !sheetChar) return
    if (!sitValid) {
      setError('O modificador precisa ser um número inteiro, por exemplo 2 ou -1')
      return
    }
    const parts = [teste.nome]
    // O mestre rola como "Mestre"; o nome do personagem entra na descrição.
    if (isGm) parts.push(sheetChar.name)
    if (sit) parts.push(`mod ${sinal(sit)}`)
    if (label.trim()) parts.push(label.trim())
    roll(testExpr, parts.join(' · '))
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

  const modStr = sinal(mod)
  const grupos = ['Atributos', 'Perícias'] as const

  return (
    <Section id="dados" title="Dados" className="dice">
      <nav className="tabs log-tabs mode-tabs">
        <button type="button" className={mode === 'teste' ? 'active' : ''} onClick={() => setMode('teste')}>
          Teste de perícia/atributo
        </button>
        <button type="button" className={mode === 'comum' ? 'active' : ''} onClick={() => setMode('comum')}>
          Rolagem comum
        </button>
      </nav>

      {mode === 'teste' ? (
        <form className="test-form" onSubmit={submitTest}>
          {isGm && (
            <label className="field">
              <span>Personagem</span>
              <select value={sheetCharId} onChange={(e) => setGmCharId(e.target.value)}>
                {characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {testes.length === 0 ? (
            <p className="muted small-text">
              {sheetChar
                ? isGm
                  ? `A ficha de ${sheetChar.name} ainda não tem valores. Preencha em Personagens → Ficha.`
                  : 'Sua ficha ainda não tem valores. Preencha na aba Personagem.'
                : 'Nenhum personagem.'}
            </p>
          ) : (
            <>
              <div className="test-row">
                <label className="field grow">
                  <span>Teste</span>
                  <select value={teste?.key ?? ''} onChange={(e) => setTestKey(e.target.value)}>
                    {grupos.map((g) => (
                      <optgroup key={g} label={g}>
                        {testes
                          .filter((t) => t.grupo === g)
                          .map((t) => (
                            <option key={t.key} value={t.key}>
                              {t.nome} ({sinal(t.valor) || '+0'})
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="field sit">
                  <span>Modificador</span>
                  <input
                    inputMode="numeric"
                    value={sitText}
                    onChange={(e) => setSitText(e.target.value)}
                    placeholder="0"
                    title="Bônus ou penalidade da situação (magias, condições…), ex.: 2 ou -1"
                  />
                </label>
              </div>
              <button className="primary test-btn">
                Rolar {teste?.nome} <code>{sitValid ? testExpr : '…'}</code>
              </button>
            </>
          )}
        </form>
      ) : (
        <>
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
          <div className="tabs log-tabs soma-tabs" role="group" aria-label="Como tratar vários dados">
            <button
              type="button"
              className={individual ? '' : 'active'}
              aria-pressed={!individual}
              onClick={() => setIndividual(false)}
              title="2d20+5 soma os dois dados e o modificador"
            >
              Somar
            </button>
            <button
              type="button"
              className={individual ? 'active' : ''}
              aria-pressed={individual}
              onClick={() => setIndividual(true)}
              title="2d20+5 rola 1d20+5 duas vezes, cada uma com o seu total"
            >
              Individual
            </button>
          </div>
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
        </>
      )}
      <input
        className="label-input"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder={mode === 'teste' ? 'Observação (opcional): Bênção, contra veneno…' : 'Descrição (opcional): Ataque, Dano…'}
      />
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
            {(lerIndividuais(r.detail) ?? [r]).map((parte, i) => (
              <div key={i} className={`roll-body ${parte.nat ?? ''}`}>
                <span className="detail">{parte.detail}</span>
                <span className="total">{parte.total}</span>
              </div>
            ))}
            <DanosRolados roll={r} />
            {r.nat === 'crit' && <div className="nat">20 natural!</div>}
            {r.nat === 'fumble' && <div className="nat">1 natural</div>}
          </li>
        ))}
        {shown.length === 0 && <li className="muted">Nenhuma rolagem ainda.</li>}
      </ol>
    </Section>
  )
}
