import { useEffect, useRef, useState } from 'react'
import { useCatalogoParceiros } from '../hooks/useCatalogoParceiros'
import { LIVROS, type Livro } from '../lib/livros'
import { acoplavel, resumoParceiro, type Categoria, type NivelParceiro, type Parceiro, type ParceiroAcoplado } from '../lib/parceiros'
import { chave } from '../lib/texto'
import { Busca, Fonte } from './CriarPartes'
import { EfeitosParceiro } from './ParceiroTextos'

const GRUPOS: { nome: string; categorias: Categoria[] }[] = [
  { nome: 'Parceiros', categorias: ['tipo', 'especial', 'engenhomato'] },
  { nome: 'Montarias', categorias: ['montaria'] },
  { nome: 'Familiares e mascotes', categorias: ['familiar', 'mascote'] },
  { nome: 'Capangas e mercenários', categorias: ['capanga', 'mercenario'] },
]

type Props = {
  personagem: string
  raca: string | undefined
  acoplados: ParceiroAcoplado[]
  /** Devolve a mensagem de erro ou nulo. */
  onAdd: (p: Parceiro, nivel: NivelParceiro | null) => Promise<string | null>
  onClose: () => void
}

/** Catálogo de parceiros e montarias dos livros (só o mestre): buscar, ler e acoplar à ficha. */
export function ParceiroLibrary({ personagem, raca, acoplados, onAdd, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { catalogo, estado } = useCatalogoParceiros()
  const [busca, setBusca] = useState('')
  const [grupo, setGrupo] = useState<string | null>(null)
  const [livro, setLivro] = useState<Livro | ''>('')
  const [salvando, setSalvando] = useState(false)
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const termo = chave(busca.trim())
  const categorias = GRUPOS.find((g) => g.nome === grupo)?.categorias
  const achados = catalogo.filter(
    (p) => (!categorias || categorias.includes(p.categoria)) && (!livro || p.livro === livro) && (!termo || chave(`${p.nome} ${resumoParceiro(p)}`).includes(termo)),
  )

  async function acoplar(p: Parceiro, nivel: NivelParceiro | null) {
    if (salvando) return
    setSalvando(true)
    const erro = await onAdd(p, nivel)
    setSalvando(false)
    setAviso(erro ? { texto: `Não foi possível acoplar: ${erro}`, erro: true } : { texto: `${p.nome} está na ficha de ${personagem}.`, erro: false })
  }

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal npc-biblioteca magia-biblioteca"
      aria-labelledby="parceiro-biblioteca-titulo"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
    >
      <header className="hab-modal-topo">
        <h2 id="parceiro-biblioteca-titulo">Parceiros e montarias ({catalogo.length})</h2>
        <button className="small" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="npc-busca magia-filtros">
        <Busca valor={busca} rotulo="Buscar parceiro ou montaria" onChange={setBusca} />
        <select value={livro} aria-label="Livro" onChange={(e) => setLivro(e.target.value as Livro | '')}>
          <option value="">Todos os livros</option>
          {LIVROS.filter((l) => catalogo.some((p) => p.livro === l)).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <div className="criar-metodos" role="group" aria-label="Categoria">
          {[null, ...GRUPOS.map((g) => g.nome)].map((g) => (
            <button key={g ?? 'todos'} type="button" className={`small ${grupo === g ? 'active' : ''}`} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>
              {g ?? 'Todos'}
            </button>
          ))}
        </div>
      </div>
      <ul key={`${grupo} ${livro} ${termo}`} className="npc-lista">
        {achados.map((p) => (
          <Linha key={p.id} parceiro={p} naFicha={acoplados.some((a) => a.parceiro_id === p.id)} ocupado={salvando} onAdd={(n) => void acoplar(p, n)} />
        ))}
        {achados.length === 0 && (
          <li className="muted">{estado === 'carregando' ? 'Carregando…' : estado === 'erro' ? 'Não foi possível ler o catálogo. Saia e entre de novo como mestre.' : 'Nada encontrado com esses filtros.'}</li>
        )}
      </ul>
      <p className={aviso?.erro ? 'npc-aviso error' : 'npc-aviso'} role="status">
        {aviso?.texto ?? (
          <span className="muted">
            {raca === 'manotauro' ? 'Manotauros não se beneficiam de montaria (Bestiário de Arton, p. 113).' : `Só você vê este catálogo. O que for acoplado aparece na ficha de ${personagem}.`}
          </span>
        )}
      </p>
    </dialog>
  )
}

function Linha({ parceiro: p, naFicha, ocupado, onAdd }: { parceiro: Parceiro; naFicha: boolean; ocupado: boolean; onAdd: (n: NivelParceiro | null) => void }) {
  const [aberta, setAberta] = useState(false)
  const [nivel, setNivel] = useState<NivelParceiro | null>(p.niveis[0] ?? null)
  return (
    <li>
      <span className="grow">
        <button type="button" className="hab-nome" aria-expanded={aberta} title="Ver os benefícios" onClick={() => setAberta(!aberta)}>
          {p.nome}
        </button>
        <span className="muted">
          {resumoParceiro(p)} · <Fonte de={p} />
        </span>
      </span>
      {naFicha && <span className="badge">Na ficha</span>}
      {acoplavel(p) ? (
        <>
          {p.niveis.length > 1 ? (
            <select value={nivel ?? ''} aria-label={`Nível de ${p.nome}`} onChange={(e) => setNivel(e.target.value as NivelParceiro)}>
              {p.niveis.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          ) : (
            nivel && <span className="muted small-text">{nivel}</span>
          )}
          <button className="small primary" aria-label={`Acoplar ${p.nome}`} disabled={ocupado} onClick={() => onAdd(nivel)}>
            Acoplar
          </button>
        </>
      ) : (
        <span className="muted small-text">só para o mestre</span>
      )}
      {aberta && (
        <div className="magia-detalhes">
          <EfeitosParceiro efeitos={p.efeitos} nota={p.nota} />
          {p.nota_mestre && (
            <p>
              <strong>Só você vê:</strong> {p.nota_mestre}
            </p>
          )}
        </div>
      )}
    </li>
  )
}
