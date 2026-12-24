import { useEffect, useRef, useState } from 'react'
import { danosDe, danosTexto } from '../lib/danos'
import { areaTexto, custoTexto, melhoriasDe, type Habilidade, type Magia } from '../lib/habilidades'
import { chave } from '../lib/texto'
import { useTable } from '../hooks/useTable'
import { SpriteThumb } from './HabilidadesPanel'

type Props = {
  /** Nome de quem é o grimório aberto. */
  personagem: string
  /** Magias que já estão no grimório. */
  grimorio: Habilidade[]
  /** Copia a magia para o grimório. Devolve a mensagem de erro ou nulo. */
  onAdd: (m: Magia) => Promise<string | null>
  /** Tira do grimório (pede confirmação). */
  onRemove: (id: string) => void
  onClose: () => void
}

const CIRCULOS = [1, 2, 3, 4, 5]

/** Janela da biblioteca de magias, igual para todos: buscar, ler e pôr no grimório. Continua aberta para adicionar várias. */
export function MagiaLibrary({ personagem, grimorio, onAdd, onRemove, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Só é lida com a janela aberta: são centenas de magias com a descrição inteira.
  const { rows: magias, loading } = useTable<Magia>('magias', { order: ['name', true] })
  const [busca, setBusca] = useState('')
  const [circulo, setCirculo] = useState(0)
  const [tipo, setTipo] = useState('')
  const [escola, setEscola] = useState('')
  const [aberta, setAberta] = useState<string | null>(null)
  const [salvando, setSalvando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const termo = chave(busca.trim())
  const escolas = [...new Set(magias.flatMap((m) => m.escola ?? []))].sort((a, b) => a.localeCompare(b))
  const achadas = magias
    .filter(
      (m) =>
        (!circulo || m.circulo === circulo) &&
        // Uma magia universal é arcana e divina.
        (!tipo || m.tipo === tipo || m.tipo === 'universal') &&
        (!escola || m.escola === escola) &&
        (!termo || chave(`${m.name} ${m.resumo ?? ''}`).includes(termo)),
    )
    .sort((a, b) => a.circulo - b.circulo || a.name.localeCompare(b.name))

  async function adicionar(m: Magia) {
    if (salvando) return
    setSalvando(m.id)
    const erro = await onAdd(m)
    setSalvando(null)
    setAviso(erro ? { texto: `Não foi possível adicionar: ${erro}`, erro: true } : { texto: `${m.name} entrou no grimório de ${personagem}.`, erro: false })
  }

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal npc-biblioteca magia-biblioteca"
      aria-labelledby="magia-biblioteca-titulo"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
    >
      <header className="hab-modal-topo">
        <h2 id="magia-biblioteca-titulo">Biblioteca de magias ({magias.length})</h2>
        <button className="small" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="npc-busca magia-filtros">
        <input type="search" value={busca} placeholder="Buscar magia" aria-label="Buscar magia" autoFocus onChange={(e) => setBusca(e.target.value)} />
        <select value={circulo} aria-label="Círculo" onChange={(e) => setCirculo(Number(e.target.value))}>
          <option value={0}>Todos os círculos</option>
          {CIRCULOS.map((c) => (
            <option key={c} value={c}>
              {c}º círculo
            </option>
          ))}
        </select>
        <select value={tipo} aria-label="Tipo" onChange={(e) => setTipo(e.target.value)}>
          <option value="">Arcanas e divinas</option>
          <option value="arcana">Arcanas</option>
          <option value="divina">Divinas</option>
        </select>
        {escolas.length > 0 && (
          <select value={escola} aria-label="Escola" onChange={(e) => setEscola(e.target.value)}>
            <option value="">Todas as escolas</option>
            {escolas.map((x) => (
              <option key={x} value={x}>
                {maiuscula(x)}
              </option>
            ))}
          </select>
        )}
      </div>
      <ul className="npc-lista">
        {achadas.map((m) => {
          const minha = grimorio.find((h) => h.magia_id === m.id || chave(h.name) === chave(m.name))
          const inteira = aberta === m.id
          const dados = danosTexto(danosDe(m.expression, m.danos))
          return (
            <li key={m.id}>
              {m.sprite_url ? <SpriteThumb url={m.sprite_url} frames={m.sprite_frames} /> : <span className="hab-thumb" />}
              <span className="grow">
                <button type="button" className="hab-nome" aria-expanded={inteira} title="Ver os detalhes" onClick={() => setAberta(inteira ? null : m.id)}>
                  {m.name}
                </button>
                <span className="muted">{[`${m.circulo}º círculo`, m.tipo, m.escola, `${m.mp_cost} PM`, dados].filter(Boolean).join(' · ')}</span>
                {m.resumo && <span className="magia-resumo">{m.resumo}</span>}
              </span>
              {minha ? (
                <>
                  <span className="badge">No grimório</span>
                  <button className="small danger" aria-label={`Tirar ${m.name} do grimório`} onClick={() => onRemove(minha.id)}>
                    Tirar
                  </button>
                </>
              ) : (
                <button className="small primary" aria-label={`Adicionar ${m.name} ao grimório`} disabled={salvando !== null} onClick={() => void adicionar(m)}>
                  {salvando === m.id ? 'Adicionando…' : 'Adicionar'}
                </button>
              )}
              {inteira && <Detalhes magia={m} />}
            </li>
          )
        })}
        {achadas.length === 0 && (
          <li className="muted">{loading ? 'Carregando…' : magias.length === 0 ? 'A biblioteca está vazia.' : 'Nenhuma magia encontrada com essa busca.'}</li>
        )}
      </ul>
      <p className={aviso?.erro ? 'npc-aviso error' : 'npc-aviso'} role="status">
        {aviso?.texto ?? <span className="muted">As magias adicionadas vão para o grimório de {personagem}.</span>}
      </p>
    </dialog>
  )
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Texto completo de uma magia da biblioteca. */
function Detalhes({ magia: m }: { magia: Magia }) {
  const linhas = [
    ['Execução', m.execucao],
    ['Alcance', m.alcance],
    ['Alvo', m.alvo],
    ['Área', areaTexto(m)],
    ['Duração', m.duracao],
    ['Resistência', m.resistencia],
    ['Fonte', m.fonte],
  ].filter(([, v]) => v)
  const melhorias = melhoriasDe(m)
  return (
    <div className="magia-detalhes">
      {linhas.map(([k, v]) => (
        <span key={k}>
          <strong>{k}:</strong> {v}
        </span>
      ))}
      {m.description && <p className="hab-desc aberta">{m.description}</p>}
      {melhorias.length > 0 && (
        <ul>
          {melhorias.map((x, i) => (
            <li key={i}>
              <strong>{x.nome}</strong> <span className="muted">({custoTexto(x)})</span>
              {x.descricao && <span className="hab-mel-desc">{x.descricao}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
