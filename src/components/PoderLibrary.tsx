import { useEffect, useRef, useState } from 'react'
import { CLASSES } from '../lib/classes'
import { TODOS, gastosDaFicha, type ComPM } from '../lib/gastos'
import { fonteTexto } from '../lib/livros'
import type { Sheet } from '../lib/sheet'
import { chave } from '../lib/texto'

type Props = {
  personagem: string
  sheet: Sheet
  /** Nomes que já estão na lista do personagem. */
  jaTem: string[]
  /** Copia para as habilidades do personagem. Devolve a mensagem de erro ou nulo. */
  onAdd: (g: ComPM[]) => Promise<string | null>
  onClose: () => void
}

type Filtro = 'meus' | 'raca' | 'origem' | 'distincao' | 'geral' | (string & {})

/** Janela com tudo que gasta PM nos livros: classe, raça, origem, distinções e poderes. Abre no que o personagem tem. */
export function PoderLibrary({ personagem, sheet, jaTem, onAdd, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const meus = gastosDaFicha(sheet)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<Filtro>(meus.length > 0 ? 'meus' : '')
  const [salvando, setSalvando] = useState(false)
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const termo = chave(busca.trim())
  const nomes = new Set(jaTem.map(chave))
  const tem = (g: ComPM) => nomes.has(chave(g.nome))
  const doFiltro = filtro === 'meus' ? meus : filtro ? TODOS.filter((g) => (g.classe ?? g.grupo) === filtro) : TODOS
  const achados = doFiltro.filter((g) => !termo || chave(`${g.nome} ${g.de} ${g.texto}`).includes(termo))
  const faltam = filtro === 'meus' ? achados.filter((g) => !tem(g)) : []

  async function adicionar(l: ComPM[]) {
    if (salvando) return
    setSalvando(true)
    const erro = await onAdd(l)
    setSalvando(false)
    setAviso(
      erro
        ? { texto: `Não foi possível adicionar: ${erro}`, erro: true }
        : { texto: l.length === 1 ? `${l[0].nome} entrou nas habilidades de ${personagem}.` : `${l.length} habilidades entraram na lista de ${personagem}.`, erro: false },
    )
  }

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal npc-biblioteca magia-biblioteca"
      aria-labelledby="poder-biblioteca-titulo"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
    >
      <header className="hab-modal-topo">
        <h2 id="poder-biblioteca-titulo">Habilidades que gastam PM</h2>
        <button className="small" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="npc-busca magia-filtros">
        <input type="search" value={busca} placeholder="Buscar habilidade" aria-label="Buscar habilidade ou poder" autoFocus onChange={(e) => setBusca(e.target.value)} />
        <select value={filtro} aria-label="De onde vem" onChange={(e) => setFiltro(e.target.value)}>
          {meus.length > 0 && <option value="meus">De {personagem}</option>}
          <option value="">Todas</option>
          <option value="raca">Raças</option>
          <option value="origem">Origens</option>
          <option value="distincao">Distinções</option>
          <option value="geral">Poderes gerais</option>
          <optgroup label="Classes">
            {CLASSES.filter((c) => !c.varianteDe).map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </optgroup>
        </select>
        {faltam.length > 1 && (
          <button className="small primary" disabled={salvando} onClick={() => void adicionar(faltam)}>
            Adicionar as {faltam.length}
          </button>
        )}
      </div>
      <ul className="npc-lista">
        {achados.map((g) => (
          <li key={`${g.de} ${g.id}`}>
            <span className="grow">
              <strong>{g.nome}</strong>
              <span className="muted">{[`${g.custo} PM`, g.de, fonteTexto(g)].join(' · ')}</span>
              <span className="magia-resumo">{g.texto}</span>
            </span>
            {tem(g) ? (
              <span className="badge">Na lista</span>
            ) : (
              <button className="small primary" aria-label={`Adicionar ${g.nome}`} disabled={salvando} onClick={() => void adicionar([g])}>
                Adicionar
              </button>
            )}
          </li>
        ))}
        {achados.length === 0 && <li className="muted">Nenhuma habilidade encontrada.</li>}
      </ul>
      {aviso && (
        <p className={aviso.erro ? 'npc-aviso error' : 'npc-aviso'} role="status">
          {aviso.texto}
        </p>
      )}
    </dialog>
  )
}
