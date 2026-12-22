import { useState, type ReactNode } from 'react'
import { KIND_LABEL, MAX_SQUARES, SQUARE_M, formatMeters, metersToSquares } from '../lib/areas'
import type { AreaKind } from '../lib/types'

export type AreaUnit = 'm' | 'q'

/** Sem área: a mãozinha move o mapa, o ponteiro seleciona vários tokens; os dois arrastam tokens. */
export type NavMode = 'mao' | 'ponteiro'

type Props = {
  tool: AreaKind | null
  onTool: (tool: AreaKind | null) => void
  /** O que vale agora, contando a tecla segurada (espaço ou shift). */
  mode: NavMode | 'area'
  onNav: (nav: NavMode) => void
  size: number // em quadrados
  onSize: (squares: number) => void
  unit: AreaUnit
  onUnit: (unit: AreaUnit) => void
  hasMine: boolean
  hasAny: boolean
  isGm: boolean
  onClearMine: () => void
  onClearAll: () => void
  color: string
  myColor: string
  onColor: (color: string | null) => void
  /** Conteúdo extra no fim da barra (ex.: imagens livres do mestre). */
  extra?: ReactNode
}

// Cores rápidas para as áreas (fogo, ácido, gelo, trevas, luz…).
const SWATCHES = ['#c8102e', '#f07c1a', '#f2c230', '#3fae49', '#2f9fde', '#2f4fde', '#8e44ad', '#e8e6e3', '#222222']

const TOOLS: AreaKind[] = ['esfera', 'cone', 'linha', 'quadrado']

const HELP: Record<AreaKind, string> = {
  esfera: 'Centro na interseção de 4 quadrados. Clique para colocar.',
  cone: '1º clique: sua casa. 2º clique: a direção (8 direções).',
  linha: '1º clique: sua casa. 2º clique: a direção (reta ou 45°).',
  quadrado: 'Clique para colocar.',
}

function Icon({ kind }: { kind: AreaKind | NavMode }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 }
  switch (kind) {
    case 'mao':
      return (
        <svg {...common} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </svg>
      )
    case 'ponteiro':
      return (
        <svg {...common}>
          <path d="M5 3l6 16 2.2-6.8L20 10z" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'esfera':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      )
    case 'cone':
      return (
        <svg {...common}>
          <path d="M3 12L21 4v16z" strokeLinejoin="round" />
        </svg>
      )
    case 'linha':
      return (
        <svg {...common}>
          <path d="M4 20L20 4" strokeLinecap="round" strokeWidth={3} />
        </svg>
      )
    case 'quadrado':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" />
        </svg>
      )
  }
}

/** Barra de ferramentas de áreas de efeito, no estilo da caixa de ferramentas do Paint. */
export function AreaToolbar({
  tool,
  onTool,
  mode,
  onNav,
  size,
  onSize,
  unit,
  onUnit,
  hasMine,
  hasAny,
  isGm,
  onClearMine,
  onClearAll,
  color,
  myColor,
  onColor,
  extra,
}: Props) {
  const shown = unit === 'm' ? size * SQUARE_M : size
  const shownText = String(shown).replace('.', ',')
  // Enquanto a pessoa digita, o campo mostra o texto dela; fora disso, o tamanho atual.
  const [text, setText] = useState(shownText)
  const [editing, setEditing] = useState(false)

  function commit(raw: string) {
    setText(raw)
    const v = Number(raw.replace(',', '.'))
    if (!Number.isFinite(v) || v <= 0) return
    onSize(unit === 'm' ? metersToSquares(v) : Math.min(MAX_SQUARES, Math.max(1, Math.round(v))))
  }

  const typed = Number((editing ? text : shownText).replace(',', '.'))
  const inexact = unit === 'm' && Number.isFinite(typed) && typed > 0 && Math.abs(typed - size * SQUARE_M) > 0.01

  return (
    <div className="area-toolbar" onMouseDown={(e) => e.stopPropagation()}>
      <div className="area-tools nav">
        <button className={mode === 'mao' ? 'active' : ''} title="Mãozinha: mover o mapa (segure Espaço)" onClick={() => onNav('mao')}>
          <Icon kind="mao" />
        </button>
        <button className={mode === 'ponteiro' ? 'active' : ''} title="Ponteiro: selecionar e mover tokens (segure Shift)" onClick={() => onNav('ponteiro')}>
          <Icon kind="ponteiro" />
        </button>
      </div>
      <div className="area-tools">
        {TOOLS.map((k) => (
          <button key={k} className={mode === 'area' && tool === k ? 'active' : ''} title={KIND_LABEL[k]} onClick={() => onTool(tool === k ? null : k)}>
            <Icon kind={k} />
          </button>
        ))}
      </div>
      {tool && (
        <div className="area-size">
          <div className="area-kind">{KIND_LABEL[tool]}</div>
          <label className="muted">{tool === 'esfera' ? 'Raio' : tool === 'quadrado' ? 'Lado' : 'Comprimento'}</label>
          <div className="area-size-row">
            <button className="small" title="Diminuir 1 quadrado" onClick={() => onSize(Math.max(1, size - 1))}>
              −
            </button>
            <input
              value={editing ? text : shownText}
              inputMode="decimal"
              onChange={(e) => commit(e.target.value)}
              onFocus={() => {
                setText(shownText)
                setEditing(true)
              }}
              onBlur={() => setEditing(false)}
              onKeyDown={(e) => e.stopPropagation()}
            />
            <button className="small" title="Aumentar 1 quadrado" onClick={() => onSize(Math.min(MAX_SQUARES, size + 1))}>
              +
            </button>
          </div>
          <div className="area-unit">
            <button className={unit === 'm' ? 'active' : ''} onClick={() => onUnit('m')}>
              metros
            </button>
            <button className={unit === 'q' ? 'active' : ''} onClick={() => onUnit('q')}>
              quadrados
            </button>
          </div>
          <div className="muted area-eq">
            {unit === 'm'
              ? `${inexact ? '≈ ' : '= '}${size} ${size === 1 ? 'quadrado' : 'quadrados'}`
              : `= ${formatMeters(size * SQUARE_M)}`}
          </div>
          <label className="muted">Cor</label>
          <div className="area-colors">
            <button
              className={`swatch mine ${color === myColor ? 'active' : ''}`}
              style={{ background: myColor }}
              title="Minha cor"
              onClick={() => onColor(null)}
            />
            {SWATCHES.filter((c) => c.toLowerCase() !== myColor.toLowerCase()).map((c) => (
              <button
                key={c}
                className={`swatch ${color.toLowerCase() === c ? 'active' : ''}`}
                style={{ background: c }}
                title={c}
                onClick={() => onColor(c)}
              />
            ))}
            <label className="swatch custom" title="Outra cor">
              <input type="color" value={color} onChange={(e) => onColor(e.target.value)} />
            </label>
          </div>
          <div className="muted area-help">{HELP[tool]} Esc cancela.</div>
        </div>
      )}
      {(hasMine || (isGm && hasAny)) && (
        <div className="area-clear">
          {hasMine && (
            <button className="small" onClick={onClearMine}>
              Apagar minhas
            </button>
          )}
          {isGm && hasAny && (
            <button className="small danger" onClick={onClearAll}>
              Apagar todas
            </button>
          )}
          <div className="muted area-help">Botão direito numa área apaga ela.</div>
        </div>
      )}
      {extra}
    </div>
  )
}
