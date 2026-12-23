import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import type { Npc } from '../lib/types'
import { Avatar } from './Avatar'
import { SizeSelect } from './GmPanel'

const KEY = 'rpg.npcBiblioteca'

/** Biblioteca de NPCs, dentro da box dos NPCs: uma linha por NPC salvo. Clicar abre a edição. */
export function NpcLibrary({ npcs, onEdit }: { npcs: Npc[]; onEdit: (npc: Npc) => void }) {
  const [open, setOpen] = useState(() => localStorage.getItem(KEY) !== 'fechada')

  function toggle() {
    localStorage.setItem(KEY, open ? 'fechada' : 'aberta')
    setOpen(!open)
  }

  return (
    <div className="npc-biblioteca">
      <button className="section-head" onClick={toggle} aria-expanded={open}>
        <span className="chevron">{open ? '▾' : '▸'}</span>
        <h3>Biblioteca ({npcs.length})</h3>
      </button>
      {open && npcs.length === 0 && <p className="muted small-text">Nenhum NPC salvo ainda. Use o botão Criar.</p>}
      {open && npcs.length > 0 && (
        <ul>
          {[...npcs]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((n) => (
              <li key={n.id}>
                <button className="npc-salvo" onClick={() => onEdit(n)} title={`Editar ${n.name}`}>
                  <Avatar character={n} size={22} />
                  <span className="grow">{n.name}</span>
                  <span className="npc-salvo-max">
                    {[n.hp_max !== null && `PV ${n.hp_max}`, n.mp_max !== null && `PM ${n.mp_max}`].filter(Boolean).join(' · ')}
                  </span>
                  <span aria-hidden>✎</span>
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}

/** PV ou PM máximo digitado: vazio = nulo (não é relevante); indefinido = inválido. */
function parseMax(text: string): number | null | undefined {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : undefined
}

/** Janela de criar (sem `npc`) ou editar um NPC da biblioteca. Nada é gravado antes do botão Criar ou Salvar. */
export function NpcModal({ npc, onClose }: { npc: Npc | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(npc?.name ?? '')
  const [color, setColor] = useState(npc?.color ?? '#8b2c2c')
  const [size, setSize] = useState(npc?.size ?? 1)
  const [pv, setPv] = useState(npc?.hp_max?.toString() ?? '')
  const [pm, setPm] = useState(npc?.mp_max?.toString() ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  function chooseFile(f: File | undefined) {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const mudou =
    file !== null ||
    name !== (npc?.name ?? '') ||
    color !== (npc?.color ?? '#8b2c2c') ||
    size !== (npc?.size ?? 1) ||
    pv !== (npc?.hp_max?.toString() ?? '') ||
    pm !== (npc?.mp_max?.toString() ?? '')

  function fechar() {
    if (busy || (mudou && !confirm('Fechar sem salvar as mudanças?'))) return
    onClose()
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('Dê um nome ao NPC.')
    const hp_max = parseMax(pv)
    const mp_max = parseMax(pm)
    if (hp_max === undefined || mp_max === undefined) return setError('PV e PM precisam ser números inteiros de 0 a 9999.')
    setError('')
    setBusy(true)
    try {
      const row = {
        name: name.trim(),
        color,
        size,
        hp_max,
        mp_max,
        ...(file ? { image_url: await uploadImage(file, 'tokens') } : {}),
      }
      const { error } = npc ? await supabase.from('npcs').update(row).eq('id', npc.id) : await supabase.from('npcs').insert(row)
      if (error) throw error
      onClose()
    } catch (err) {
      setError(`Não foi possível salvar: ${(err as Error).message}`)
      setBusy(false)
    }
  }

  async function apagar() {
    if (!npc || !confirm(`Apagar ${npc.name} da biblioteca? Os tokens já colocados continuam nas cenas.`)) return
    setBusy(true)
    const { error } = await supabase.from('npcs').delete().eq('id', npc.id)
    if (!error) return onClose()
    setError(`Não foi possível apagar: ${error.message}`)
    setBusy(false)
  }

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal npc-modal"
      aria-labelledby="npc-modal-titulo"
      onCancel={(e) => {
        // Esc. Fechar a janela de escolher arquivo dispara o mesmo evento, vindo do campo: esse não conta.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        fechar()
      }}
    >
      <form className="hab-form" onSubmit={salvar} noValidate>
        <header className="hab-modal-topo">
          <h2 id="npc-modal-titulo">{npc ? 'Editar NPC' : 'Criar NPC'}</h2>
          <button type="button" className="small" onClick={fechar} aria-label="Fechar">
            ✕
          </button>
        </header>
        <div className="hab-modal-corpo stack">
          <label className="field">
            <span>Nome</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Capanga, Goblin…" autoFocus />
          </label>
          <div className="row">
            <Avatar character={{ name: name || 'NPC', color, image_url: preview ?? npc?.image_url ?? null }} size={48} />
            <label className="small file-btn">
              {preview || npc?.image_url ? 'Trocar imagem' : 'Escolher imagem'}
              <input type="file" accept="image/*" hidden onChange={(e) => chooseFile(e.target.files?.[0])} />
            </label>
            <label className="check" title="Usada quando não há imagem">
              Cor
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
            <label className="check">
              Tamanho
              <SizeSelect value={size} onChange={setSize} />
            </label>
          </div>
          <div className="row">
            <label className="field">
              <span>PV máximo</span>
              <input type="number" min={0} max={9999} step={1} value={pv} onChange={(e) => setPv(e.target.value)} />
            </label>
            <label className="field">
              <span>PM máximo</span>
              <input type="number" min={0} max={9999} step={1} value={pm} onChange={(e) => setPm(e.target.value)} />
            </label>
          </div>
          <p className="muted small-text">PV ou PM vazio não aparece na lista da cena.</p>
          {npc && (
            <p className="muted small-text">
              Nos tokens que já estão nas cenas mudam só o PV e o PM. Nome, imagem, cor e tamanho valem para os próximos.
            </p>
          )}
        </div>
        <footer className="hab-modal-pe">
          {npc && (
            <button type="button" className="danger hab-excluir" disabled={busy} onClick={apagar}>
              Apagar
            </button>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" disabled={busy} onClick={fechar}>
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            {busy ? 'Salvando…' : npc ? 'Salvar' : 'Criar'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
