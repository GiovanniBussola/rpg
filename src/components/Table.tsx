import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Area, AreaKind, Aura, Character, Me, Npc, NpcVitals, Roll, Scene, SceneImage, Session, Token, Turnos } from '../lib/types'
import { areaCenter, type AreaShape } from '../lib/areas'
import { useTable } from '../hooks/useTable'
import { projectileSeconds } from '../lib/sprites'
import { MapView, type Alvo, type AreaRequest, type NewImage, type TokenMove } from './MapView'
import { DicePanel } from './DicePanel'
import { CharactersTab, SceneTab, SessionsTab } from './GmPanel'
import { DiceOverlay } from './DiceOverlay'
import { HabilidadesPanel } from './HabilidadesPanel'
import { InventarioTab } from './Inventario'
import { PlayerPanel } from './PlayerPanel'
import { VitalsPanel } from './VitalsPanel'
import { NpcVitalsPanel } from './NpcVitalsPanel'
import { TurnosPanel } from './TurnosPanel'
import { MusicLoader } from './MusicLoader'
import { MusicPlayer } from './MusicPlayer'
import { MusicTab } from './MusicTab'
import { useMusic } from '../hooks/useMusic'
import { useSpellEffects } from '../hooks/useSpellEffects'
import { totaisPorTipo } from '../lib/danos'
import { lerIndividuais, rollExpression } from '../lib/dice'
import { sinal } from '../lib/sheet'
import { available, spend } from '../lib/vitals'
import { centroDoMapa } from '../lib/mapa'
import { casasLivres, proximosNomes, tokensDoNpc } from '../lib/ajudantes'
import type { HabilidadeUse } from '../lib/habilidades'

type Props = { me: Me; onLeave: () => void }
type Tab = 'mesa' | 'habilidades' | 'personagem' | 'inventario' | 'sessoes' | 'cena' | 'personagens' | 'musica'

const TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'sessoes', label: 'Sessões' },
  { id: 'cena', label: 'Cena' },
  { id: 'personagens', label: 'Personagens' },
  { id: 'musica', label: 'Música' },
]

const PLAYER_TABS: { id: Tab; label: string }[] = [
  { id: 'mesa', label: 'Mesa' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'personagem', label: 'Personagem' },
  { id: 'inventario', label: 'Inventário' },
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
  const npcVitals = useTable<NpcVitals>('npc_vitals', {
    eq: ['scene_id', baseScene?.id ?? ''],
    order: ['token_id', true],
    enabled: isGm && Boolean(baseScene),
  })
  const turnos = useTable<Turnos>('turnos', { eq: ['scene_id', baseScene?.id ?? ''], order: ['scene_id', true], enabled: Boolean(baseScene) })
  const areas = useTable<Area>('areas', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })
  const auras = useTable<Aura>('auras', { eq: ['scene_id', baseScene?.id ?? ''], enabled: Boolean(baseScene) })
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

  async function updateNpcVitals(tokenId: string, patch: Partial<NpcVitals>) {
    npcVitals.setRows((rs) => rs.map((v) => (v.token_id === tokenId ? { ...v, ...patch } : v)))
    const { error } = await supabase.from('npc_vitals').update(patch).eq('token_id', tokenId)
    if (error) {
      alert(`Não foi possível salvar: ${error.message}`)
      npcVitals.reload()
    }
  }

  async function updateTurnos(patch: Partial<Turnos>) {
    if (!baseScene) return
    const vazio: Turnos = { scene_id: baseScene.id, ordem: [], vez: null, rodada: 1, coletando: false }
    turnos.setRows((rs) => [{ ...vazio, ...rs[0], ...patch }])
    const { error } = await supabase.from('turnos').upsert({ scene_id: baseScene.id, ...patch })
    if (error) {
      alert(`Não foi possível salvar os turnos: ${error.message}`)
      turnos.reload()
    }
  }

  /** As próximas rolagens de iniciativa passam a montar a ordem desta cena (e de nenhuma outra). */
  async function pedirIniciativa() {
    if (!baseScene) return
    const { error } = await supabase.from('turnos').update({ coletando: false }).neq('scene_id', baseScene.id).eq('coletando', true)
    if (error) return alert(`Não foi possível pedir as iniciativas: ${error.message}`)
    await updateTurnos({ ordem: [], vez: null, rodada: 1, coletando: true })
  }

  async function rolarIniciativaMestre(mod: number) {
    const expression = `1d20${sinal(mod)}`
    const { total, detail, nat } = rollExpression(expression)
    const { error } = await supabase
      .from('rolls')
      .insert({ author: 'Mestre', character_id: null, expression, label: 'Iniciativa', total, detail, nat, is_hidden: false })
    if (error) alert(`Não foi possível rolar: ${error.message}`)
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
  const requestArea = useCallback((kind: AreaKind | null, size: number, hab: HabilidadeUse) => {
    setAreaRequest((r) => ({ kind, size, hab, n: (r?.n ?? 0) + 1 }))
  }, [])

  /** Centro de um token, em pixels do mapa. */
  const tokenCenter = (t: Token) => {
    const half = (Math.max(4, scene?.grid_size ?? 4) * t.size) / 2
    return { x: t.x + half, y: t.y + half }
  }
  const casterToken = (hab: HabilidadeUse) => tokens.rows.find((t) => t.character_id === hab.characterId)

  /**
   * A habilidade acontece: gasta o PM e rola os dados, junto com a animação. Falso = faltou PM (pode ter mudado entre o
   * Usar e o clique no mapa) e nada deve acontecer.
   */
  function lancar(hab: HabilidadeUse): boolean {
    const c = characters.rows.find((x) => x.id === hab.characterId)
    if (!c) return false
    if (hab.custo > 0) {
      const pool = { value: c.mp, temp: c.mp_temp ?? 0 }
      if ((available(pool) ?? 0) < hab.custo) {
        alert(`PM insuficiente: ${hab.name} custa ${hab.custo} PM. Nada foi gasto.`)
        return false
      }
      const pago = spend(pool, hab.custo)
      void updateCharacter(c.id, { mp: pago.value, mp_temp: pago.temp })
    }
    if (hab.expression) {
      const { total, detail, nat, termos } = rollExpression(hab.expression)
      const danos = hab.danos && totaisPorTipo(hab.danos, termos)
      const label = hab.custo > 0 ? `${hab.rotulo} · gastou ${hab.custo} PM` : hab.rotulo
      void supabase
        .from('rolls')
        .insert({ author: c.name, character_id: c.id, expression: hab.expression, label, total, detail, nat, danos, is_hidden: false })
        .then(({ error }) => {
          if (error) alert(`A rolagem não foi para o chat: ${error.message}`)
        })
    }
    return true
  }

  /** Habilidade usada no painel: abre a ferramenta de área, pede o alvo ou, se é em quem usa, acontece na hora. */
  function castOnMap(kind: AreaKind | null, size: number, hab: HabilidadeUse) {
    const caster = casterToken(hab)
    if (!kind && hab.em === 'voce' && caster) return hitTargets(hab, [{ ...tokenCenter(caster), tokenId: caster.id }])
    requestArea(kind, size, hab)
  }

  /** Habilidade sem área nos alvos escolhidos: toca a imagem ou põe os ajudantes em volta, e deixa a aura em quem foi afetado. */
  function hitTargets(hab: HabilidadeUse, alvos: Alvo[]) {
    if (!scene || !lancar(hab)) return
    if (hab.invocacao) {
      void summon(hab, alvos)
      if (hab.aura) void addAuras(hab, alvos)
      return
    }
    const caster = casterToken(hab)
    const projetil = caster && hab.em !== 'voce' ? hab.projectileUrl : null
    for (const { x, y, tokenId } of alvos) {
      const to = { x, y }
      const from = caster ? tokenCenter(caster) : to
      playImpact(hab, from, to, projetil)
      if (!hab.aura || !tokenId) continue
      // A aura começa quando o projétil chega.
      const voo = projetil ? projectileSeconds(Math.hypot(x - from.x, y - from.y), Math.max(4, scene.grid_size)) : 0
      window.setTimeout(() => void addAuras(hab, [{ x, y, tokenId }]), voo * 1000)
    }
  }

  /** Marca os tokens afetados. Quem já está com o mesmo efeito continua com uma aura só. */
  async function addAuras(hab: HabilidadeUse, alvos: Alvo[]) {
    if (!scene) return
    const rows = alvos.flatMap(({ tokenId }) =>
      tokenId ? [{ scene_id: scene.id, token_id: tokenId, character_id: hab.characterId, nome: hab.name, color: hab.color }] : [],
    )
    if (!rows.length) return
    const { data, error } = await supabase.from('auras').upsert(rows, { onConflict: 'token_id,nome', ignoreDuplicates: true }).select()
    if (error) {
      alert(`Não foi possível pôr a aura: ${error.message}`)
      return
    }
    auras.setRows((rs) => [...rs, ...(data as Aura[]).filter((a) => !rs.some((x) => x.id === a.id))])
  }

  async function removeAuras(ids: string[]) {
    if (!ids.length) return
    auras.setRows((rs) => rs.filter((a) => !ids.includes(a.id)))
    const { error } = await supabase.from('auras').delete().in('id', ids)
    if (error) {
      alert(`Não foi possível remover o efeito: ${error.message}`)
      auras.reload()
    }
  }

  /** O mestre remove qualquer efeito; o jogador, os que lançou e os que estão nele ou nos ajudantes dele. */
  function canRemoveAura(a: Aura) {
    if (isGm) return true
    if (!myCharacterId) return false
    const t = tokens.rows.find((x) => x.id === a.token_id)
    return a.character_id === myCharacterId || t?.character_id === myCharacterId || t?.dono_id === myCharacterId
  }

  function playImpact(hab: HabilidadeUse, from: { x: number; y: number }, to: { x: number; y: number }, projectileUrl: string | null) {
    if (!scene || (!hab.impacto && !projectileUrl)) return
    const cell = Math.max(4, scene.grid_size)
    const gx = Math.floor((to.x - scene.grid_offset_x) / cell)
    const gy = Math.floor((to.y - scene.grid_offset_y) / cell)
    spellEffects.cast({ projectileUrl, from, to, shape: { kind: 'quadrado', size: 1, gx, gy, dir: 0 }, color: hab.color, areaId: null, impact: hab.impacto })
  }

  /** Põe os ajudantes nas casas livres mais perto de cada ponto. O dono e o mestre passam a controlá-los. */
  async function summon(hab: HabilidadeUse, pontos: { x: number; y: number }[]) {
    const inv = hab.invocacao
    if (!inv || !scene) return
    const dono = characters.rows.find((c) => c.id === hab.characterId)
    const daCasa = tokens.rows.filter((t) => t.dono_id === hab.characterId)
    const spots: { x: number; y: number }[] = []
    for (const p of pontos) {
      // Os que acabaram de ganhar lugar também ocupam espaço.
      const ocupados = [...tokens.rows, ...spots.map((s) => ({ ...s, size: inv.tamanho }))]
      spots.push(...casasLivres(scene, ocupados, p, inv.quantidade, inv.tamanho))
    }
    const nomes = proximosNomes(daCasa, inv.nome, spots.length)
    const rows = spots.map((spot, i) => ({
      id: crypto.randomUUID(),
      scene_id: scene.id,
      dono_id: hab.characterId,
      label: nomes[i],
      color: inv.cor ?? dono?.color ?? '#888888',
      image_url: inv.imagem === 'personagem' ? (dono?.image_url ?? null) : inv.imagem,
      size: inv.tamanho,
      ...spot,
    }))
    const { data, error } = await supabase.from('tokens').insert(rows).select()
    if (error) {
      alert(`Não foi possível pôr os ajudantes: ${error.message}`)
      return
    }
    const novos = data as Token[]
    tokens.setRows((rs) => [...rs, ...novos.filter((t) => !rs.some((x) => x.id === t.id))])
    for (const t of novos) playImpact(hab, tokenCenter(t), tokenCenter(t), null)
  }

  /** Põe um NPC da biblioteca no meio do tabuleiro ou, se ele estiver ocupado, na casa livre mais perto. Devolve o rótulo. */
  async function addNpcToScene(npc: Npc): Promise<string | null> {
    if (!scene) return null
    try {
      const centro = await centroDoMapa(scene)
      const [spot = centro] = casasLivres(scene, tokens.rows, centro, 1, npc.size)
      const { data, error } = await supabase.from('tokens').insert(tokensDoNpc(npc, scene.id, tokens.rows, [spot])).select()
      if (error) throw error
      const novos = data as Token[]
      tokens.setRows((rs) => [...rs, ...novos.filter((t) => !rs.some((x) => x.id === t.id))])
      return novos[0]?.label ?? npc.name
    } catch (e) {
      alert(`Não foi possível adicionar ${npc.name}: ${(e as Error).message}`)
      return null
    }
  }

  /** Tira tokens da cena. Some na hora aqui, sem depender do aviso ao vivo do banco. */
  async function removeTokens(ids: string[]) {
    if (!ids.length) return
    tokens.setRows((rs) => rs.filter((t) => !ids.includes(t.id)))
    setSelectedTokenIds((sel) => sel.filter((id) => !ids.includes(id)))
    const { error } = await supabase.from('tokens').delete().in('id', ids)
    // Sem permissão (ex.: o login do mestre venceu), o banco não apaga nada e também não devolve erro.
    const { data: sobraram } = error ? { data: null } : await supabase.from('tokens').select('id').in('id', ids)
    if (error || sobraram?.length) {
      alert(`Não foi possível tirar da cena: ${error?.message ?? 'o banco não deixou. Saia, entre de novo e tente outra vez.'}`)
      tokens.reload()
    }
  }

  const myColor = isGm ? '#c8102e' : (myCharacter?.color ?? '#e8b04a')

  // A área só vai para o banco no clique que a coloca; antes disso existe apenas na tela de quem posiciona.
  async function placeArea(shape: AreaShape, color: string, hab: HabilidadeUse | null) {
    if (!baseScene || !scene) return
    if (hab && !lancar(hab)) return
    let id: string | undefined
    const caster = hab?.projectileUrl ? casterToken(hab) : undefined
    if (hab?.projectileUrl && caster) {
      // A área vai ao banco já no lançamento, com id próprio; todas as telas a escondem até o projétil chegar.
      id = crypto.randomUUID()
      spellEffects.cast({ projectileUrl: hab.projectileUrl, from: tokenCenter(caster), shape, color, areaId: id })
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
    if (hab?.invocacao) {
      const c = areaCenter(shape)
      const cell = Math.max(4, scene.grid_size)
      summon(hab, [{ x: scene.grid_offset_x + c.c * cell, y: scene.grid_offset_y + c.r * cell }])
    }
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

  // PV e PM: o jogador vê só os dele; o mestre, os de todos.
  const myVitals = isGm ? characters.rows : myCharacter ? [myCharacter] : []
  const minhaVez = myCharacter !== null && turnos.rows[0]?.vez === myCharacter.id
  const previewing = isGm && scene && !scene.is_active

  return (
    <div className="table">
      <MusicLoader music={music} />
      {(isGm || scene || myVitals.length > 0) && (
        <aside className="esquerda">
          {scene && (
            <TurnosPanel
              characters={characters.rows}
              tokens={tokens.rows}
              turnos={turnos.rows[0] ?? null}
              isGm={isGm}
              onIniciativa={pedirIniciativa}
              onUpdate={updateTurnos}
              onRolarMestre={rolarIniciativaMestre}
            />
          )}
          <VitalsPanel characters={myVitals} showNames={isGm} onUpdate={updateCharacter} />
          {isGm && (
            <NpcVitalsPanel
              npcs={npcs.rows}
              onAdd={scene ? addNpcToScene : null}
              tokens={tokens.rows}
              vitals={npcVitals.rows}
              selectedIds={selectedTokenIds}
              onSelect={(id) => setSelectedTokenIds([id])}
              onUpdate={updateNpcVitals}
            />
          )}
        </aside>
      )}
      <main className="map-area">
        {/* A região existe sempre, para o leitor de tela anunciar quando a vez chega. */}
        <div className="sua-vez" role="status">
          {minhaVez && <span>Sua vez, {myCharacter.name}</span>}
        </div>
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
            onRemoveTokens={removeTokens}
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
            onTarget={hitTargets}
            auras={auras.rows}
            canRemoveAura={canRemoveAura}
            onRemoveAuras={removeAuras}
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

        <MusicPlayer music={music} naAba={tab === 'musica'} />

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
            onCast={(hab) => void lancar(hab)}
            onUse={castOnMap}
            hasMap={Boolean(scene)}
            ajudantes={tokens.rows.filter((t) => t.dono_id)}
            onDismiss={removeTokens}
            auras={auras.rows.filter(canRemoveAura).map((a) => {
              const t = tokens.rows.find((x) => x.id === a.token_id)
              return { ...a, alvo: characters.rows.find((c) => c.id === t?.character_id)?.name ?? t?.label ?? 'Token' }
            })}
            onRemoveAuras={removeAuras}
            onSelectToken={(id) => setSelectedTokenIds([id])}
            onPoder={(id, poder_magia) => void updateCharacter(id, { poder_magia })}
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
        {!isGm && tab === 'inventario' && myCharacter && <InventarioTab character={myCharacter} />}
        {tab === 'mesa' && (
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
            onRemoveTokens={removeTokens}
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
        {isGm && tab === 'personagens' && <CharactersTab characters={characters.rows} onUpdate={updateCharacter} />}
        {tab !== 'mesa' && rolls.rows[0] && <UltimaRolagem roll={rolls.rows[0]} onOpen={() => setTab('mesa')} />}
      </aside>
    </div>
  )
}

/** Faixa no rodapé das abas sem chat: a rolagem mais recente. Clicar abre o chat. */
function UltimaRolagem({ roll, onOpen }: { roll: Roll; onOpen: () => void }) {
  const total = (lerIndividuais(roll.detail) ?? [roll]).map((r) => r.total).join(' · ')
  return (
    <button className="ultima" onClick={onOpen} title="Abrir o chat de rolagens">
      <span className="ultima-texto">
        <strong>{roll.author}</strong> {roll.label}
      </span>
      {roll.is_hidden && <span className="badge">escondida</span>}
      <strong className={`ultima-total ${roll.nat ?? ''}`}>{total}</strong>
    </button>
  )
}
