import { useState, type KeyboardEvent } from 'react'
import type { Character } from '../lib/types'
import { recover, spend, type Pool } from '../lib/vitals'
import { Avatar } from './Avatar'

const KEY = 'rpg.pvPmBox'

type Props = {
  /** Personagens mostrados: o jogador vê só o próprio; o mestre vê todos. */
  characters: Character[]
  /** O mestre vê o nome e a imagem de cada personagem. */
  showNames: boolean
  onUpdate: (id: string, patch: Partial<Character>) => void
}

/**
 * Box à esquerda do mapa: PV e PM dos personagens. As barras só mostram; quem muda o valor são os botões.
 * O mestre, que vê todos, tem uma linha por personagem para o combate inteiro caber na tela.
 */
export function VitalsPanel({ characters, showNames, onUpdate }: Props) {
  const [open, setOpen] = useState(() => localStorage.getItem(KEY) !== 'fechada')
  if (characters.length === 0) return null

  function toggle() {
    localStorage.setItem(KEY, open ? 'fechada' : 'aberta')
    setOpen(!open)
  }

  return (
    <section className={`npc-box ${open ? '' : 'fechada'}`} aria-label="PV e PM">
      <button className="section-head" onClick={toggle} aria-expanded={open} title={open ? 'Recolher' : 'Mostrar PV e PM'}>
        <span className="chevron">{open ? '◂' : '▸'}</span>
        <h3>PV e PM</h3>
      </button>
      {open && (
        <div className="vitals-list">
          {showNames && <VitalsTitulos labels={['PV', 'PM']} />}
          {characters.map((c) => {
            const itens: Item[] = [
              {
                kind: 'hp',
                label: 'PV',
                pool: { value: c.hp, temp: c.hp_temp ?? 0 },
                max: c.hp_max,
                onChange: (p) => onUpdate(c.id, { hp: p.value, hp_temp: p.temp }),
              },
              {
                kind: 'mp',
                label: 'PM',
                pool: { value: c.mp, temp: c.mp_temp ?? 0 },
                max: c.mp_max,
                onChange: (p) => onUpdate(c.id, { mp: p.value, mp_temp: p.temp }),
              },
            ]
            if (showNames) return <VitalsRow key={c.id} avatar={c} nome={c.name} itens={itens} />
            return (
              <div key={c.id} className="vitals">
                {itens.map((i) => (
                  <Vital key={i.kind} {...i} dono="" />
                ))}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

type Item = Pick<VitalProps, 'kind' | 'label' | 'pool' | 'max' | 'origem' | 'onChange'>

/** Títulos das colunas de barras das linhas compactas. */
export function VitalsTitulos({ labels }: { labels: string[] }) {
  return (
    <div className="vitals-titulos" aria-hidden>
      {labels.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  )
}

type VitalsRowProps = {
  avatar: Pick<Character, 'name' | 'color' | 'image_url'>
  nome: string
  /** Uma barra por coluna. Nulo = esse valor não é relevante e o lugar fica vazio. */
  itens: (Item | null)[]
  /** Clique no nome (NPC: seleciona o token). Sem isso, o nome é só texto. */
  onNome?: () => void
  selecionado?: boolean
}

/** Lado do mestre: uma linha por personagem ou NPC. Clicar numa barra abre embaixo o campo de perder ou recuperar dela. */
export function VitalsRow({ avatar, nome, itens, onNome, selecionado }: VitalsRowProps) {
  const [aberto, setAberto] = useState<Item['kind'] | null>(null)
  const item = itens.find((i) => i?.kind === aberto)
  const conteudo = (
    <>
      <Avatar character={avatar} size={22} />
      <span>{nome}</span>
    </>
  )
  return (
    <div className="vitals-row">
      <div className="vitals-linha">
        {onNome ? (
          <button className={`vitals-name ${selecionado ? 'active' : ''}`} onClick={onNome} title={`${nome}: selecionar no mapa`}>
            {conteudo}
          </button>
        ) : (
          <div className="vitals-name" title={nome}>
            {conteudo}
          </div>
        )}
        {itens.map((i, n) => {
          if (!i) return <span key={n} className="vital-mini-vazio" />
          const { value, temp } = i.pool
          const max = i.max ?? '?'
          const longo = `${value ?? '–'}${temp > 0 ? `+${temp}` : ''}/${max}`.length > 7
          return (
            <button
              key={i.kind}
              className={`vital-bar vital-mini ${i.kind} ${longo ? 'longo' : ''}`}
              aria-expanded={aberto === i.kind}
              aria-label={`${i.label} de ${nome}: ${value ?? 'não preenchido'} de ${max}${temp > 0 ? `, mais ${temp} temporário` : ''}`}
              title={`Mudar o ${i.label}`}
              onClick={() => setAberto(aberto === i.kind ? null : i.kind)}
            >
              <Fills pool={i.pool} max={i.max} />
              <span className="vital-leitura">
                <strong className={value !== null && value < 0 ? 'negativo' : ''}>{value ?? '–'}</strong>
                {temp > 0 && <span className="vital-extra">+{temp}</span>}
                <span className="vital-de">/{max}</span>
              </span>
            </button>
          )
        })}
      </div>
      {item && <Vital key={item.kind} {...item} dono={` de ${nome}`} autoFocus />}
    </div>
  )
}

type VitalProps = {
  kind: 'hp' | 'mp'
  label: string
  /** Complemento dos rótulos para leitor de tela, ex.: " de Tuk". */
  dono: string
  pool: Pool
  max: number | null
  /** Onde o máximo é preenchido, para as dicas. */
  origem?: string
  /** Põe o cursor no campo de quantidade ao aparecer. */
  autoFocus?: boolean
  onChange: (p: Pool) => void
}

/** PV ou PM de um personagem ou NPC: barra só de leitura e, embaixo, o campo com quanto perdeu ou recuperou. */
export function Vital({ kind, label, dono, pool, max, origem = 'da ficha', autoFocus, onChange }: VitalProps) {
  const [text, setText] = useState('')
  const { value, temp } = pool
  const n = Number(text)
  const valido = Number.isInteger(n) && n >= 1 && n <= 9999

  function aplicar(mudanca: (pool: Pool, n: number) => Pool) {
    if (!valido) return
    onChange(mudanca(pool, n))
    setText('')
  }

  return (
    <div className={`vital ${kind}`}>
      <span className="vital-label">{label}</span>
      <span className="vital-bar">
        <Fills pool={pool} max={max} />
        <span className="vital-leitura" title={max === null ? 'Preencha o máximo na ficha' : `${label} atual / máximo ${origem}`}>
          <strong className={value !== null && value < 0 ? 'negativo' : ''}>{value ?? '–'}</strong>
          {temp > 0 && <span className="vital-extra">+{temp}</span>}
          <span className="vital-de">/ {max ?? '?'}</span>
        </span>
      </span>
      {value === null ? (
        <button className="small vital-acoes" disabled={max === null} onClick={() => onChange({ value: max, temp })}>
          {max === null ? `Preencha o ${label} máximo na ficha` : `Começar com ${max} ${label}`}
        </button>
      ) : (
        <form
          className="vital-acoes"
          onSubmit={(e) => {
            e.preventDefault()
            aplicar(spend)
          }}
        >
          <input
            type="number"
            min={1}
            max={9999}
            step={1}
            value={text}
            placeholder="Quanto?"
            autoFocus={autoFocus}
            aria-label={`Quantidade de ${label}${dono}`}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="small perder" disabled={!valido} title={temp > 0 ? 'Sai primeiro do temporário (Enter)' : 'Enter'}>
            Perder
          </button>
          <button type="button" className="small" disabled={!valido} title="Vai até o máximo" onClick={() => aplicar((p, q) => recover(p, q, max))}>
            Recuperar
          </button>
        </form>
      )}
      <TempInput label={label} dono={dono} pool={pool} onChange={onChange} />
    </div>
  )
}

/** Preenchimento da barra. Ela vai até o máximo, ou até atual + temporário quando isso passa do máximo. */
function Fills({ pool, max }: { pool: Pool; max: number | null }) {
  const base = Math.max(0, pool.value ?? 0)
  const total = max === null ? 0 : Math.max(max, base + pool.temp)
  const pct = total > 0 ? (base / total) * 100 : 0
  const tempPct = total > 0 ? (pool.temp / total) * 100 : 0
  return (
    <>
      <span className="fill" style={{ width: `${pct}%` }} />
      {tempPct > 0 && <span className="fill temp" style={{ left: `${pct}%`, width: `${tempPct}%` }} />}
    </>
  )
}

/** Campo do temporário, à direita da barra. */
function TempInput({ label, dono, pool, onChange }: { label: string; dono: string; pool: Pool; onChange: (p: Pool) => void }) {
  return (
    <span className="vital-temp" title={`${label} temporário: não conta para o máximo e é gasto primeiro`}>
      <span aria-hidden>+</span>
      <NumberInput
        value={pool.temp}
        min={0}
        emptyAs={0}
        ariaLabel={`${label} temporário${dono}`}
        onCommit={(t) => onChange({ value: pool.value, temp: t ?? 0 })}
      />
    </span>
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
