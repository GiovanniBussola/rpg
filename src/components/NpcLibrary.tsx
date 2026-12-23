import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import { chave } from '../lib/texto'
import type { Npc, Token } from '../lib/types'
import { Avatar } from './Avatar'
import { SizeSelect } from './GmPanel'

type LibraryProps = {
  npcs: Npc[]
  /** Tokens da cena aberta, para mostrar quantos de cada NPC já estão nela. */
  tokens: Token[]
  /** Põe um NPC no meio do tabuleiro e devolve o nome do token. Nulo = nenhuma cena aberta. */
  onAdd: ((npc: Npc) => Promise<string | null>) | null
  onClose: () => void
}

/** Janela da biblioteca de NPCs: buscar, criar, editar e pôr na cena. Continua aberta para adicionar vários. */
export function NpcLibrary({ npcs, tokens, onAdd, onClose }: LibraryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [busca, setBusca] = useState('')
  // Janela de NPC aberta por cima: 'novo' cria, um NPC edita.
  const [modal, setModal] = useState<Npc | 'novo' | null>(null)
  const [aviso, setAviso] = useState('')
  const adicionando = useRef(false)

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const termo = chave(busca.trim())
  const achados = npcs.filter((n) => chave(n.name).includes(termo)).sort((a, b) => a.name.localeCompare(b.name))

  async function adicionar(npc: Npc) {
    // Um por vez: o próximo precisa ver o token anterior para numerar e achar a casa livre.
    if (!onAdd || adicionando.current) return
    adicionando.current = true
    const nome = await onAdd(npc)
    adicionando.current = false
    setAviso(nome ? `${nome} entrou no meio do tabuleiro.` : '')
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        className="hab-modal npc-biblioteca"
        aria-labelledby="npc-biblioteca-titulo"
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return
          e.preventDefault()
          onClose()
        }}
      >
        <header className="hab-modal-topo">
          <h2 id="npc-biblioteca-titulo">Biblioteca de NPCs ({npcs.length})</h2>
          <button className="small" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </header>
        <div className="npc-busca">
          <input type="search" value={busca} placeholder="Buscar NPC" aria-label="Buscar NPC" autoFocus onChange={(e) => setBusca(e.target.value)} />
          <button onClick={() => setModal('novo')}>Criar</button>
        </div>
        <ul className="npc-lista">
          {achados.map((n) => {
            const naCena = tokens.filter((t) => t.npc_id === n.id).length
            const dados = [
              n.hp_max !== null && `PV ${n.hp_max}`,
              n.mp_max !== null && `PM ${n.mp_max}`,
              `${n.size}×${n.size}`,
              naCena > 0 && `${naCena} na cena`,
            ]
            return (
              <li key={n.id}>
                <Avatar character={n} size={36} />
                <span className="grow">
                  <strong>{n.name}</strong>
                  <span className="muted">{dados.filter(Boolean).join(' · ')}</span>
                </span>
                <button className="small" aria-label={`Editar ${n.name}`} onClick={() => setModal(n)}>
                  Editar
                </button>
                <button
                  className="small primary"
                  aria-label={`Adicionar na cena: ${n.name}`}
                  title={onAdd ? 'Entra no meio do tabuleiro' : 'Abra uma cena na aba Sessões'}
                  disabled={!onAdd}
                  onClick={() => void adicionar(n)}
                >
                  Adicionar na cena
                </button>
              </li>
            )
          })}
          {achados.length === 0 && (
            <li className="muted">{npcs.length === 0 ? 'Nenhum NPC salvo ainda. Use o botão Criar.' : `Nenhum NPC com “${busca.trim()}”.`}</li>
          )}
        </ul>
        <p className="npc-aviso" role="status">
          {aviso}
        </p>
      </dialog>
      {modal && <NpcModal npc={modal === 'novo' ? null : modal} onClose={() => setModal(null)} />}
    </>
  )
}

/** PV ou PM máximo digitado: vazio = nulo (não é relevante); indefinido = inválido. */
function parseMax(text: string): number | null | undefined {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : undefined
}

/** Janela de criar (sem `npc`) ou editar um NPC da biblioteca. Nada é gravado antes do botão Criar ou Salvar. */
function NpcModal({ npc, onClose }: { npc: Npc | null; onClose: () => void }) {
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
