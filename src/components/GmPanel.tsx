import { useState } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Character, Npc, Scene, SceneImage, Session, Token } from '../lib/types'
import { ATRIBUTOS, PERICIAS, type Oficio } from '../lib/sheet'
import { TOKEN_SIZES, npcNumber, proximosNomes } from '../lib/ajudantes'
import { Avatar } from './Avatar'
import { Section } from './Section'

async function run(p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p
  if (error) alert(error.message)
}

function fail(e: unknown) {
  alert((e as Error).message ?? String(e))
}

export function SizeSelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select value={value} onClick={(e) => e.stopPropagation()} onChange={(e) => onChange(Number(e.target.value))} title="Tamanho em quadrados">
      {TOKEN_SIZES.map((s) => (
        <option key={s} value={s}>
          {s}×{s}
        </option>
      ))}
    </select>
  )
}

// =============================================================================
// Aba Sessões: sessões com várias cenas preparadas
// =============================================================================

type SessionsProps = {
  sessions: Session[]
  scenes: Scene[]
  editingId: string | null
  onEdit: (sceneId: string) => void
}

export function SessionsTab({ sessions, scenes, editingId, onEdit }: SessionsProps) {
  const [name, setName] = useState('')
  const loose = scenes.filter((s) => !s.session_id || !sessions.some((x) => x.id === s.session_id))

  async function createSession() {
    await run(supabase.from('sessions').insert({ name: name.trim() || 'Nova sessão', sort: sessions.length }))
    setName('')
  }

  return (
    <div className="gm">
      <div className="panel row">
        <input className="grow" placeholder="Nome da nova sessão" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="primary" onClick={createSession}>
          Criar sessão
        </button>
      </div>
      {sessions.map((s) => (
        <SessionBlock
          key={s.id}
          session={s}
          sessions={sessions}
          scenes={scenes.filter((x) => x.session_id === s.id)}
          editingId={editingId}
          onEdit={onEdit}
        />
      ))}
      {loose.length > 0 && (
        <Section id="sessao-avulsas" title="Cenas sem sessão">
          <SceneList scenes={loose} sessions={sessions} editingId={editingId} onEdit={onEdit} />
        </Section>
      )}
      {sessions.length === 0 && loose.length === 0 && (
        <p className="panel muted">Crie uma sessão e prepare as cenas dela. Cada cena guarda o mapa, o grid e a posição dos tokens.</p>
      )}
    </div>
  )
}

function SessionBlock({
  session,
  sessions,
  scenes,
  editingId,
  onEdit,
}: {
  session: Session
  sessions: Session[]
  scenes: Scene[]
  editingId: string | null
  onEdit: (id: string) => void
}) {
  const [name, setName] = useState(session.name)
  const [sceneName, setSceneName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)

  async function addScene() {
    setBusy(true)
    try {
      const map_url = file ? await uploadImage(file, 'maps') : null
      const { data, error } = await supabase
        .from('scenes')
        .insert({ name: sceneName.trim() || `Cena ${scenes.length + 1}`, map_url, session_id: session.id, sort: scenes.length })
        .select()
        .single()
      if (error) throw error
      onEdit(data.id)
      setSceneName('')
      setFile(null)
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  async function removeSession() {
    if (!confirm(`Apagar a sessão "${session.name}" e as ${scenes.length} cenas dela?`)) return
    if (scenes.length) await run(supabase.from('scenes').delete().eq('session_id', session.id))
    await run(supabase.from('sessions').delete().eq('id', session.id))
  }

  return (
    <Section id={`sessao-${session.id}`} title={session.name}>
      <div className="row">
        <input
          className="grow"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && name !== session.name && run(supabase.from('sessions').update({ name: name.trim() }).eq('id', session.id))}
          title="Nome da sessão"
        />
        <button className="small danger" onClick={removeSession}>
          Apagar sessão
        </button>
      </div>
      <SceneList scenes={scenes} sessions={sessions} editingId={editingId} onEdit={onEdit} />
      <div className="stack add-scene">
        <input placeholder="Nome da nova cena" value={sceneName} onChange={(e) => setSceneName(e.target.value)} />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button disabled={busy} onClick={addScene}>
          {busy ? 'Enviando…' : '+ Adicionar cena'}
        </button>
      </div>
    </Section>
  )
}

function SceneList({
  scenes,
  sessions,
  editingId,
  onEdit,
}: {
  scenes: Scene[]
  sessions: Session[]
  editingId: string | null
  onEdit: (id: string) => void
}) {
  async function changeMap(s: Scene, f: File) {
    try {
      await run(supabase.from('scenes').update({ map_url: await uploadImage(f, 'maps') }).eq('id', s.id))
    } catch (e) {
      fail(e)
    }
  }

  async function show(s: Scene) {
    await run(supabase.rpc('set_active_scene', { scene: s.id }))
    onEdit(s.id)
  }

  if (scenes.length === 0) return <p className="muted small-text">Nenhuma cena ainda.</p>

  return (
    <ul className="list scenes">
      {scenes.map((s) => (
        <li key={s.id} className={s.id === editingId ? 'active' : ''}>
          <button className="link grow" onClick={() => onEdit(s.id)} title="Abrir para editar (os jogadores não veem)">
            {s.name}
          </button>
          {s.is_active ? (
            <span className="badge">na mesa</span>
          ) : (
            <button className="small" onClick={() => show(s)} title="Mostrar esta cena para os jogadores">
              Mostrar
            </button>
          )}
          <select
            className="small"
            value={s.session_id ?? ''}
            onChange={(e) => run(supabase.from('scenes').update({ session_id: e.target.value || null }).eq('id', s.id))}
            title="Mover para outra sessão"
          >
            <option value="">sem sessão</option>
            {sessions.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          <label className="small file-btn" title="Trocar imagem do mapa">
            Mapa
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && changeMap(s, e.target.files[0])} />
          </label>
          <button
            className="small danger"
            onClick={() => confirm(`Apagar a cena "${s.name}" e seus tokens?`) && run(supabase.from('scenes').delete().eq('id', s.id))}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  )
}

// =============================================================================
// Aba Cena: grid e tokens da cena que o mestre está editando
// =============================================================================

type SceneTabProps = {
  scene: Scene | null
  tokens: Token[]
  images: SceneImage[]
  onDeleteImage: (id: string) => void
  characters: Character[]
  npcs: Npc[]
  selectedIds: string[]
  onSelect: (id: string) => void
  onGridChange: (patch: Partial<Scene>) => void
}

export function SceneTab({ scene, tokens, images, onDeleteImage, characters, npcs, selectedIds, onSelect, onGridChange }: SceneTabProps) {
  if (!scene) return <p className="panel muted">Abra uma cena na aba Sessões.</p>
  return (
    <div className="gm">
      <div className="panel row">
        <strong className="grow">{scene.name}</strong>
        {scene.is_active ? (
          <span className="badge">na mesa</span>
        ) : (
          <button className="primary small" onClick={() => run(supabase.rpc('set_active_scene', { scene: scene.id }))}>
            Mostrar aos jogadores
          </button>
        )}
      </div>
      <TokensSection scene={scene} tokens={tokens} characters={characters} npcs={npcs} selectedIds={selectedIds} onSelect={onSelect} />
      <ImagesSection images={images} onDelete={onDeleteImage} />
      <GridSection scene={scene} onChange={onGridChange} />
    </div>
  )
}

/** Imagens livres da cena: só informativas. Colocar, mover e redimensionar é no mapa. */
function ImagesSection({ images, onDelete }: { images: SceneImage[]; onDelete: (id: string) => void }) {
  return (
    <Section id="imagens" title={`Imagens nesta cena (${images.length})`}>
      <p className="muted small-text">
        Use “🖼 Pôr imagem” na barra do mapa, arraste arquivos para o mapa ou cole com Ctrl+V. Todos veem; só você move,
        redimensiona (pelos cantos) e tira.
      </p>
      {images.length > 0 && (
        <ul className="list">
          {images.map((im, i) => (
            <li key={im.id}>
              <img className="scene-image-thumb" src={im.url} alt="" />
              <span className="grow">Imagem {i + 1}</span>
              <button className="small danger" title="Tirar da cena" onClick={() => onDelete(im.id)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

function GridSection({ scene, onChange }: { scene: Scene; onChange: (p: Partial<Scene>) => void }) {
  const size = scene.grid_size
  return (
    <Section id="grid" title="Grid">
      <p className="muted small-text">
        Primeiro ajuste o tamanho até as linhas terem o mesmo espaçamento do desenho, depois use o deslocamento para alinhar.
      </p>
      <Slider label="Tamanho da célula" min={10} max={300} step={0.5} value={size} onChange={(v) => onChange({ grid_size: v })} />
      <Slider label="Deslocamento X" min={0} max={size} step={0.5} value={scene.grid_offset_x} onChange={(v) => onChange({ grid_offset_x: v })} />
      <Slider label="Deslocamento Y" min={0} max={size} step={0.5} value={scene.grid_offset_y} onChange={(v) => onChange({ grid_offset_y: v })} />
      <Slider label="Opacidade" min={0} max={1} step={0.05} value={scene.grid_opacity} onChange={(v) => onChange({ grid_opacity: v })} />
      <div className="row">
        <label className="check">
          <input type="checkbox" checked={scene.grid_visible} onChange={(e) => onChange({ grid_visible: e.target.checked })} />
          Mostrar grid
        </label>
        <label className="check">
          Cor
          <input type="color" value={scene.grid_color} onChange={(e) => onChange({ grid_color: e.target.value })} />
        </label>
      </div>
    </Section>
  )
}

function Slider(p: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{p.label}</span>
      <input type="range" min={p.min} max={p.max} step={p.step} value={p.value} onChange={(e) => p.onChange(Number(e.target.value))} />
      <input
        type="number"
        min={p.min}
        max={p.max}
        step={p.step}
        value={p.value}
        onChange={(e) => e.target.value !== '' && p.onChange(Number(e.target.value))}
      />
    </label>
  )
}

/** Próximas casas livres do grid (da esquerda para a direita, de cima para baixo). */
function freeSpots(scene: Scene, tokens: Token[], count: number, size: number) {
  const cell = scene.grid_size
  const key = (c: number, r: number) => `${c},${r}`
  const used = new Set(
    tokens.map((t) => key(Math.round((t.x - scene.grid_offset_x) / cell), Math.round((t.y - scene.grid_offset_y) / cell))),
  )
  const step = Math.max(1, Math.ceil(size))
  const out: { x: number; y: number }[] = []
  for (let r = 1; out.length < count && r < 200; r += step) {
    for (let c = 1; out.length < count && c <= 12; c += step) {
      if (used.has(key(c, r))) continue
      used.add(key(c, r))
      out.push({ x: scene.grid_offset_x + c * cell, y: scene.grid_offset_y + r * cell })
    }
  }
  return out
}

function TokensSection(props: {
  scene: Scene
  tokens: Token[]
  characters: Character[]
  npcs: Npc[]
  selectedIds: string[]
  onSelect: (id: string) => void
}) {
  const { scene, tokens, characters, npcs, selectedIds, onSelect } = props
  const [npcId, setNpcId] = useState('')
  const [qty, setQty] = useState(1)
  const charById = new Map(characters.map((c) => [c.id, c]))
  const onMap = new Set(tokens.map((t) => t.character_id))
  const missing = characters.filter((c) => !onMap.has(c.id))
  const chosen = npcs.find((n) => n.id === npcId) ?? npcs[0]

  async function addCharacter(c: Character) {
    // O tamanho segue o dos outros tokens do personagem (o jogador pode ter ajustado o dele).
    const { data } = await supabase.from('tokens').select('size').eq('character_id', c.id).limit(1)
    const size = data?.[0]?.size ?? 1
    const [spot] = freeSpots(scene, tokens, 1, size)
    await run(supabase.from('tokens').insert({ scene_id: scene.id, character_id: c.id, size, ...spot }))
  }

  async function placeNpc(npc: Npc, n: number) {
    // Continua do maior número na cena (tirar o 1 não renumera os outros); sem nenhum na cena, recomeça.
    const last = Math.max(0, ...tokens.filter((t) => t.npc_id === npc.id).map((t) => npcNumber(t.label, npc.name)))
    const spots = freeSpots(scene, tokens, n, npc.size)
    const rows = spots.map((spot, i) => ({
      scene_id: scene.id,
      npc_id: npc.id,
      label: last + i === 0 ? npc.name : `${npc.name} - ${last + i + 1}`,
      color: npc.color,
      image_url: npc.image_url,
      size: npc.size,
      ...spot,
    }))
    await run(supabase.from('tokens').insert(rows))
  }

  async function duplicate(t: Token) {
    const npc = t.npc_id ? npcs.find((n) => n.id === t.npc_id) : null
    if (npc) return placeNpc(npc, 1)
    const [spot] = freeSpots(scene, tokens, 1, t.size)
    // Ajudante segue a numeração (Esqueleto - 7); o dono continua o mesmo.
    const label =
      t.dono_id && t.label ? proximosNomes(tokens.filter((x) => x.dono_id === t.dono_id), t.label.replace(/ - \d+$/, ''), 1)[0] : t.label
    await run(
      supabase.from('tokens').insert({
        scene_id: scene.id,
        label,
        color: t.color,
        image_url: t.image_url,
        size: t.size,
        npc_id: t.npc_id,
        dono_id: t.dono_id,
        ...spot,
      }),
    )
  }

  // Os ajudantes dos personagens ficam: saem um a um aqui ou em Habilidades → Dispensar todos.
  async function clearNpcs() {
    if (!confirm('Tirar todos os NPCs desta cena?')) return
    await run(supabase.from('tokens').delete().eq('scene_id', scene.id).is('character_id', null).is('dono_id', null))
  }

  return (
    <Section id="tokens" title="Tokens nesta cena">
      {missing.length > 0 && (
        <div className="chips">
          {missing.map((c) => (
            <button key={c.id} className="small" onClick={() => addCharacter(c)}>
              + {c.name}
            </button>
          ))}
        </div>
      )}

      {npcs.length > 0 ? (
        <div className="row place-npc">
          <select className="grow" value={chosen?.id ?? ''} onChange={(e) => setNpcId(e.target.value)}>
            {npcs.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} ({n.size}×{n.size})
              </option>
            ))}
          </select>
          <input type="number" min={1} max={30} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} title="Quantidade" />
          <button className="primary small" onClick={() => chosen && placeNpc(chosen, qty)}>
            Colocar
          </button>
        </div>
      ) : (
        <p className="muted small-text">Cadastre NPCs na aba NPCs para colocá-los aqui.</p>
      )}

      <ul className="list">
        {tokens.map((t) => {
          const c = t.character_id ? charById.get(t.character_id) : null
          return (
            <li key={t.id} className={selectedIds.includes(t.id) ? 'active' : ''} onClick={() => onSelect(t.id)}>
              <span className="dot" style={{ background: c?.color ?? t.color }} />
              <span className="grow">
                {c?.name ?? t.label}
                {t.dono_id && <span className="muted small-text"> · ajudante de {charById.get(t.dono_id)?.name ?? '?'}</span>}
              </span>
              <SizeSelect value={t.size} onChange={(size) => run(supabase.from('tokens').update({ size }).eq('id', t.id))} />
              {!c && (
                <button
                  className="small"
                  title="Duplicar"
                  onClick={(e) => {
                    e.stopPropagation()
                    duplicate(t)
                  }}
                >
                  ⧉
                </button>
              )}
              <button
                className="small danger"
                title="Tirar da cena"
                onClick={(e) => {
                  e.stopPropagation()
                  run(supabase.from('tokens').delete().eq('id', t.id))
                }}
              >
                ✕
              </button>
            </li>
          )
        })}
      </ul>
      {tokens.some((t) => !t.character_id && !t.dono_id) && (
        <button className="ghost small" onClick={clearNpcs}>
          Tirar todos os NPCs
        </button>
      )}
    </Section>
  )
}

// =============================================================================
// Aba NPCs: biblioteca reutilizável
// =============================================================================

/** PV ou PM máximo digitado: vazio = nulo (não é relevante); texto = mensagem de erro. */
function parseMax(text: string, label: string): number | null | string {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : `${label} precisa ser um número inteiro de 0 a 9999.`
}

export function NpcsTab({ npcs }: { npcs: Npc[] }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#8b2c2c')
  const [size, setSize] = useState(1)
  const [pv, setPv] = useState('')
  const [pm, setPm] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [fileKey, setFileKey] = useState(0)

  async function create() {
    if (!name.trim()) return alert('Dê um nome ao NPC')
    const hp_max = parseMax(pv, 'PV')
    if (typeof hp_max === 'string') return alert(hp_max)
    const mp_max = parseMax(pm, 'PM')
    if (typeof mp_max === 'string') return alert(mp_max)
    setBusy(true)
    try {
      const image_url = file ? await uploadImage(file, 'tokens') : null
      await run(supabase.from('npcs').insert({ name: name.trim(), color, size, image_url, hp_max, mp_max }))
      setName('')
      setPv('')
      setPm('')
      setFile(null)
      setFileKey((k) => k + 1)
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="gm">
      <Section id="npc-novo" title="Novo NPC">
        <div className="stack">
          <div className="row">
            <input className="grow" placeholder="Nome (ex.: Capanga, Goblin)" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} title="Cor (usada quando não há imagem)" />
            <SizeSelect value={size} onChange={setSize} />
          </div>
          <div className="row">
            <label className="mini">
              PV
              <input type="number" min={0} max={9999} step={1} value={pv} onChange={(e) => setPv(e.target.value)} />
            </label>
            <label className="mini">
              PM
              <input type="number" min={0} max={9999} step={1} value={pm} onChange={(e) => setPm(e.target.value)} />
            </label>
            <span className="muted small-text">Vazio = não aparece na box dos NPCs</span>
          </div>
          <input key={fileKey} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <button className="primary" disabled={busy} onClick={create}>
            {busy ? 'Salvando…' : 'Salvar NPC'}
          </button>
        </div>
      </Section>
      <Section id="npc-lista" title={`Biblioteca (${npcs.length})`}>
        {npcs.length === 0 && <p className="muted small-text">Nenhum NPC salvo ainda.</p>}
        <ul className="char-edit">
          {[...npcs].sort((a, b) => a.name.localeCompare(b.name)).map((n) => (
            <NpcRow key={n.id} npc={n} />
          ))}
        </ul>
      </Section>
    </div>
  )
}

/** PV ou PM máximo de um NPC salvo: grava ao sair do campo ou com Enter. */
function NpcMax({ label, value, onSave }: { label: string; value: number | null; onSave: (v: number | null) => void }) {
  const [text, setText] = useState<string | null>(null)

  function commit() {
    if (text === null) return
    setText(null)
    const v = parseMax(text, label)
    if (typeof v === 'string') return alert(v)
    if (v !== value) onSave(v)
  }

  return (
    <label className="mini" title={`${label} máximo. Vazio = não aparece na box dos NPCs`}>
      {label}
      <input
        type="number"
        min={0}
        max={9999}
        step={1}
        value={text ?? value ?? ''}
        placeholder="–"
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
    </label>
  )
}

function NpcRow({ npc }: { npc: Npc }) {
  const [name, setName] = useState(npc.name)
  const update = (patch: Partial<Npc>) => run(supabase.from('npcs').update(patch).eq('id', npc.id))

  async function setImage(f: File) {
    try {
      await update({ image_url: await uploadImage(f, 'tokens') })
    } catch (e) {
      fail(e)
    }
  }

  return (
    <li>
      <div className="row">
        <Avatar character={npc} size={36} />
        <input className="grow" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && name !== npc.name && update({ name: name.trim() })} />
        <SizeSelect value={npc.size} onChange={(size) => update({ size })} />
      </div>
      <div className="row">
        <input type="color" value={npc.color} onChange={(e) => update({ color: e.target.value })} />
        <label className="small file-btn">
          Imagem
          <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])} />
        </label>
        <NpcMax label="PV" value={npc.hp_max} onSave={(hp_max) => update({ hp_max })} />
        <NpcMax label="PM" value={npc.mp_max} onSave={(mp_max) => update({ mp_max })} />
        <span className="grow" />
        <button className="small danger" onClick={() => confirm(`Apagar ${npc.name} da biblioteca? Os tokens já colocados continuam nas cenas.`) && run(supabase.from('npcs').delete().eq('id', npc.id))}>
          Apagar
        </button>
      </div>
    </li>
  )
}

// =============================================================================
// Aba Personagens
// =============================================================================

export function CharactersTab({ characters, onUpdate }: { characters: Character[]; onUpdate: (id: string, p: Partial<Character>) => void }) {
  async function add() {
    await run(
      supabase.from('characters').insert({
        name: 'Novo personagem',
        sort: characters.length,
        color: ['#e5484d', '#3e63dd', '#30a46c', '#f76b15', '#8e4ec6', '#12a594'][characters.length % 6],
      }),
    )
  }

  return (
    <div className="gm">
      <section className="panel">
        <ul className="char-edit">
          {characters.map((c) => (
            <CharacterRow key={c.id} character={c} onUpdate={onUpdate} />
          ))}
        </ul>
        <button onClick={add}>+ Novo personagem</button>
      </section>
    </div>
  )
}

function CharacterRow({ character: c, onUpdate }: { character: Character; onUpdate: (id: string, p: Partial<Character>) => void }) {
  const [name, setName] = useState(c.name)
  const [showSheet, setShowSheet] = useState(false)

  async function setImage(f: File) {
    try {
      onUpdate(c.id, { image_url: await uploadImage(f, 'tokens') })
    } catch (e) {
      fail(e)
    }
  }

  return (
    <li>
      <div className="row">
        <Avatar character={c} size={32} />
        <input className="grow" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && name !== c.name && onUpdate(c.id, { name: name.trim() })} />
        <input type="color" value={c.color} onChange={(e) => onUpdate(c.id, { color: e.target.value })} />
      </div>
      <div className="row">
        <label className="small file-btn">
          Imagem
          <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])} />
        </label>
        {c.image_url && (
          <button className="small" onClick={() => onUpdate(c.id, { image_url: null })}>
            Remover imagem
          </button>
        )}
        <button className={`small ${showSheet ? 'active' : ''}`} onClick={() => setShowSheet(true)}>
          Ficha
        </button>
        <span className="grow" />
        <button className="small danger" onClick={() => confirm(`Apagar ${c.name}?`) && run(supabase.from('characters').delete().eq('id', c.id))}>
          Apagar
        </button>
      </div>
      {showSheet && <SheetEditor character={c} onSave={(patch) => onUpdate(c.id, patch)} onClose={() => setShowSheet(false)} />}
    </li>
  )
}

type Draft = {
  pv: string
  pm: string
  atributos: Record<string, string>
  pericias: Record<string, string>
  oficios: { nome: string; valor: string }[]
}

/** O que o editor da ficha grava: a ficha para testes e os máximos de PV e PM. */
export type SheetPatch = Pick<Character, 'sheet' | 'hp_max' | 'mp_max'>

function toDraft({ sheet: s, hp_max, mp_max }: SheetPatch): Draft {
  const map = (g: Record<string, number | undefined> | undefined) =>
    Object.fromEntries(Object.entries(g ?? {}).map(([k, v]) => [k, v === undefined ? '' : String(v)]))
  return {
    pv: hp_max === null ? '' : String(hp_max),
    pm: mp_max === null ? '' : String(mp_max),
    atributos: map(s.atributos),
    pericias: map(s.pericias),
    oficios: (s.oficios ?? []).map((o) => ({ nome: o.nome, valor: String(o.valor) })),
  }
}

/** Converte o rascunho em ficha; devolve uma mensagem de erro se algum valor não for inteiro. */
function fromDraft(d: Draft): SheetPatch | string {
  const max = (t: string, nome: string): number | null | string => {
    if (t.trim() === '') return null
    const v = Number(t)
    if (!Number.isInteger(v) || v < 0 || v > 9999) return `${nome}: use um número inteiro de 0 a 9999`
    return v
  }
  const hp_max = max(d.pv, 'PV máximo')
  if (typeof hp_max === 'string') return hp_max
  const mp_max = max(d.pm, 'PM máximo')
  if (typeof mp_max === 'string') return mp_max
  const nums = (g: Record<string, string>, nomes: Map<string, string>) => {
    const out: Record<string, number> = {}
    for (const [k, t] of Object.entries(g)) {
      if (t.trim() === '') continue
      const v = Number(t)
      if (!Number.isInteger(v)) return `${nomes.get(k) ?? k}: use um número inteiro`
      out[k] = v
    }
    return out
  }
  const atributos = nums(d.atributos, new Map(ATRIBUTOS.map((a) => [a.id, a.nome])))
  if (typeof atributos === 'string') return atributos
  const pericias = nums(d.pericias, new Map(PERICIAS.map((p) => [p.id, p.nome])))
  if (typeof pericias === 'string') return pericias
  const oficios: Oficio[] = []
  for (const o of d.oficios) {
    const nome = o.nome.trim()
    if (!nome && o.valor.trim() === '') continue
    if (!nome) return 'Dê um nome a cada ofício (ex.: Ferreiro)'
    const v = Number(o.valor)
    if (o.valor.trim() === '' || !Number.isInteger(v)) return `Ofício (${nome}): use um número inteiro`
    oficios.push({ nome, valor: v })
  }
  return { sheet: { atributos, pericias, oficios }, hp_max, mp_max }
}

/** Edita a ficha num rascunho local; só grava no banco ao clicar em Salvar. */
export function SheetEditor({ character, onSave, onClose }: { character: Character; onSave: (p: SheetPatch) => void; onClose?: () => void }) {
  const current: SheetPatch = { sheet: character.sheet ?? {}, hp_max: character.hp_max, mp_max: character.mp_max }
  const saved = JSON.stringify(toDraft(current))
  const [draft, setDraft] = useState<Draft>(() => toDraft(current))
  const [error, setError] = useState<string | null>(null)
  const dirty = JSON.stringify(draft) !== saved

  function setValue(kind: 'atributos' | 'pericias', id: string, text: string) {
    setDraft((d) => ({ ...d, [kind]: { ...d[kind], [id]: text } }))
  }

  function setOficio(i: number, patch: Partial<Draft['oficios'][number]>) {
    setDraft((d) => ({ ...d, oficios: d.oficios.map((o, j) => (j === i ? { ...o, ...patch } : o)) }))
  }

  function save() {
    const result = fromDraft(draft)
    if (typeof result === 'string') {
      setError(result)
      return
    }
    setError(null)
    onSave(result)
    setDraft(toDraft(result))
  }

  function close() {
    if (dirty && !confirm('Fechar a ficha sem salvar as alterações?')) return
    onClose?.()
  }

  const field = (kind: 'atributos' | 'pericias', id: string, label: string) => (
    <label key={id} className="sheet-field">
      <span>{label}</span>
      <input type="number" step={1} value={draft[kind][id] ?? ''} onChange={(e) => setValue(kind, id, e.target.value)} />
    </label>
  )

  return (
    <div className="sheet-edit">
      <p className="muted small-text">Valores totais, como na ficha física. Deixe vazio o que não for usar.</p>
      <h4>Pontos de vida e de mana</h4>
      <div className="sheet-grid">
        <label className="sheet-field">
          <span>PV máximo</span>
          <input type="number" min={0} step={1} value={draft.pv} onChange={(e) => setDraft((d) => ({ ...d, pv: e.target.value }))} />
        </label>
        <label className="sheet-field">
          <span>PM máximo</span>
          <input type="number" min={0} step={1} value={draft.pm} onChange={(e) => setDraft((d) => ({ ...d, pm: e.target.value }))} />
        </label>
      </div>
      <h4>Atributos</h4>
      <div className="sheet-grid attrs">{ATRIBUTOS.map((a) => field('atributos', a.id, a.sigla))}</div>
      <h4>Perícias</h4>
      <div className="sheet-grid">{PERICIAS.map((p) => field('pericias', p.id, p.nome))}</div>
      <h4>Ofícios</h4>
      {draft.oficios.map((o, i) => (
        <div key={i} className="row oficio-row">
          <span className="muted">Ofício (</span>
          <input className="grow" value={o.nome} onChange={(e) => setOficio(i, { nome: e.target.value })} placeholder="Ferreiro" aria-label="Tipo de ofício" />
          <span className="muted">)</span>
          <input type="number" step={1} value={o.valor} onChange={(e) => setOficio(i, { valor: e.target.value })} aria-label="Valor do ofício" />
          <button className="small ghost" onClick={() => setDraft((d) => ({ ...d, oficios: d.oficios.filter((_, j) => j !== i) }))} title="Remover ofício">
            ✕
          </button>
        </div>
      ))}
      {draft.oficios.length === 0 && <p className="muted small-text">Nenhum ofício.</p>}
      <div>
        <button className="small" onClick={() => setDraft((d) => ({ ...d, oficios: [...d.oficios, { nome: '', valor: '' }] }))}>
          + Ofício
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="row sheet-actions">
        <button className="primary small" disabled={!dirty} onClick={save}>
          Salvar ficha
        </button>
        <button className="small" disabled={!dirty} onClick={() => { setDraft(toDraft(current)); setError(null) }}>
          Descartar
        </button>
        <span className="grow muted small-text">{dirty ? 'Alterações não salvas' : ''}</span>
        {onClose && (
          <button className="small ghost" onClick={close}>
            Fechar
          </button>
        )}
      </div>
    </div>
  )
}
