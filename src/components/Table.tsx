import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Area, Character, Me, Npc, Roll, Scene, Session, Token } from '../lib/types'
import type { AreaShape } from '../lib/areas'
import { useTable } from '../hooks/useTable'
import { MapView } from './MapView'
import { DicePanel } from './DicePanel'
import { CharactersTab, NpcsTab, SceneTab, SessionsTab } from './GmPanel'
import { DiceOverlay } from './DiceOverlay'
import { SpellsPanel } from './SpellsPanel'
import { PlayerPanel } from './PlayerPanel'
import { VitalsPanel } from './VitalsPanel'
import { useSpellEffects } from '../hooks/useSpellEffects'
import type { Spell } from '../lib/spells'

type Props = { me: Me; onLeave: () => void }
type Tab = 'mesa' | 'magias' | 'personagem' | 'sessoes' | 'cena' | 'npcs' | 'personagens'

const TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'magias', label: 'Magias' },
  { id: 'sessoes', label: 'Sessões' },
  { id: 'cena', label: 'Cena' },
  { id: 'npcs', label: 'NPCs' },
  { id: 'personagens', label: 'Personagens' },
]

const PLAYER_TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'magias', label: 'Magias' },
  { id: 'personagem', label: 'Personagem' },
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
  const areas = useTable<Area>('areas', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })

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
  const myToken = myCharacterId ? (tokens.rows.find((t) => t.character_id === myCharacterId) ?? null) : null

  // O jogador muda o tamanho do próprio token em todas as cenas (a interface só mostra a dele).
  async function setMyTokenSize(size: number) {
    if (!myCharacterId) return
    tokens.setRows((rs) => rs.map((t) => (t.character_id === myCharacterId ? { ...t, size } : t)))
    const { error } = await supabase.from('tokens').update({ size }).eq('character_id', myCharacterId)
    if (error) {
      alert(`Não foi possível mudar o tamanho: ${error.message}`)
      tokens.reload()
    }
  }

  // Magias: quem lança é o token do personagem do jogador, ou o token selecionado pelo mestre.
  const [spell, setSpell] = useState<Spell | null>(null)
  const cancelSpell = useCallback(() => setSpell(null), [])
  const spellEffects = useSpellEffects(baseScene?.id ?? null)
  const casterToken = isGm
    ? (tokens.rows.find((t) => t.id === selectedTokenId) ?? null)
    : (tokens.rows.find((t) => t.character_id === myCharacterId) ?? null)
  const casterCharacter = casterToken?.character_id ? characters.rows.find((c) => c.id === casterToken.character_id) : null
  const casterName = casterToken ? (casterCharacter?.name ?? casterToken.label ?? 'Token') : null

  function castSpell(shape: AreaShape) {
    if (!spell || !casterToken || !scene) return
    const cell = Math.max(4, scene.grid_size)
    const half = (cell * casterToken.size) / 2
    const from = { x: casterToken.x + half, y: casterToken.y + half }
    // A área vai ao banco já no lançamento, com id próprio; todas as telas a escondem até o projétil chegar.
    const areaId = spell.areaSprite ? crypto.randomUUID() : null
    spellEffects.cast({ spellId: spell.id, from, shape, color: spell.color, areaId })
    if (areaId) placeArea(shape, spell.color, spell.areaSprite, areaId)
    setSpell(null)
  }
  const myColor = isGm ? '#c8102e' : (myCharacter?.color ?? '#e8b04a')

  // A área só vai para o banco no clique que a coloca; antes disso existe apenas na tela de quem posiciona.
  async function placeArea(shape: AreaShape, color: string, sprite: string | null = null, id?: string) {
    if (!baseScene) return
    const row = {
      ...(id ? { id } : {}),
      ...shape,
      scene_id: baseScene.id,
      color,
      sprite,
      author: isGm ? 'Mestre' : (myCharacter?.name ?? 'Jogador'),
      character_id: myCharacterId,
    }
    const { data, error } = await supabase.from('areas').insert(row).select().single()
    if (error) {
      alert(`Não foi possível colocar a área: ${error.message}`)
      return
    }
    areas.setRows((rs) => (rs.some((a) => a.id === data.id) ? rs : [...rs, data as Area]))
  }

  async function deleteAreas(ids: string[]) {
    if (!ids.length) return
    areas.setRows((rs) => rs.filter((a) => !ids.includes(a.id)))
    const { error } = await supabase.from('areas').delete().in('id', ids)
    if (error) {
      alert(`Não foi possível apagar: ${error.message}`)
      areas.reload()
    }
  }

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
            areas={areas.rows}
            myColor={myColor}
            onPlaceArea={placeArea}
            onDeleteAreas={deleteAreas}
            spell={spell}
            hasCaster={casterToken !== null}
            onCastSpell={castSpell}
            onCancelSpell={cancelSpell}
            effects={spellEffects.effects}
            onEffectDone={spellEffects.done}
            onEffectLand={spellEffects.land}
            hiddenAreaIds={spellEffects.pendingAreaIds}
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

        {
          <nav className="tabs">
            {(isGm ? TABS : PLAYER_TABS).map((t) => (
              <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>
        }

        {tab === 'magias' && (
          <SpellsPanel isGm={isGm} casterName={casterName} activeId={spell?.id ?? null} onChoose={setSpell} />
        )}
        {!isGm && tab === 'personagem' && myCharacter && (
          <PlayerPanel
            character={myCharacter}
            token={myToken}
            onUpdate={(patch) => updateCharacter(myCharacter.id, patch)}
            onTokenSize={setMyTokenSize}
          />
        )}
        {(tab === 'mesa' || (!isGm && tab !== 'magias' && tab !== 'personagem')) && (
          <VitalsPanel
            characters={isGm ? characters.rows : myCharacter ? [myCharacter] : []}
            showNames={isGm}
            onUpdate={updateCharacter}
          />
        )}
        {(tab === 'mesa' || (!isGm && tab !== 'magias' && tab !== 'personagem')) && (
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
