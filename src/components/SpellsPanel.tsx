import { SPELLS, type Spell } from '../lib/spells'
import { sizeLabel, metersToSquares } from '../lib/areas'
import { Section } from './Section'

type Props = {
  isGm: boolean
  /** Nome de quem lança (token do personagem do jogador ou token selecionado pelo mestre). */
  casterName: string | null
  activeId: string | null
  onChoose: (spell: Spell | null) => void
}

/** Aba de magias: lista fixa; escolher uma ativa a mira no mapa. */
export function SpellsPanel({ isGm, casterName, activeId, onChoose }: Props) {
  return (
    <Section id="magias" title="Magias" className="spells">
      {casterName ? (
        <p className="muted spells-caster">
          Lançando como <strong>{casterName}</strong>
        </p>
      ) : (
        <p className="muted spells-caster">
          {isGm
            ? 'Escolha a magia, clique no token de quem lança e depois no ponto do mapa.'
            : 'Seu personagem precisa ter um token na cena para lançar magias.'}
        </p>
      )}
      <ul className="spell-list">
        {SPELLS.map((s) => {
          const active = s.id === activeId
          return (
            <li key={s.id} className={active ? 'active' : ''} style={{ borderLeftColor: s.color }}>
              <div className="spell-info">
                <strong>{s.name}</strong>
                <span className="muted">Esfera, {sizeLabel(s.area.kind, metersToSquares(s.area.meters))}</span>
                <span className="muted">{s.description}</span>
              </div>
              <button
                className={active ? 'small' : 'small primary'}
                disabled={!isGm && !casterName && !active}
                onClick={() => onChoose(active ? null : s)}
              >
                {active ? 'Cancelar' : 'Lançar'}
              </button>
            </li>
          )
        })}
      </ul>
      {activeId && <p className="muted spells-help">{isGm ? 'Clique no token de quem lança e depois no ponto do mapa.' : 'Clique no ponto do mapa para lançar.'} Esc cancela.</p>}
    </Section>
  )
}
