import { useState, type FormEvent } from 'react'
import { MESTRE, moverNaOrdem, ordemDaCena, passarVez, presentesNaCena } from '../lib/turnos'
import type { Character, Token, Turnos } from '../lib/types'
import { Avatar } from './Avatar'

const KEY = 'rpg.turnosBox'

type Props = {
  characters: Character[]
  tokens: Token[]
  /** Nulo = o mestre ainda não mexeu nos turnos desta cena. */
  turnos: Turnos | null
  isGm: boolean
  onIniciativa: () => void
  onUpdate: (patch: Partial<Turnos>) => void
  /** Rola a iniciativa do Mestre com esse modificador. */
  onRolarMestre: (mod: number) => void
}

/** Box à esquerda do mapa, para todos: ordem dos turnos, de quem é a vez e em qual turno a mesa está. */
export function TurnosPanel({ characters, tokens, turnos, isGm, onIniciativa, onUpdate, onRolarMestre }: Props) {
  const [open, setOpen] = useState(() => localStorage.getItem(KEY) !== 'fechada')
  const [mod, setMod] = useState('')

  const presentes = presentesNaCena(characters, tokens)
  const ordem = ordemDaCena(turnos, presentes)
  const coletando = turnos?.coletando ?? false
  const vez = turnos?.vez ?? null

  function toggle() {
    localStorage.setItem(KEY, open ? 'fechada' : 'aberta')
    setOpen(!open)
  }

  function iniciativa() {
    if ((vez || coletando) && !confirm('Pedir novas iniciativas? A ordem atual é apagada e a contagem volta ao turno 1.')) return
    onIniciativa()
  }

  function rolar(e: FormEvent) {
    e.preventDefault()
    onRolarMestre(Number(mod) || 0)
  }

  return (
    <section className={`npc-box ${open ? '' : 'fechada'}`} aria-label="Turnos">
      <button className="section-head" onClick={toggle} aria-expanded={open} title={open ? 'Recolher' : 'Mostrar os turnos'}>
        <span className="chevron">{open ? '◂' : '▸'}</span>
        <h3>Turnos</h3>
        {vez && <span className="turno-numero">Turno {turnos?.rodada}</span>}
      </button>
      {open && (
        <>
          {isGm && (
            <button className={`small ${vez ? '' : 'primary'}`} onClick={iniciativa}>
              Iniciativa
            </button>
          )}
          {coletando && <p className="muted small-text turnos-aviso">Aguardando as iniciativas…</p>}
          <ol className="turnos-lista">
            {ordem.map((o, i) => {
              const c = characters.find((x) => x.id === o.quem)
              const nome = c?.name ?? 'Mestre'
              return (
                <li key={o.quem} aria-current={o.quem === vez || undefined}>
                  <Avatar character={c ?? { name: nome, color: '#c8102e', image_url: null }} size={20} />
                  <span className="turno-nome">
                    <span className={o.quem === vez ? 'da-vez' : ''}>{nome}</span>
                  </span>
                  <span className="turno-valor" title={o.roll && o.valor === null ? 'Rolagem escondida' : 'Iniciativa'}>
                    {o.valor ?? (o.roll ? '?' : '–')}
                  </span>
                  {isGm && !coletando && (
                    <span className="turno-mover">
                      <button
                        aria-label={`Subir ${nome}`}
                        title="Subir"
                        disabled={i === 0}
                        onClick={() => onUpdate({ ordem: moverNaOrdem(turnos, presentes, o.quem, -1) })}
                      >
                        ▲
                      </button>
                      <button
                        aria-label={`Descer ${nome}`}
                        title="Descer"
                        disabled={i === ordem.length - 1}
                        onClick={() => onUpdate({ ordem: moverNaOrdem(turnos, presentes, o.quem, 1) })}
                      >
                        ▼
                      </button>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
          {isGm && coletando && !ordem.some((o) => o.quem === MESTRE && o.roll) && (
            <form className="row" onSubmit={rolar}>
              <label className="row small-text">
                Minha: 1d20 +
                <input type="number" value={mod} placeholder="0" aria-label="Modificador da iniciativa do Mestre" onChange={(e) => setMod(e.target.value)} />
              </label>
              <button className="small rolar">Rolar</button>
            </form>
          )}
          {isGm && turnos && vez && (
            <div className="turnos-acoes">
              <button
                className="small"
                disabled={turnos.rodada === 1 && ordem[0]?.quem === vez}
                onClick={() => onUpdate(passarVez(turnos, presentes, -1))}
              >
                Voltar
              </button>
              <button className="small primary" onClick={() => onUpdate(passarVez(turnos, presentes, 1))}>
                Passar a vez
              </button>
            </div>
          )}
          {isGm && !vez && (
            <button
              className="small"
              title={coletando ? 'Começar sem esperar quem falta' : 'Começar nesta ordem'}
              onClick={() => onUpdate({ coletando: false, vez: ordem[0].quem, rodada: 1 })}
            >
              {coletando ? 'Começar sem esperar' : 'Começar nesta ordem'}
            </button>
          )}
        </>
      )}
    </section>
  )
}
