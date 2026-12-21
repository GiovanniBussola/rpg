import { useRef, useState } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Scene, Slide, SlideLayout, SlideNote } from '../lib/types'
import { SlideView } from './SlideView'

type Rows<T> = { rows: T[]; setRows: (fn: (rs: T[]) => T[]) => void; reload: () => void }

type Props = {
  scene: Scene
  slides: Rows<Slide>
  notes: Rows<SlideNote>
  /** Troca o slide que os jogadores veem (nulo = tela de espera). */
  onShow: (slideId: string | null) => void
}

const LAYOUTS: { id: SlideLayout; label: string }[] = [
  { id: 'cheio', label: 'Imagem de fundo' },
  { id: 'lado', label: 'Imagem ao lado' },
  { id: 'imagem', label: 'Só a imagem' },
]

function fail(e: unknown) {
  alert((e as Error).message ?? String(e))
}

/**
 * Tela do mestre numa cena de apresentação.
 * Esquerda: o slide aberto para ajustes e as anotações (só o mestre vê).
 * Direita: o slide que os jogadores estão vendo.
 * Embaixo: todos os slides; clicar abre à esquerda, "Mostrar" manda para a direita.
 */
export function PresentationView({ scene, slides, notes, onShow }: Props) {
  const list = slides.rows
  const [editId, setEditId] = useState<string | null>(scene.current_slide_id)
  const editing = list.find((s) => s.id === editId) ?? list[0] ?? null
  const editIndex = editing ? list.indexOf(editing) : -1
  const shown = list.find((s) => s.id === scene.current_slide_id) ?? null
  const shownIndex = shown ? list.indexOf(shown) : -1

  // Edições aparecem na hora e vão ao banco após uma pequena pausa na digitação.
  // Os rascunhos (últimos valores editados pelo mestre, o único que edita) ficam por cima do que vem do banco,
  // para que uma leitura do Realtime não apague o que ainda está sendo digitado.
  const timers = useRef<Record<string, number>>({})
  const pending = useRef<Record<string, Partial<Slide>>>({})
  const [drafts, setDrafts] = useState<Record<string, Partial<Slide>>>({})

  function patchSlide(id: string, patch: Partial<Slide>) {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }))
    pending.current[id] = { ...pending.current[id], ...patch }
    window.clearTimeout(timers.current[id])
    timers.current[id] = window.setTimeout(async () => {
      const p = pending.current[id]
      delete pending.current[id]
      const { error } = await supabase.from('slides').update(p).eq('id', id)
      if (error) {
        alert(`Não foi possível salvar o slide: ${error.message}`)
        setDrafts((d) => ({ ...d, [id]: {} }))
        slides.reload()
      }
    }, 400)
  }

  const visible = (s: Slide): Slide => ({ ...s, ...drafts[s.id] })

  const noteTimers = useRef<Record<string, number>>({})
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const noteOf = (id: string) => noteDrafts[id] ?? notes.rows.find((n) => n.slide_id === id)?.notes ?? ''

  function changeNote(id: string, text: string) {
    setNoteDrafts((d) => ({ ...d, [id]: text }))
    window.clearTimeout(noteTimers.current[id])
    noteTimers.current[id] = window.setTimeout(async () => {
      const { error } = await supabase.from('slide_notes').upsert({ slide_id: id, notes: text })
      if (error) alert(`Não foi possível salvar as anotações: ${error.message}`)
    }, 400)
  }

  async function saveOrder(ids: string[]) {
    slides.setRows((rs) => ids.flatMap((id, i) => rs.filter((s) => s.id === id).map((s) => ({ ...s, sort: i }))))
    const changed = ids.filter((id, i) => list.find((s) => s.id === id)?.sort !== i)
    const results = await Promise.all(changed.map((id) => supabase.from('slides').update({ sort: ids.indexOf(id) }).eq('id', id)))
    const err = results.find((r) => r.error)?.error
    if (err) {
      alert(`Não foi possível reordenar: ${err.message}`)
      slides.reload()
    }
  }

  async function addSlide(copyOf?: Slide) {
    const base = copyOf
      ? { title: copyOf.title, body: copyOf.body, image_url: copyOf.image_url, layout: copyOf.layout, bg_color: copyOf.bg_color }
      : {}
    const { data, error } = await supabase
      .from('slides')
      .insert({ ...base, scene_id: scene.id, sort: list.length })
      .select()
      .single()
    if (error) return fail(error)
    const slide = data as Slide
    const ids = list.map((s) => s.id)
    ids.splice(copyOf ? ids.indexOf(copyOf.id) + 1 : ids.length, 0, slide.id)
    slides.setRows((rs) => [...rs, slide])
    setEditId(slide.id)
    if (copyOf) await saveOrder(ids)
    if (!scene.current_slide_id) onShow(slide.id)
  }

  async function removeSlide(s: Slide) {
    if (!confirm(`Apagar o slide ${list.indexOf(s) + 1}${s.title ? ` "${s.title}"` : ''}?`)) return
    const i = list.indexOf(s)
    setEditId(list[i + 1]?.id ?? list[i - 1]?.id ?? null)
    slides.setRows((rs) => rs.filter((x) => x.id !== s.id))
    const { error } = await supabase.from('slides').delete().eq('id', s.id)
    if (error) {
      fail(error)
      slides.reload()
    }
  }

  function move(s: Slide, delta: number) {
    const ids = list.map((x) => x.id)
    const i = ids.indexOf(s.id)
    const j = i + delta
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    saveOrder(ids)
  }

  const [uploading, setUploading] = useState(false)
  async function changeImage(s: Slide, f: File) {
    setUploading(true)
    try {
      patchSlide(s.id, { image_url: await uploadImage(f, 'slides') })
    } catch (e) {
      fail(e)
    } finally {
      setUploading(false)
    }
  }

  function showAt(i: number) {
    const s = list[i]
    if (s) onShow(s.id)
  }

  const e = editing ? visible(editing) : null

  return (
    <div className="pres">
      <div className="pres-panes">
        <section className="pres-pane pres-gm">
          <header className="pres-head">
            <span className="pres-tag gm">Só você vê</span>
            <strong className="grow">{editing ? `Slide ${editIndex + 1} de ${list.length}` : 'Nenhum slide'}</strong>
            <button className="small" disabled={editIndex <= 0} onClick={() => setEditId(list[editIndex - 1].id)} title="Abrir o slide anterior">
              ◀
            </button>
            <button className="small" disabled={editIndex < 0 || editIndex >= list.length - 1} onClick={() => setEditId(list[editIndex + 1].id)} title="Abrir o próximo slide">
              ▶
            </button>
            {e && (
              <button className="small primary" disabled={e.id === scene.current_slide_id} onClick={() => onShow(e.id)}>
                {e.id === scene.current_slide_id ? 'Na tela dos jogadores' : 'Mostrar este slide ▶'}
              </button>
            )}
          </header>
          <div className="pres-stage">
            <SlideView slide={e} empty="Crie um slide abaixo" />
          </div>
          {e && (
            <div className="pres-editor">
              <input placeholder="Título" value={e.title} onChange={(ev) => patchSlide(e.id, { title: ev.target.value })} />
              <textarea placeholder="Texto do slide" rows={3} value={e.body} onChange={(ev) => patchSlide(e.id, { body: ev.target.value })} />
              <div className="row">
                <label className="small file-btn">
                  {uploading ? 'Enviando…' : e.image_url ? 'Trocar imagem' : 'Escolher imagem'}
                  <input type="file" accept="image/*" hidden onChange={(ev) => ev.target.files?.[0] && changeImage(e, ev.target.files[0])} />
                </label>
                {e.image_url && (
                  <button className="small" onClick={() => patchSlide(e.id, { image_url: null })}>
                    Tirar imagem
                  </button>
                )}
                <select className="small" value={e.layout} onChange={(ev) => patchSlide(e.id, { layout: ev.target.value as SlideLayout })} title="Como a imagem aparece">
                  {LAYOUTS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <label className="mini" title="Cor de fundo">
                  Fundo
                  <input type="color" value={e.bg_color} onChange={(ev) => patchSlide(e.id, { bg_color: ev.target.value })} />
                </label>
              </div>
              <textarea
                className="pres-notes"
                placeholder="Anotações (só você vê): falas, segredos, lembretes…"
                rows={3}
                value={noteOf(e.id)}
                onChange={(ev) => changeNote(e.id, ev.target.value)}
              />
              <div className="row">
                <button className="small" disabled={editIndex <= 0} onClick={() => move(editing!, -1)} title="Mover para a esquerda">
                  ← Mover
                </button>
                <button className="small" disabled={editIndex >= list.length - 1} onClick={() => move(editing!, 1)} title="Mover para a direita">
                  Mover →
                </button>
                <button className="small" onClick={() => addSlide(editing!)}>
                  Duplicar
                </button>
                <span className="grow" />
                <button className="small danger" onClick={() => removeSlide(editing!)}>
                  Apagar slide
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="pres-pane pres-players">
          <header className="pres-head">
            <span className="pres-tag players">Os jogadores veem</span>
            <strong className="grow">{shown ? `Slide ${shownIndex + 1} de ${list.length}` : 'Tela de espera'}</strong>
            <button className="small" disabled={shownIndex <= 0} onClick={() => showAt(shownIndex - 1)} title="Mostrar o slide anterior aos jogadores">
              ◀
            </button>
            <button
              className="small"
              disabled={shownIndex >= list.length - 1}
              onClick={() => showAt(shownIndex + 1)}
              title="Mostrar o próximo slide aos jogadores"
            >
              ▶
            </button>
            <button className="small" disabled={!shown} onClick={() => onShow(null)} title="Esconder o slide e mostrar a tela de espera">
              Esconder
            </button>
          </header>
          <div className="pres-stage">
            <SlideView slide={shown ? visible(shown) : null} />
          </div>
          {!scene.is_active && <p className="muted small-text pres-hint">Esta cena ainda não está na mesa: os jogadores verão isto quando você mostrá-la.</p>}
          {shown && noteOf(shown.id) && (
            <div className="pres-shown-notes">
              <h3>Anotações deste slide</h3>
              <p>{noteOf(shown.id)}</p>
            </div>
          )}
        </section>
      </div>

      <div className="pres-strip">
        {list.map((s, i) => (
          <div
            key={s.id}
            className={`pres-thumb ${s.id === editing?.id ? 'editing' : ''} ${s.id === scene.current_slide_id ? 'shown' : ''}`}
            onClick={() => setEditId(s.id)}
            onDoubleClick={() => onShow(s.id)}
            title="Clique para abrir à esquerda; clique duplo para mostrar aos jogadores"
          >
            <div className="pres-thumb-slide">
              <SlideView slide={visible(s)} />
            </div>
            <div className="pres-thumb-foot">
              <span>{i + 1}</span>
              {s.id === scene.current_slide_id ? (
                <span className="badge">jogadores</span>
              ) : (
                <button
                  className="small"
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onShow(s.id)
                  }}
                >
                  Mostrar
                </button>
              )}
            </div>
          </div>
        ))}
        <button className="pres-add" onClick={() => addSlide()}>
          + Novo slide
        </button>
      </div>
    </div>
  )
}
