import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Character, Me, Roll, Scene, Token } from '../lib/types'
import { useTable } from '../hooks/useTable'
import { MapView } from './MapView'
import { DicePanel } from './DicePanel'
import { CharactersPanel } from './CharactersPanel'
import { GmPanel } from './GmPanel'

type Props = { me: Me; onLeave: () => void }

export function Table({ me, onLeave }: Props) {
  const isGm = me.role === 'gm'
  const myCharacterId = me.role === 'player' ? me.characterId : null

  const characters = useTable<Character>('characters', { order: ['sort', true] })
  const scenes = useTable<Scene>('scenes', { order: ['created_at', true] })
  const activeScene = scenes.rows.find((s) => s.is_active) ?? null
  const tokens = useTable<Token>('tokens', { eq: ['scene_id', activeScene?.id ?? ''], enabled: Boolean(activeScene) })
  const rolls = useTable<Roll>('rolls', { order: ['created_at', false], limit: 150 })

  const [tab, setTab] = useState<'mesa' | 'mestre'>('mesa')
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null)

  // Ajustes de grid aparecem na hora para o mestre e são gravados com um pequeno atraso.
  const [gridDraft, setGridDraft] = useState<{ sceneId: string; patch: Partial<Scene> } | null>(null)
  const pending = useRef<{ sceneId: string; patch: Partial<Scene>; timer?: number } | null>(null)
  const scene: Scene | null =
    activeScene && gridDraft?.sceneId === activeScene.id ? { ...activeScene, ...gridDraft.patch } : activeScene

  function updateGrid(patch: Partial<Scene>) {
    if (!activeScene) return
    const sceneId = activeScene.id
    setGridDraft((d) => ({ sceneId, patch: { ...(d?.sceneId === sceneId ? d.patch : {}), ...patch } }))
    const p = pending.current?.sceneId === sceneId ? pending.current : { sceneId, patch: {} }
    window.clearTimeout(p.timer)
    p.patch = { ...p.patch, ...patch }
    p.timer = window.setTimeout(async () => {
      const { error } = await supabase.from('scenes').update(p.patch).eq('id', sceneId)
      if (error) alert(`Erro ao salvar o grid: ${error.message}`)
      pending.current = null
    }, 300)
    pending.current = p
  }

  async function moveToken(id: string, x: number, y: number) {
    tokens.setRows((rs) => rs.map((t) => (t.id === id ? { ...t, x, y } : t)))
    const { error } = await supabase.from('tokens').update({ x, y }).eq('id', id)
    if (error) {
      alert(`Não foi possível mover o token: ${error.message}`)
      tokens.reload()
    }
  }

  async function updateCharacter(id: string, patch: Partial<Character>) {
    characters.setRows((rs) => rs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
    const { error } = await supabase.from('characters').update(patch).eq('id', id)
    if (error) {
      alert(`Não foi possível salvar: ${error.message}`)
      characters.reload()
    }
  }

  const myCharacter = characters.rows.find((c) => c.id === myCharacterId) ?? null

  // Se o personagem do jogador foi apagado, volta para a escolha.
  useEffect(() => {
    if (myCharacterId && !characters.loading && !myCharacter) onLeave()
  }, [myCharacterId, characters.loading, myCharacter, onLeave])

  async function leave() {
    if (isGm) await supabase.auth.signOut()
    onLeave()
  }

  return (
    <div className="table">
      <main className="map-area">
        {scene ? (
          <MapView
            scene={scene}
            tokens={tokens.rows}
            characters={characters.rows}
            isGm={isGm}
            myCharacterId={myCharacterId}
            selectedId={selectedTokenId}
            onSelect={setSelectedTokenId}
            onMove={moveToken}
          />
        ) : (
          <div className="center muted">
            {isGm ? 'Crie uma cena na aba Mestre para mostrar um mapa.' : 'Aguardando o mestre abrir uma cena…'}
          </div>
        )}
      </main>

      <aside className="sidebar">
        <header className="sidebar-head">
          <div>
            <strong>{isGm ? 'Mestre' : (myCharacter?.name ?? '…')}</strong>
            {scene && <span className="muted"> · {scene.name}</span>}
          </div>
          <button className="ghost" onClick={leave}>
            Sair
          </button>
        </header>

        {isGm && (
          <nav className="tabs">
            <button className={tab === 'mesa' ? 'active' : ''} onClick={() => setTab('mesa')}>
              Mesa
            </button>
            <button className={tab === 'mestre' ? 'active' : ''} onClick={() => setTab('mestre')}>
              Mestre
            </button>
          </nav>
        )}

        {tab === 'mesa' || !isGm ? (
          <>
            <CharactersPanel characters={characters.rows} myCharacterId={myCharacterId} onUpdate={updateCharacter} />
            <DicePanel
              rolls={rolls.rows}
              characters={characters.rows}
              isGm={isGm}
              author={isGm ? 'Mestre' : (myCharacter?.name ?? 'Jogador')}
              characterId={myCharacterId}
            />
          </>
        ) : (
          <GmPanel
            scenes={scenes.rows}
            scene={scene}
            tokens={tokens.rows}
            characters={characters.rows}
            selectedTokenId={selectedTokenId}
            onSelectToken={setSelectedTokenId}
            onGridChange={updateGrid}
            onUpdateCharacter={updateCharacter}
          />
        )}
      </aside>
    </div>
  )
}
