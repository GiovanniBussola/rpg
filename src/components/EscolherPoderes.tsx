import { useState } from 'react'
import { LIVROS, type Livro } from '../lib/livros'
import { carismaPerdido, poderesTotais, requisitos, treinadas, type Escolhas as Dados } from '../lib/personagem'
import { PODERES, TIPOS, poderDe, type Poder, type PoderEscolhido, type TipoPoder } from '../lib/poderes'
import { chave } from '../lib/texto'
import { Busca, Fonte } from './CriarPartes'

/** Poderes gerais: os escolhidos em cima e, embaixo, a lista por tipo, livro e busca. Pré-requisito que falta só avisa. */
export function EscolherPoderes({ dados, onChange }: { dados: Dados; onChange: (p: PoderEscolhido[]) => void }) {
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState<TipoPoder>('combate')
  const [livro, setLivro] = useState<Livro | ''>('')
  const [soPossiveis, setSoPossiveis] = useState(false)
  const lista = treinadas(dados)
  const totais = poderesTotais(dados)
  const escolhidos = dados.poderes
  const daOrigem = totais.filter((id) => !escolhidos.some((p) => p.id === id))
  const termo = chave(busca.trim())
  // A busca olha todos os tipos; sem ela, só o tipo marcado.
  const achados = PODERES.filter(
    (p) =>
      (termo ? chave(p.nome).includes(termo) : p.tipo === tipo) &&
      (!livro || p.livro === livro) &&
      (!soPossiveis || requisitos(p, dados, lista).every((r) => r.ok !== false)),
  )
  const perda = carismaPerdido(dados)

  const pre = (p: Poder) => {
    const reqs = requisitos(p, dados, lista)
    if (reqs.length === 0) return null
    return (
      <p className="small-text muted">
        Pré-requisitos:{' '}
        {reqs.map((r, i) => (
          <span key={r.texto} className={r.ok === false ? 'criar-falta' : ''}>
            {i > 0 && ', '}
            {r.texto}
            {r.ok === false && ' (falta)'}
          </span>
        ))}
      </p>
    )
  }

  return (
    <div className="criar-poderes">
      {daOrigem.length > 0 && (
        <p>
          <strong>Da origem:</strong> {daOrigem.map((id) => poderDe(id)!.nome).join(', ')}
        </p>
      )}
      {escolhidos.length > 0 && (
        <ul className="criar-poderes-marcados" aria-label="Poderes escolhidos">
          {escolhidos.map((e) => {
            const p = poderDe(e.id)!
            return (
              <li key={e.id}>
                <div className="criar-poder-topo">
                  <strong>{p.nome}</strong> <Fonte de={p} />
                  <button type="button" className="small" aria-label={`Tirar ${p.nome}`} onClick={() => onChange(escolhidos.filter((x) => x.id !== e.id))}>
                    Tirar
                  </button>
                </div>
                {pre(p)}
                {p.pede && (
                  <label className="field">
                    <span>{p.pede}</span>
                    <input value={e.nota ?? ''} maxLength={120} onChange={(ev) => onChange(escolhidos.map((x) => (x.id === e.id ? { ...x, nota: ev.target.value } : x)))} />
                  </label>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {perda > 0 && <p className="criar-falta">Os poderes da Tormenta tiram {perda} de Carisma. Isso ainda não está descontado: ajuste na ficha.</p>}

      <div className="criar-poderes-filtros">
        <Busca valor={busca} rotulo="Buscar poder" onChange={setBusca} />
        <select value={livro} aria-label="Livro dos poderes" onChange={(e) => setLivro(e.target.value as Livro | '')}>
          <option value="">Todos os livros</option>
          {LIVROS.filter((l) => PODERES.some((p) => p.livro === l)).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={soPossiveis} onChange={(e) => setSoPossiveis(e.target.checked)} />
          Só os que cumpro
        </label>
      </div>
      <div className="criar-metodos" role="group" aria-label="Tipo de poder">
        {TIPOS.map((t) => (
          <button key={t.id} type="button" className={`small ${!termo && tipo === t.id ? 'active' : ''}`} aria-pressed={!termo && tipo === t.id} onClick={() => (setTipo(t.id), setBusca(''))}>
            {t.nome}
          </button>
        ))}
      </div>
      <ul className="criar-poderes-lista" aria-label="Poderes gerais">
        {achados.map((p) => {
          const tem = totais.includes(p.id)
          return (
            <li key={p.id}>
              <div className="criar-poder-topo">
                <strong>{p.nome}</strong> <Fonte de={p} />
                <button type="button" className="small" aria-label={`Escolher ${p.nome}`} disabled={tem} onClick={() => onChange([...escolhidos, { id: p.id }])}>
                  {tem ? 'Escolhido' : 'Escolher'}
                </button>
              </div>
              <p>{p.texto}</p>
              {pre(p)}
            </li>
          )
        })}
        {achados.length === 0 && <li className="muted">Nenhum poder com esses filtros.</li>}
      </ul>
    </div>
  )
}
