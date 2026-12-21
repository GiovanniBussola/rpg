import { useState, type FormEvent } from 'react'
import { PLAYERS_BUCKET, PLAYER_IMAGE_MAX_BYTES, supabase, uploadImage } from '../lib/supabase'
import { rollExpression } from '../lib/dice'
import { KIND_LABEL, SQUARE_M, formatMeters, metersToSquares } from '../lib/areas'
import {
  EMPTY_HABILIDADE,
  SPRITE_MODE_LABEL,
  areaTexto,
  validarHabilidade,
  type Habilidade,
  type HabilidadeDraft,
  type HabilidadeUse,
  type SpriteMode,
} from '../lib/habilidades'
import { useTable } from '../hooks/useTable'
import type { AreaKind, Character } from '../lib/types'
import { Section } from './Section'

type Props = {
  isGm: boolean
  /** Jogador: só o próprio personagem. Mestre: todos (escolhe na lista). */
  characters: Character[]
  onUpdateCharacter: (id: string, patch: Partial<Character>) => void
  /** Habilidade com área: abre a ferramenta de área com a forma, o tamanho, a imagem e o projétil dela. */
  onArea: (kind: AreaKind, size: number, hab: HabilidadeUse) => void
  /** O mapa atual é de batalha (dá para colocar área). */
  hasMap: boolean
  /** Personagens com token na cena atual (o projétil sai do token). */
  onSceneIds: string[]
}

const AREA_KINDS: AreaKind[] = ['esfera', 'cone', 'linha', 'quadrado']
const SPRITE_MODES: SpriteMode[] = ['quadrado', 'geral']

/** Aba Habilidades: cada jogador vê só as do próprio personagem; o mestre escolhe o personagem. */
export function HabilidadesPanel({ isGm, characters, onUpdateCharacter, onArea, hasMap, onSceneIds }: Props) {
  const [gmCharId, setGmCharId] = useState('')
  const character = (isGm ? characters.find((c) => c.id === gmCharId) ?? characters[0] : characters[0]) ?? null
  const charId = character?.id ?? ''

  const table = useTable<Habilidade>('habilidades', {
    eq: ['character_id', charId],
    order: ['sort', true],
    enabled: Boolean(charId),
  })
  const habilidades = table.rows
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<HabilidadeDraft | null>(null)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const expr = (editing.expression ?? '').replace(/\s+/g, '')
    const draft: HabilidadeDraft = {
      ...editing,
      name: editing.name.trim(),
      description: editing.description?.trim() || null,
      expression: expr || null,
    }
    if (!draft.area_kind) Object.assign(draft, { area_size: null, sprite_url: null, projectile_url: null })
    const msg = validarHabilidade(draft)
    if (msg) return setError(msg)
    setBusy(true)
    setError(null)
    const id = draft.id
    const fields = {
      name: draft.name,
      description: draft.description,
      expression: draft.expression,
      mp_cost: draft.mp_cost,
      color: draft.color,
      area_kind: draft.area_kind,
      area_size: draft.area_size,
      sprite_url: draft.sprite_url,
      sprite_mode: draft.sprite_mode,
      sprite_frames: draft.sprite_frames,
      projectile_url: draft.projectile_url,
    }
    const sort = habilidades.length ? Math.max(...habilidades.map((h) => h.sort)) + 1 : 0
    const { error } = id
      ? await supabase.from('habilidades').update(fields).eq('id', id).eq('character_id', charId)
      : await supabase.from('habilidades').insert({ ...fields, character_id: charId, sort })
    setBusy(false)
    if (error) return setError(`${error.message} (a migração 0012_habilidades.sql foi aplicada?)`)
    setEditing(null)
    table.reload()
  }

  async function remove(h: Habilidade) {
    if (!confirm(`Apagar a habilidade "${h.name}"?`)) return
    table.setRows((rs) => rs.filter((x) => x.id !== h.id))
    const { error } = await supabase.from('habilidades').delete().eq('id', h.id).eq('character_id', charId)
    if (error) setError(error.message)
    table.reload()
  }

  async function use(h: Habilidade) {
    if (!character) return
    setError(null)
    const quem = isGm ? `${character.name} tem` : 'você tem'
    if (h.mp_cost > 0) {
      if (character.mp === null) return setError('Preencha o PM atual (em PV e PM, na aba Mesa) antes de usar uma habilidade que gasta PM.')
      if (character.mp < h.mp_cost) return setError(`PM insuficiente: a habilidade custa ${h.mp_cost} PM e ${quem} ${character.mp}.`)
    }
    let result = null
    if (h.expression) {
      try {
        result = rollExpression(h.expression)
      } catch (e) {
        return setError(`Dados da habilidade: ${(e as Error).message}`)
      }
    }
    if (h.mp_cost > 0 && character.mp !== null) onUpdateCharacter(character.id, { mp: character.mp - h.mp_cost })
    if (result && h.expression) {
      const parts = [h.name]
      if (h.mp_cost > 0) parts.push(`gastou ${h.mp_cost} PM`)
      const { error } = await supabase.from('rolls').insert({
        author: character.name,
        character_id: character.id,
        expression: h.expression,
        label: parts.join(' · '),
        total: result.total,
        detail: result.detail,
        nat: result.nat,
        is_hidden: false,
      })
      if (error) setError(`${h.mp_cost > 0 ? 'O PM foi gasto, mas a' : 'A'} rolagem não foi para o chat: ${error.message}`)
    }
    if (!hasMap || !h.area_kind || !h.area_size) return
    onArea(h.area_kind, h.area_size, {
      name: h.name,
      color: h.color ?? character.color,
      sprite: h.sprite_url ? { url: h.sprite_url, mode: h.sprite_mode, frames: h.sprite_frames } : null,
      projectileUrl: h.projectile_url,
      characterId: character.id,
    })
  }

  if (!character) return null
  const hasToken = onSceneIds.includes(character.id)

  return (
    <Section id="habilidades" title="Habilidades" className="habilidades">
      {isGm && (
        <label className="field">
          <span>Personagem</span>
          <select
            value={charId}
            onChange={(e) => {
              setGmCharId(e.target.value)
              setEditing(null)
              setError(null)
            }}
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {habilidades.length === 0 && !editing && !table.loading && <p className="muted small-text">Nenhuma habilidade ainda.</p>}
      <ul className="spell-list hab-list">
        {habilidades.map((h) => {
          const area = areaTexto(h)
          const semPm = h.mp_cost > 0 && (character.mp === null || character.mp < h.mp_cost)
          const custo = [h.expression && <code key="e">{h.expression}</code>, h.mp_cost > 0 && `${h.mp_cost} PM`].filter(Boolean)
          return (
            <li key={h.id} style={{ borderLeftColor: h.color ?? character.color }}>
              {h.sprite_url && <SpriteThumb url={h.sprite_url} frames={h.sprite_frames} />}
              <div className="spell-info">
                <strong>{h.name}</strong>
                {custo.length > 0 && (
                  <span className="muted">
                    {custo.map((c, i) => (
                      <span key={i}>
                        {i > 0 && ' · '}
                        {c}
                      </span>
                    ))}
                  </span>
                )}
                {area && (
                  <span className="muted">
                    {area}
                    {h.projectile_url && ' · com projétil'}
                  </span>
                )}
                {h.description && <span className="muted">{h.description}</span>}
              </div>
              <div className="hab-actions">
                <button
                  className="small primary"
                  onClick={() => use(h)}
                  title={
                    semPm
                      ? 'PM insuficiente'
                      : [h.expression && `Rola ${h.expression}`, h.mp_cost > 0 && `gasta ${h.mp_cost} PM`, area && 'coloca a área no mapa']
                          .filter(Boolean)
                          .join(', ')
                  }
                >
                  Usar
                </button>
                <button className="small" onClick={() => setEditing({ ...h })}>
                  Editar
                </button>
                <button className="small danger" onClick={() => remove(h)} title="Apagar">
                  ✕
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      {habilidades.some((h) => h.projectile_url) && hasMap && !hasToken && (
        <p className="muted small-text">
          {isGm ? `${character.name} não tem` : 'Seu personagem não tem'} token nesta cena: a área aparece direto, sem projétil.
        </p>
      )}

      {editing ? (
        <HabilidadeForm
          draft={editing}
          busy={busy}
          onChange={setEditing}
          onSubmit={save}
          onCancel={() => {
            setEditing(null)
            setError(null)
          }}
          onError={setError}
        />
      ) : (
        <div className="row hab-foot">
          <button className="small" onClick={() => setEditing({ ...EMPTY_HABILIDADE })}>
            + Nova habilidade
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </Section>
  )
}

/** Primeiro quadro da imagem da área, como miniatura. */
function SpriteThumb({ url, frames }: { url: string; frames: number }) {
  return (
    <span
      className="hab-thumb"
      style={{ backgroundImage: `url("${url}")`, backgroundSize: `${Math.max(1, frames) * 100}% 100%` }}
      aria-hidden
    />
  )
}

function HabilidadeForm({
  draft: d,
  busy,
  onChange,
  onSubmit,
  onCancel,
  onError,
}: {
  draft: HabilidadeDraft
  busy: boolean
  onChange: (d: HabilidadeDraft) => void
  onSubmit: (e: FormEvent) => void
  onCancel: () => void
  onError: (msg: string | null) => void
}) {
  const [meters, setMeters] = useState(() => (d.area_size ? String(d.area_size * SQUARE_M).replace('.', ',') : '6'))
  const [pmText, setPmText] = useState(String(d.mp_cost))
  const [framesText, setFramesText] = useState(String(d.sprite_frames))
  const [uploading, setUploading] = useState<'sprite' | 'projetil' | null>(null)

  function setArea(kind: string) {
    if (!kind) return onChange({ ...d, area_kind: null, area_size: null })
    const m = Number(meters.replace(',', '.'))
    onChange({ ...d, area_kind: kind as AreaKind, area_size: metersToSquares(m > 0 ? m : 6) })
  }

  function setSize(text: string) {
    setMeters(text)
    const m = Number(text.replace(',', '.'))
    if (m > 0) onChange({ ...d, area_size: metersToSquares(m) })
  }

  async function upload(file: File | undefined, which: 'sprite' | 'projetil') {
    if (!file) return
    if (!file.type.startsWith('image/')) return onError('Escolha uma imagem (PNG, JPG, WebP ou GIF).')
    if (file.size > PLAYER_IMAGE_MAX_BYTES) return onError('A imagem pode ter no máximo 5 MB.')
    onError(null)
    setUploading(which)
    try {
      const url = await uploadImage(file, 'habilidades', PLAYERS_BUCKET)
      onChange(which === 'sprite' ? { ...d, sprite_url: url } : { ...d, projectile_url: url })
    } catch (e) {
      onError(`Não foi possível enviar: ${(e as Error).message ?? String(e)} (a migração 0012_habilidades.sql foi aplicada?)`)
    } finally {
      setUploading(null)
    }
  }

  return (
    <form className="hab-form stack" onSubmit={onSubmit}>
      <strong className="small-text">{d.id ? 'Editar habilidade' : 'Nova habilidade'}</strong>
      <label className="field">
        <span>Nome</span>
        <input value={d.name} maxLength={60} onChange={(e) => onChange({ ...d, name: e.target.value })} placeholder="Bola de Fogo" autoFocus />
      </label>
      <label className="field">
        <span>Descrição (opcional)</span>
        <textarea
          rows={2}
          maxLength={300}
          value={d.description ?? ''}
          onChange={(e) => onChange({ ...d, description: e.target.value })}
        />
      </label>
      <div className="row hab-form-row">
        <label className="field grow">
          <span>Dados (opcional)</span>
          <input
            value={d.expression ?? ''}
            maxLength={80}
            onChange={(e) => onChange({ ...d, expression: e.target.value })}
            placeholder="6d6"
          />
        </label>
        <label className="field sit">
          <span>Custo em PM</span>
          <input
            inputMode="numeric"
            value={pmText}
            onChange={(e) => {
              setPmText(e.target.value)
              const n = e.target.value.trim() === '' ? 0 : Number(e.target.value)
              onChange({ ...d, mp_cost: Number.isFinite(n) ? n : NaN })
            }}
          />
        </label>
      </div>
      <div className="row hab-form-row">
        <label className="field grow">
          <span>Área de efeito</span>
          <select value={d.area_kind ?? ''} onChange={(e) => setArea(e.target.value)}>
            <option value="">Nenhuma</option>
            {AREA_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        {d.area_kind && (
          <label className="field sit">
            <span>{d.area_kind === 'esfera' ? 'Raio (m)' : d.area_kind === 'quadrado' ? 'Lado (m)' : 'Tamanho (m)'}</span>
            <input inputMode="decimal" value={meters} onChange={(e) => setSize(e.target.value)} />
          </label>
        )}
      </div>
      {d.area_kind && d.area_size && (
        <>
          <p className="muted small-text">
            {formatMeters(d.area_size * SQUARE_M)} = {d.area_size} {d.area_size === 1 ? 'quadrado' : 'quadrados'}. Ao usar, a ferramenta de
            área abre com esse tamanho e a área sai com a imagem e a cor abaixo.
          </p>
          <div className="row hab-form-row">
            <label className="field">
              <span>Cor</span>
              <input
                type="color"
                value={d.color ?? '#888888'}
                onChange={(e) => onChange({ ...d, color: e.target.value })}
                disabled={!d.color}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={!d.color}
                onChange={(e) => onChange({ ...d, color: e.target.checked ? null : '#f07c1a' })}
              />
              <span>Cor do personagem</span>
            </label>
          </div>

          <fieldset className="hab-sprite">
            <legend>Imagem da área</legend>
            {d.sprite_url ? (
              <div className="row">
                <SpriteThumb url={d.sprite_url} frames={d.sprite_frames} />
                <button type="button" className="small" onClick={() => onChange({ ...d, sprite_url: null })}>
                  Remover
                </button>
              </div>
            ) : (
              <p className="muted small-text">Sem imagem: a área aparece só colorida.</p>
            )}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading !== null} onChange={(e) => {
              upload(e.target.files?.[0], 'sprite')
              e.target.value = ''
            }} />
            {uploading === 'sprite' && <p className="muted small-text">Enviando…</p>}
            <div className="row hab-modes">
              {SPRITE_MODES.map((m) => (
                <label key={m} className="check">
                  <input type="radio" name="sprite_mode" checked={d.sprite_mode === m} onChange={() => onChange({ ...d, sprite_mode: m })} />
                  <span>{SPRITE_MODE_LABEL[m]}</span>
                </label>
              ))}
            </div>
            <p className="muted small-text">
              Por quadrado: a imagem se repete em cada casa (como o fogo da Bola de Fogo). Geral: uma imagem só cobre a área inteira (como
              Consagrar).
            </p>
            <label className="field sit">
              <span>Quadros</span>
              <input
                inputMode="numeric"
                value={framesText}
                onChange={(e) => {
                  setFramesText(e.target.value)
                  const n = e.target.value.trim() === '' ? 1 : Number(e.target.value)
                  onChange({ ...d, sprite_frames: Number.isFinite(n) ? n : NaN })
                }}
              />
            </label>
            <p className="muted small-text">1 = imagem parada. Para animar, use uma faixa com os quadros lado a lado e diga quantos são.</p>
          </fieldset>

          <fieldset className="hab-sprite">
            <legend>Projétil (opcional)</legend>
            {d.projectile_url ? (
              <div className="row">
                <span className="hab-thumb" style={{ backgroundImage: `url("${d.projectile_url}")`, backgroundSize: '900% 100%' }} />
                <button type="button" className="small" onClick={() => onChange({ ...d, projectile_url: null })}>
                  Remover
                </button>
              </div>
            ) : (
              <p className="muted small-text">Sem projétil: a área aparece na hora.</p>
            )}
            <input type="file" accept="image/png,image/webp,image/gif" disabled={uploading !== null} onChange={(e) => {
              upload(e.target.files?.[0], 'projetil')
              e.target.value = ''
            }} />
            {uploading === 'projetil' && <p className="muted small-text">Enviando…</p>}
            <p className="muted small-text">
              Voa do token do personagem até a área. Faixa de 9 quadros quadrados no padrão da Bola de Fogo: ↖ ↑ ↗ ← (vazio) → ↙ ↓ ↘.
            </p>
          </fieldset>
        </>
      )}
      <div className="row">
        <button className="primary small" disabled={busy || uploading !== null}>
          {busy ? 'Salvando…' : 'Salvar'}
        </button>
        <button type="button" className="small" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
