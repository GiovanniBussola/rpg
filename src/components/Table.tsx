import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Area, AreaKind, Character, Me, Npc, Roll, Scene, SceneImage, Session, Token } from '../lib/types'
import type { AreaShape } from '../lib/areas'
import { useTable } from '../hooks/useTable'
import { MapView, type AreaRequest, type NewImage, type TokenMove } from './MapView'
import { DicePanel } from './DicePanel'
import { CharactersTab, NpcsTab, SceneTab, SessionsTab } from './GmPanel'
import { DiceOverlay } from './DiceOverlay'
import { HabilidadesPanel } from './HabilidadesPanel'
import { PlayerPanel } from './PlayerPanel'
import { VitalsPanel } from './VitalsPanel'
import { MusicLoader } from './MusicLoader'
import { MusicPlayer } from './MusicPlayer'
import { MusicTab } from './MusicTab'
import { useMusic } from '../hooks/useMusic'
import { useSpellEffects } from '../hooks/useSpellEffects'
import type { HabilidadeUse } from '../lib/habilidades'

type Props = { me: Me; onLeave: () => void }
type Tab = 'mesa' | 'habilidades' | 'personagem' | 'sessoes' | 'cena' | 'npcs' | 'personagens' | 'musica'

const TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'sessoes', label: 'Sessões' },
  { id: 'cena', label: 'Cena' },
  { id: 'npcs', label: 'NPCs' },
  { id: 'personagens', label: 'Personagens' },
  { id: 'musica', label: 'Música' },
]

const PLAYER_TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'habilidades', label: 'Habilidades' },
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

  // Música geral da mesa (não depende da cena)
  const music = useMusic(isGm)

  const activeScene = scenes.rows.find((s) => s.is_active) ?? null

  // O mestre pode abrir uma cena para preparar sem mostrá-la aos jogadores.
  const [gmSceneId, setGmSceneId] = useState<string | null>(() => (isGm ? localStorage.getItem(GM_SCENE_KEY) : null))
  function editScene(id: string) {
    setGmSceneId(id)
    localStorage.setItem(GM_SCENE_KEY, id)
    setSelectedTokenIds([])
  }
  const baseScene = (isGm && scenes.rows.find((s) => s.id === gmSceneId)) || activeScene

  const tokens = useTable<Token>('tokens', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })
  const areas = useTable<Area>('areas', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })
  const images = useTable<SceneImage>('scene_images', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })

  const [tab, setTab] = useState<Tab>('mesa')
  const [selectedTokenIds, setSelectedTokenIds] = useState<string[]>([])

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

  async function moveTokens(moves: TokenMove[]) {
    const to = new Map(moves.map(({ id, x, y }) => [id, { x, y }]))
    tokens.setRows((rs) => rs.map((t) => ({ ...t, ...to.get(t.id) })))
    let error: { message: string } | null | undefined
    if (isGm && baseScene && moves.length > 1) {
      // Num comando só: todos mudam juntos, e nenhuma tela relê a mesa com o grupo pela metade.
      const rows = moves.map((m) => ({ ...m, scene_id: baseScene.id }))
      error = (await supabase.from('tokens').upsert(rows)).error
    } else {
      // O jogador só pode alterar (não inserir), então o upsert não serve para ele.
      const results = await Promise.all(moves.map(({ id, x, y }) => supabase.from('tokens').update({ x, y }).eq('id', id)))
      error = results.find((r) => r.error)?.error
    }
    if (error) {
      alert(`Não foi possível mover: ${error.message}`)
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

  // Habilidades: a que tem área abre a ferramenta de área já com forma e tamanho (n muda a cada pedido).
  // Com projétil, ele sai do token do personagem dono da habilidade na cena.
  const spellEffects = useSpellEffects(baseScene?.id ?? null)
  const [areaRequest, setAreaRequest] = useState<AreaRequest | null>(null)
  const requestArea = useCallback((kind: AreaKind, size: number, hab: HabilidadeUse | null) => {
    setAreaRequest((r) => ({ kind, size, hab, n: (r?.n ?? 0) + 1 }))
  }, [])

  const myColor = isGm ? '#c8102e' : (myCharacter?.color ?? '#e8b04a')

  // A área só vai para o banco no clique que a coloca; antes disso existe apenas na tela de quem posiciona.
  async function placeArea(shape: AreaShape, color: string, hab: HabilidadeUse | null) {
    if (!baseScene || !scene) return
    let id: string | undefined
    const caster = hab?.projectileUrl ? tokens.rows.find((t) => t.character_id === hab.characterId) : undefined
    if (hab?.projectileUrl && caster) {
      // A área vai ao banco já no lançamento, com id próprio; todas as telas a escondem até o projétil chegar.
      id = crypto.randomUUID()
      const cell = Math.max(4, scene.grid_size)
      const half = (cell * caster.size) / 2
      const from = { x: caster.x + half, y: caster.y + half }
      spellEffects.cast({ projectileUrl: hab.projectileUrl, from, shape, color, areaId: id })
    }
    const row = {
      ...(id ? { id } : {}),
      ...shape,
      scene_id: baseScene.id,
      color,
      sprite: hab?.sprite?.url ?? null,
      sprite_mode: hab?.sprite?.mode ?? 'quadrado',
      sprite_frames: hab?.sprite?.frames ?? 1,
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

  // Imagens livres (só o mestre): o arquivo vai para o Storage e a imagem aparece para todos pelo Realtime.
  async function addImages(items: NewImage[]) {
    if (!baseScene) return
    const sceneId = baseScene.id
    for (const { file, ...place } of items) {
      try {
        const url = await uploadImage(file, 'imagens')
        const { data, error } = await supabase.from('scene_images').insert({ scene_id: sceneId, url, ...place }).select().single()
        if (error) throw error
        images.setRows((rs) => (rs.some((i) => i.id === data.id) ? rs : [...rs, data as SceneImage]))
      } catch (e) {
        alert(`Não foi possível pôr a imagem ${file.name}: ${(e as Error).message}`)
      }
    }
  }

  async function updateImage(id: string, patch: Partial<SceneImage>) {
    images.setRows((rs) => rs.map((i) => (i.id === id ? { ...i, ...patch } : i)))
    const { error } = await supabase.from('scene_images').update(patch).eq('id', id)
    if (error) {
      alert(`Não foi possível mexer na imagem: ${error.message}`)
      images.reload()
    }
  }

  async function deleteImage(id: string) {
    images.setRows((rs) => rs.filter((i) => i.id !== id))
    const { error } = await supabase.from('scene_images').delete().eq('id', id)
    if (error) {
      alert(`Não foi possível tirar a imagem: ${error.message}`)
      images.reload()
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
      <MusicLoader music={music} />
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
            selectedIds={selectedTokenIds}
            onSelect={setSelectedTokenIds}
            onMove={moveTokens}
            areas={areas.rows}
            myColor={myColor}
            onPlaceArea={placeArea}
            onDeleteAreas={deleteAreas}
            effects={spellEffects.effects}
            onEffectDone={spellEffects.done}
            onEffectLand={spellEffects.land}
            hiddenAreaIds={spellEffects.pendingAreaIds}
            images={images.rows}
            onAddImages={addImages}
            onUpdateImage={updateImage}
            onDeleteImage={deleteImage}
            areaRequest={areaRequest}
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

        <MusicPlayer music={music} />

        {
          <nav className="tabs">
            {(isGm ? TABS : PLAYER_TABS).map((t) => (
              <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>
        }

        {tab === 'habilidades' && (
          <HabilidadesPanel
            isGm={isGm}
            characters={isGm ? characters.rows : myCharacter ? [myCharacter] : []}
            onUpdateCharacter={updateCharacter}
            onArea={requestArea}
            hasMap={Boolean(scene)}
            onSceneIds={tokens.rows.flatMap((t) => (t.character_id ? [t.character_id] : []))}
          />
        )}
        {!isGm && tab === 'personagem' && myCharacter && (
          <PlayerPanel
            character={myCharacter}
            token={myToken}
            onUpdate={(patch) => updateCharacter(myCharacter.id, patch)}
            onTokenSize={setMyTokenSize}
          />
        )}
        {(tab === 'mesa' || (!isGm && tab !== 'habilidades' && tab !== 'personagem')) && (
          <VitalsPanel
            characters={isGm ? characters.rows : myCharacter ? [myCharacter] : []}
            showNames={isGm}
            onUpdate={updateCharacter}
          />
        )}
        {(tab === 'mesa' || (!isGm && tab !== 'habilidades' && tab !== 'personagem')) && (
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
            images={images.rows}
            onDeleteImage={deleteImage}
            characters={characters.rows}
            npcs={npcs.rows}
            selectedIds={selectedTokenIds}
            onSelect={(id) => setSelectedTokenIds([id])}
            onGridChange={updateGrid}
          />
        )}
        {isGm && tab === 'musica' && <MusicTab music={music} />}
        {isGm && tab === 'npcs' && <NpcsTab npcs={npcs.rows} />}
        {isGm && tab === 'personagens' && <CharactersTab characters={characters.rows} onUpdate={updateCharacter} />}
      </aside>
    </div>
  )
}
