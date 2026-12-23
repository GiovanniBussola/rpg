import { useState } from 'react'
import type { NpcVitals, Token } from '../lib/types'
import type { Pool } from '../lib/vitals'
import { VitalsRow, VitalsTitulos } from './VitalsPanel'

const KEY = 'rpg.npcBox'

type Props = {
  tokens: Token[]
  vitals: NpcVitals[]
  selectedIds: string[]
  onSelect: (tokenId: string) => void
  onUpdate: (tokenId: string, patch: Partial<NpcVitals>) => void
}

/**
 * Box à esquerda do mapa, só do mestre: PV e PM de cada NPC da cena. Sem máximo no cadastro do NPC, o valor não é
 * relevante e não aparece; sem nenhum NPC com PV ou PM na cena, a box some.
 */
export function NpcVitalsPanel({ tokens, vitals, selectedIds, onSelect, onUpdate }: Props) {
  const [open, setOpen] = useState(() => localStorage.getItem(KEY) !== 'fechada')
  const byToken = new Map(vitals.map((v) => [v.token_id, v]))
  const npcs = tokens.flatMap((t) => {
    const v = byToken.get(t.id)
    return v && (v.hp_max !== null || v.mp_max !== null) ? [{ t, v }] : []
  })
  if (npcs.length === 0) return null
  // Coluna que nenhum NPC da cena usa não aparece.
  const temPv = npcs.some(({ v }) => v.hp_max !== null)
  const temPm = npcs.some(({ v }) => v.mp_max !== null)

  function toggle() {
    localStorage.setItem(KEY, open ? 'fechada' : 'aberta')
    setOpen(!open)
  }

  return (
    <section className={`npc-box ${open ? '' : 'fechada'}`} aria-label="PV e PM dos NPCs">
      <button className="section-head" onClick={toggle} aria-expanded={open} title={open ? 'Recolher' : 'Mostrar PV e PM dos NPCs'}>
        <span className="chevron">{open ? '◂' : '▸'}</span>
        <h3>NPCs ({npcs.length})</h3>
      </button>
      {open && (
        <div className="vitals-list">
          <VitalsTitulos labels={[...(temPv ? ['PV'] : []), ...(temPm ? ['PM'] : [])]} />
          {npcs.map(({ t, v }) => {
            const pv = v.hp_max !== null && {
              kind: 'hp' as const,
              label: 'PV',
              pool: { value: v.hp, temp: v.hp_temp },
              max: v.hp_max,
              origem: 'do NPC',
              onChange: (p: Pool) => onUpdate(t.id, { hp: p.value, hp_temp: p.temp }),
            }
            const pm = v.mp_max !== null && {
              kind: 'mp' as const,
              label: 'PM',
              pool: { value: v.mp, temp: v.mp_temp },
              max: v.mp_max,
              origem: 'do NPC',
              onChange: (p: Pool) => onUpdate(t.id, { mp: p.value, mp_temp: p.temp }),
            }
            return (
              <VitalsRow
                key={t.id}
                avatar={{ name: t.label ?? 'NPC', color: t.color, image_url: t.image_url }}
                nome={t.label ?? 'NPC'}
                selecionado={selectedIds.includes(t.id)}
                onNome={() => onSelect(t.id)}
                itens={[...(temPv ? [pv || null] : []), ...(temPm ? [pm || null] : [])]}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
