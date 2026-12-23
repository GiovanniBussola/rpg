import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { lerIndividuais, rollExpression, rollIndividual } from '../lib/dice'
import { DanosRolados } from './DanosRolados'
import { sinal, testesDaFicha } from '../lib/sheet'
import type { Character, Roll } from '../lib/types'
import { Avatar } from './Avatar'
import { diceAnimEnabled, setDiceAnimEnabled } from './DiceOverlay'

type Props = {
  rolls: Roll[]
  characters: Character[]
  isGm: boolean
  author: string
  characterId: string | null
}

/** Distância do fim do histórico, em px, em que a pessoa ainda está acompanhando as mensagens novas. */
const PERTO_DO_FIM = 40

/** Botões rápidos: cada dado com a sua silhueta (caixa de 44 × 44) e a altura do texto dentro dela. */
const QUICK_DICE = [
  { lados: 4, forma: 'M22 4 41 38H3Z', y: 30 },
  { lados: 6, forma: 'M6 6H38V38H6Z', y: 22 },
  { lados: 8, forma: 'M22 2 42 22 22 42 2 22Z', y: 22 },
  { lados: 10, forma: 'M22 3 41 19 38 28 22 41 6 28 3 19Z', y: 22 },
  { lados: 12, forma: 'M22 3 41 17 34 39H10L3 17Z', y: 23 },
  { lados: 20, forma: 'M22 2 40 12V32L22 42 4 32V12Z', y: 22 },
  { lados: 100, forma: 'M14 3H30L41 14V30L30 41H14L3 30V14Z', y: 22 },
]

type Mode = 'teste' | 'comum'
const MODE_KEY = 'rpg.diceMode'

export function DicePanel({ rolls, characters, isGm, author, characterId }: Props) {
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem(MODE_KEY) === 'comum' ? 'comum' : 'teste'))
  const [expr, setExpr] = useState('1d20+')
  const [individual, setIndividual] = useState(false)
  const [label, setLabel] = useState('')
  const [hidden, setHidden] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [anim, setAnim] = useState(diceAnimEnabled)
  const [view, setView] = useState<'todos' | 'minhas'>('todos')
  // Teste de perícia/atributo
  const [gmCharId, setGmCharId] = useState<string>('')
  const [testKey, setTestKey] = useState('')
  const [sitText, setSitText] = useState('')

  const charById = new Map(characters.map((c) => [c.id, c]))
  const logRef = useRef<HTMLOListElement>(null)
  const noFim = useRef(true)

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
    // Quem rolou quer ver o próprio resultado, mesmo que estivesse lendo mensagens antigas.
    else irParaOFim()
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

  const daAba =
    view === 'todos'
      ? rolls
      : rolls.filter((r) => (isGm ? !r.character_id && r.author === author : r.character_id === characterId))
  // A tabela vem da mais nova para a mais antiga; no chat, a mais nova fica embaixo.
  const shown = [...daAba].reverse()
  const ultima = shown.at(-1)?.id

  function irParaOFim() {
    noFim.current = true
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }

  // Mensagem nova rola o chat para o fim, a não ser que a pessoa tenha subido para ler as antigas.
  useLayoutEffect(() => {
    const el = logRef.current
    if (el && noFim.current) el.scrollTop = el.scrollHeight
  }, [ultima, view, mode, error])

  function mudarAba(v: 'todos' | 'minhas') {
    noFim.current = true
    setView(v)
  }

  const grupos = ['Atributos', 'Perícias'] as const

  const seletorPersonagem = isGm && (
    <label className="field grow">
      <span>Personagem</span>
      <select value={sheetCharId} onChange={(e) => setGmCharId(e.target.value)}>
        {characters.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <section className="chat" aria-label="Chat de rolagens">
      <header className="chat-head">
        <h3>Rolagens</h3>
        <div className="escolha" role="group" aria-label="Quais rolagens mostrar">
          <button type="button" className={view === 'todos' ? 'active' : ''} aria-pressed={view === 'todos'} onClick={() => mudarAba('todos')}>
            Todos
          </button>
          <button type="button" className={view === 'minhas' ? 'active' : ''} aria-pressed={view === 'minhas'} onClick={() => mudarAba('minhas')}>
            Minhas
          </button>
        </div>
        {isGm && (
          <button type="button" className="limpar" title="Limpar histórico" onClick={clearHistory}>
            Limpar
          </button>
        )}
      </header>

      <ol
        className="chat-log"
        ref={logRef}
        tabIndex={0}
        aria-label="Histórico de rolagens"
        onScroll={(e) => {
          const el = e.currentTarget
          noFim.current = el.scrollHeight - el.scrollTop - el.clientHeight < PERTO_DO_FIM
        }}
      >
        {shown.map((r) => {
          const char = r.character_id ? charById.get(r.character_id) : undefined
          return (
            <li key={r.id} className={r.is_hidden ? 'roll hidden-roll' : 'roll'}>
              <Avatar character={char ?? { name: r.author, color: '#5a606e', image_url: null }} size={26} />
              <div className="roll-main">
                <div className="roll-head">
                  <span className="who">{r.author}</span>
                  <span className="what">{r.label}</span>
                  {r.is_hidden && <span className="badge">escondida</span>}
                  <time>{new Date(r.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
                {(lerIndividuais(r.detail) ?? [r]).map((parte, i) => (
                  <div key={i} className={`roll-body ${parte.nat ?? ''}`}>
                    <span className="detail">{parte.detail}</span>
                    {parte.nat && <span className="nat">{parte.nat === 'crit' ? '20 natural' : '1 natural'}</span>}
                    <span className="total">{parte.total}</span>
                  </div>
                ))}
                <DanosRolados roll={r} />
              </div>
            </li>
          )
        })}
        {shown.length === 0 && <li className="muted chat-vazio">Nenhuma rolagem ainda.</li>}
      </ol>

      <div className="chat-form">
        <nav className="chat-modos">
          <button type="button" className={mode === 'comum' ? 'active' : ''} aria-pressed={mode === 'comum'} onClick={() => setMode('comum')}>
            Rolagem comum
          </button>
          <button type="button" className={mode === 'teste' ? 'active' : ''} aria-pressed={mode === 'teste'} onClick={() => setMode('teste')}>
            Teste de perícia/atributo
          </button>
        </nav>

        {mode === 'teste' ? (
          <form className="test-form" onSubmit={submitTest}>
            {testes.length === 0 && seletorPersonagem}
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
                  {seletorPersonagem}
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
                placeholder="2d20+10"
                aria-label="Expressão"
              />
              <button className="primary">Rolar</button>
            </form>
            <div className="quick">
              {QUICK_DICE.map((d) => (
                <button key={d.lados} type="button" title={`Rolar 1d${d.lados}`} onClick={() => roll(`1d${d.lados}`)}>
                  <svg viewBox="0 0 44 44">
                    <path d={d.forma} />
                    <text x="22" y={d.y}>
                      d{d.lados}
                    </text>
                  </svg>
                </button>
              ))}
            </div>
            <div className="escolha soma" role="group" aria-label="Como tratar vários dados">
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
          </>
        )}
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          aria-label={mode === 'teste' ? 'Observação' : 'Descrição'}
          placeholder={mode === 'teste' ? 'Observação (opcional): Bênção, contra veneno…' : 'Descrição (opcional): Ataque, Dano…'}
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="chat-opcoes">
          <label className="check">
            <input
              type="checkbox"
              checked={anim}
              onChange={(e) => {
                setAnim(e.target.checked)
                setDiceAnimEnabled(e.target.checked)
              }}
            />
            Animação 3D
          </label>
          {isGm && (
            <label className="check">
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
              Escondida (só o mestre vê)
            </label>
          )}
        </div>
      </div>
    </section>
  )
}
