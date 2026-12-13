import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Character, Me, Npc, Roll, Scene, Session, Token } from '../lib/types'
import { useTable } from '../hooks/useTable'
import { MapView } from './MapView'
import { DicePanel } from './DicePanel'
import { CharactersTab, NpcsTab, SceneTab, SessionsTab } from './GmPanel'
import { DiceOverlay } from './DiceOverlay'

type Props = { me: Me; onLeave: () => void }
type Tab = 'mesa' | 'sessoes' | 'cena' | 'npcs' | 'personagens'

const TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'sessoes', label: 'Sessões' },
  { id: 'cena', label: 'Cena' },
  { id: 'npcs', label: 'NPCs' },
  { id: 'personagens', label: 'Personagens' },
]

const GM_SCENE_KEY = 'rpg.gmScene'

export function Table({ me, onLeave }: Props) {
  const isGm = me.role === 'gm'
  const myCharacterId = me.role === 'player' ? me.characterId : null

  const characters = useTable<Character>('characters', { order: ['sort', true] })
  const scenes = useTable<Scene>('scenes', { order: ['created_at', true] })
  const sessions = useTable<Session>('sessions', { order: ['sort', true], enabled: isGm })
  const npcs = useTable<Npc>('npcs', { order: ['name', true], enabled: isGm })
  const rolls = useTable<Roll>('rolls', { order: ['created_at', false], limit: 150 })

  const activeScene = scenes.rows.find((s) => s.is_active) ?? null

  // O mestre pode abrir uma cena para preparar sem mostrá-la aos jogadores.
  const [gmSceneId, setGmSceneId] = useState<string | null>(() => (isGm ? localStorage.getItem(GM_SCENE_KEY) : null))
  function editScene(id: string) {
    setGmSceneId(id)
    localStorage.setItem(GM_SCENE_KEY, id)
    setSelectedTokenId(null)
  }
  const baseScene = (isGm && scenes.rows.find((s) => s.id === gmSceneId)) || activeScene

  const tokens = useTable<Token>('tokens', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })

  const [tab, setTab] = useState<Tab>('mesa')
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null)

  // Ajustes de grid aparecem na hora para o mestre e são gravados com um pequeno atraso.
  const [gridDraft, setGridDraft] = useState<{ sceneId: string; patch: Partial<Scene> } | null>(null)
  const pending = useRef<{ sceneId: string; patch: Partial<Scene>; timer?: number } | null>(null)
  const scene: Scene | null =
    baseScene && gridDraft?.sceneId === baseScene.id ? { ...baseScene, ...gridDraft.patch } : baseScene

  function updateGrid(patch: Partial<Scene>) {
    if (!baseScene) return
    const sceneId = baseScene.id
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

  const previewing = isGm && scene && !scene.is_active

  return (
    <div className="table">
      <main className="map-area">
        <DiceOverlay rolls={rolls.rows} characters={characters.rows} loaded={!rolls.loading} />
        {previewing && (
          <div className="preview-banner">
            Preparando <strong>{scene.name}</strong> · os jogadores veem {activeScene ? <strong>{activeScene.name}</strong> : 'nenhuma cena'}
            <button className="small primary" onClick={() => supabase.rpc('set_active_scene', { scene: scene.id })}>
              Mostrar aos jogadores
            </button>
            {activeScene && (
              <button className="small" onClick={() => editScene(activeScene.id)}>
                Voltar à cena da mesa
              </button>
            )}
          </div>
        )}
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
            {isGm ? 'Crie uma sessão e uma cena na aba Sessões.' : 'Aguardando o mestre abrir uma cena…'}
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
            {TABS.map((t) => (
              <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>
        )}

        {(!isGm || tab === 'mesa') && (
          <DicePanel
            rolls={rolls.rows}
            characters={characters.rows}
            isGm={isGm}
            author={isGm ? 'Mestre' : (myCharacter?.name ?? 'Jogador')}
            characterId={myCharacterId}
          />
        )}
        {isGm && tab === 'sessoes' && (
          <SessionsTab
            sessions={sessions.rows}
            scenes={scenes.rows}
            editingId={scene?.id ?? null}
            onEdit={(id) => {
              editScene(id)
              setTab('cena')
            }}
          />
        )}
        {isGm && tab === 'cena' && (
          <SceneTab
            scene={scene}
            tokens={tokens.rows}
            characters={characters.rows}
            npcs={npcs.rows}
            selectedId={selectedTokenId}
            onSelect={setSelectedTokenId}
            onGridChange={updateGrid}
          />
        )}
        {isGm && tab === 'npcs' && <NpcsTab npcs={npcs.rows} />}
        {isGm && tab === 'personagens' && <CharactersTab characters={characters.rows} onUpdate={updateCharacter} />}
      </aside>
    </div>
  )
}
