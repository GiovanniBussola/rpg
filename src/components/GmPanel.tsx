import { useState } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Character, Scene, Token } from '../lib/types'
import { Avatar } from './Avatar'

type Props = {
  scenes: Scene[]
  scene: Scene | null
  tokens: Token[]
  characters: Character[]
  selectedTokenId: string | null
  onSelectToken: (id: string | null) => void
  onGridChange: (patch: Partial<Scene>) => void
  onUpdateCharacter: (id: string, patch: Partial<Character>) => void
}

async function run(p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p
  if (error) alert(error.message)
}

export function GmPanel(props: Props) {
  return (
    <div className="gm">
      <ScenesSection scenes={props.scenes} />
      {props.scene && <GridSection scene={props.scene} onChange={props.onGridChange} />}
      {props.scene && (
        <TokensSection
          scene={props.scene}
          tokens={props.tokens}
          characters={props.characters}
          selectedId={props.selectedTokenId}
          onSelect={props.onSelectToken}
        />
      )}
      <CharactersSection characters={props.characters} onUpdate={props.onUpdateCharacter} />
    </div>
  )
}

// Cenas -----------------------------------------------------------------------

function ScenesSection({ scenes }: { scenes: Scene[] }) {
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)

  async function create() {
    setBusy(true)
    try {
      const map_url = file ? await uploadImage(file, 'maps') : null
      const { data, error } = await supabase
        .from('scenes')
        .insert({ name: name.trim() || 'Nova cena', map_url })
        .select()
        .single()
      if (error) throw error
      await run(supabase.rpc('set_active_scene', { scene: data.id }))
      setName('')
      setFile(null)
    } catch (e) {
      alert((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function changeMap(s: Scene, f: File) {
    try {
      const map_url = await uploadImage(f, 'maps')
      await run(supabase.from('scenes').update({ map_url }).eq('id', s.id))
    } catch (e) {
      alert((e as Error).message)
    }
  }

  return (
    <section className="panel">
      <h3>Cenas</h3>
      <ul className="list">
        {scenes.map((s) => (
          <li key={s.id} className={s.is_active ? 'active' : ''}>
            <span className="grow">{s.name}</span>
            {s.is_active ? (
              <span className="badge">na mesa</span>
            ) : (
              <button className="small" onClick={() => run(supabase.rpc('set_active_scene', { scene: s.id }))}>
                Mostrar
              </button>
            )}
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
      <div className="stack">
        <input placeholder="Nome da nova cena" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="primary" disabled={busy} onClick={create}>
          {busy ? 'Enviando…' : 'Criar e mostrar cena'}
        </button>
      </div>
    </section>
  )
}

// Grid ------------------------------------------------------------------------

function GridSection({ scene, onChange }: { scene: Scene; onChange: (p: Partial<Scene>) => void }) {
  const size = scene.grid_size
  return (
    <section className="panel">
      <h3>Grid</h3>
      <p className="muted small-text">
        Primeiro ajuste o tamanho até as linhas terem o mesmo espaçamento do desenho, depois use o deslocamento para alinhar.
      </p>
      <Slider label="Tamanho da célula" min={10} max={300} step={0.5} value={size} onChange={(v) => onChange({ grid_size: v })} />
      <Slider
        label="Deslocamento X"
        min={0}
        max={size}
        step={0.5}
        value={scene.grid_offset_x}
        onChange={(v) => onChange({ grid_offset_x: v })}
      />
      <Slider
        label="Deslocamento Y"
        min={0}
        max={size}
        step={0.5}
        value={scene.grid_offset_y}
        onChange={(v) => onChange({ grid_offset_y: v })}
      />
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
    </section>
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

// Tokens ----------------------------------------------------------------------

const SIZES = [0.5, 1, 2, 3, 4]

function TokensSection(props: {
  scene: Scene
  tokens: Token[]
  characters: Character[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}) {
  const { scene, tokens, characters, selectedId, onSelect } = props
  const [npcName, setNpcName] = useState('')
  const [npcColor, setNpcColor] = useState('#8b2c2c')
  const [npcSize, setNpcSize] = useState(1)
  const [npcFile, setNpcFile] = useState<File | null>(null)
  const charById = new Map(characters.map((c) => [c.id, c]))
  const onMap = new Set(tokens.map((t) => t.character_id))

  function spot() {
    const n = tokens.length
    return {
      x: scene.grid_offset_x + scene.grid_size * (1 + (n % 8)),
      y: scene.grid_offset_y + scene.grid_size * (1 + Math.floor(n / 8)),
    }
  }

  async function addCharacter(c: Character) {
    await run(supabase.from('tokens').insert({ scene_id: scene.id, character_id: c.id, ...spot() }))
  }

  async function addNpc() {
    try {
      const image_url = npcFile ? await uploadImage(npcFile, 'tokens') : null
      await run(
        supabase.from('tokens').insert({
          scene_id: scene.id,
          label: npcName.trim() || 'NPC',
          color: npcColor,
          size: npcSize,
          image_url,
          ...spot(),
        }),
      )
      setNpcName('')
      setNpcFile(null)
    } catch (e) {
      alert((e as Error).message)
    }
  }

  const missing = characters.filter((c) => !onMap.has(c.id))

  return (
    <section className="panel">
      <h3>Tokens nesta cena</h3>
      {missing.length > 0 && (
        <div className="chips">
          {missing.map((c) => (
            <button key={c.id} className="small" onClick={() => addCharacter(c)}>
              + {c.name}
            </button>
          ))}
        </div>
      )}
      <ul className="list">
        {tokens.map((t) => {
          const c = t.character_id ? charById.get(t.character_id) : null
          return (
            <li key={t.id} className={t.id === selectedId ? 'active' : ''} onClick={() => onSelect(t.id)}>
              <span className="dot" style={{ background: c?.color ?? t.color }} />
              <span className="grow">{c?.name ?? t.label}</span>
              <select
                value={t.size}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => run(supabase.from('tokens').update({ size: Number(e.target.value) }).eq('id', t.id))}
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}×{s}
                  </option>
                ))}
              </select>
              <button
                className="small danger"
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
      <div className="stack">
        <div className="row">
          <input className="grow" placeholder="Nome do NPC / monstro" value={npcName} onChange={(e) => setNpcName(e.target.value)} />
          <input type="color" value={npcColor} onChange={(e) => setNpcColor(e.target.value)} />
          <select value={npcSize} onChange={(e) => setNpcSize(Number(e.target.value))}>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}×{s}
              </option>
            ))}
          </select>
        </div>
        <input type="file" accept="image/*" onChange={(e) => setNpcFile(e.target.files?.[0] ?? null)} />
        <button onClick={addNpc}>Adicionar NPC</button>
      </div>
    </section>
  )
}

// Personagens -----------------------------------------------------------------

function CharactersSection({ characters, onUpdate }: { characters: Character[]; onUpdate: (id: string, p: Partial<Character>) => void }) {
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
    <section className="panel">
      <h3>Personagens</h3>
      <ul className="char-edit">
        {characters.map((c) => (
          <CharacterRow key={c.id} character={c} onUpdate={onUpdate} />
        ))}
      </ul>
      <button onClick={add}>+ Novo personagem</button>
    </section>
  )
}

function CharacterRow({ character: c, onUpdate }: { character: Character; onUpdate: (id: string, p: Partial<Character>) => void }) {
  const [name, setName] = useState(c.name)

  async function setImage(f: File) {
    try {
      onUpdate(c.id, { image_url: await uploadImage(f, 'tokens') })
    } catch (e) {
      alert((e as Error).message)
    }
  }

  return (
    <li>
      <div className="row">
        <Avatar character={c} size={32} />
        <input
          className="grow"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && name !== c.name && onUpdate(c.id, { name: name.trim() })}
        />
        <input type="color" value={c.color} onChange={(e) => onUpdate(c.id, { color: e.target.value })} />
      </div>
      <div className="row">
        <label className="mini">
          PV máx
          <NumberField value={c.hp_max} onCommit={(hp_max) => onUpdate(c.id, { hp_max })} />
        </label>
        <label className="mini">
          PM máx
          <NumberField value={c.mp_max} onCommit={(mp_max) => onUpdate(c.id, { mp_max })} />
        </label>
        <button className="small" title="PV e PM ao máximo" onClick={() => onUpdate(c.id, { hp: c.hp_max, mp: c.mp_max })}>
          Restaurar
        </button>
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
        <span className="grow" />
        <button
          className="small danger"
          onClick={() => confirm(`Apagar ${c.name}?`) && run(supabase.from('characters').delete().eq('id', c.id))}
        >
          Apagar
        </button>
      </div>
    </li>
  )
}

function NumberField({ value, onCommit }: { value: number; onCommit: (v: number) => void }) {
  const [text, setText] = useState(String(value))
  const [prev, setPrev] = useState(value)
  if (prev !== value) {
    setPrev(value)
    setText(String(value))
  }
  return (
    <input
      type="number"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const n = Number(text)
        if (text !== '' && !Number.isNaN(n) && n !== value) onCommit(n)
      }}
    />
  )
}
