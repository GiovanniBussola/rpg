import { useState } from 'react'
import type { Npc, NpcVitals, Token } from '../lib/types'
import type { Pool } from '../lib/vitals'
import { NpcLibrary, NpcModal } from './NpcLibrary'
import { VitalsRow, VitalsTitulos } from './VitalsPanel'

const KEY = 'rpg.npcBox'

type Props = {
  /** Biblioteca de NPCs salvos. */
  npcs: Npc[]
  tokens: Token[]
  vitals: NpcVitals[]
  selectedIds: string[]
  onSelect: (tokenId: string) => void
  onUpdate: (tokenId: string, patch: Partial<NpcVitals>) => void
}

/**
 * Box à esquerda do mapa, só do mestre: PV e PM de cada NPC da cena e, embaixo, a biblioteca de NPCs salvos.
 * Sem máximo no cadastro do NPC, o valor não é relevante e não aparece.
 */
export function NpcVitalsPanel({ npcs, tokens, vitals, selectedIds, onSelect, onUpdate }: Props) {
  const [open, setOpen] = useState(() => localStorage.getItem(KEY) !== 'fechada')
  // Janela de NPC aberta: 'novo' cria, um NPC edita.
  const [modal, setModal] = useState<Npc | 'novo' | null>(null)
  const byToken = new Map(vitals.map((v) => [v.token_id, v]))
  const naCena = tokens.flatMap((t) => {
    const v = byToken.get(t.id)
    return v && (v.hp_max !== null || v.mp_max !== null) ? [{ t, v }] : []
  })
  // Coluna que nenhum NPC da cena usa não aparece.
  const temPv = naCena.some(({ v }) => v.hp_max !== null)
  const temPm = naCena.some(({ v }) => v.mp_max !== null)

  function toggle() {
    localStorage.setItem(KEY, open ? 'fechada' : 'aberta')
    setOpen(!open)
  }

  return (
    <section className={`npc-box ${open ? '' : 'fechada'}`} aria-label="NPCs">
      <div className="npc-topo">
        <button className="section-head" onClick={toggle} aria-expanded={open} title={open ? 'Recolher' : 'Mostrar os NPCs'}>
          <span className="chevron">{open ? '◂' : '▸'}</span>
          <h3>NPCs</h3>
        </button>
        {open && (
          <button className="small" onClick={() => setModal('novo')} title="Criar um NPC na biblioteca">
            Criar
          </button>
        )}
      </div>
      {open && naCena.length > 0 && (
        <div className="vitals-list">
          <VitalsTitulos labels={[...(temPv ? ['PV'] : []), ...(temPm ? ['PM'] : [])]} />
          {naCena.map(({ t, v }) => {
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
      {open && <NpcLibrary npcs={npcs} onEdit={setModal} />}
      {modal && <NpcModal npc={modal === 'novo' ? null : modal} onClose={() => setModal(null)} />}
    </section>
  )
}
