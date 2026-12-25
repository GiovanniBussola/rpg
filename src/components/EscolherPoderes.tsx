import { useState } from 'react'
import { CLASSES } from '../lib/classes'
import { LIVROS, idDe, type Livro } from '../lib/livros'
import { carismaPerdido, classeBasica, habilidadesDaClasse, patamar, poderesDaClasse, poderesGastos, poderesTotais, requisitos, treinadas, type Escolhas as Dados, type Requisito } from '../lib/personagem'
import { RACAS, racaDe } from '../lib/racas'
import { PODERES, TIPOS, ehAumento, ehDaRaca, poderDe, type Poder, type PoderEscolhido, type TipoPoder } from '../lib/poderes'
import { ATRIBUTOS } from '../lib/sheet'
import { tipoDe } from '../lib/gastos'
import { chave } from '../lib/texto'
import { Busca, Fonte } from './CriarPartes'

/** Classes com poderes próprios: as variantes usam os da básica. */
const BASICAS = CLASSES.filter((c) => PODERES.some((p) => p.classe === c.id))

type Props = {
  dados: Dados
  onChange: (p: PoderEscolhido[]) => void
  /** O mestre pode dar um poder mesmo sem os requisitos; o jogador, não. */
  mestre: boolean
  /** Ao subir de nível: o que já tinha (fica fora da lista de escolhidos) e quantos o nível dá. */
  subindo?: { antes: PoderEscolhido[]; quantos: number }
}

/** Poderes de classe e gerais: os escolhidos em cima e, embaixo, a lista por tipo (ou classe), livro e busca. Os que não cumprem requisito vêm no fim, apagados. */
export function EscolherPoderes({ dados, onChange, mestre, subindo }: Props) {
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState<TipoPoder | 'todos'>(subindo ? 'todos' : 'classe')
  // Vazio = a do personagem.
  const [outraClasse, setOutraClasse] = useState('')
  const [outraRaca, setOutraRaca] = useState('')
  const [livro, setLivro] = useState<Livro | ''>('')
  const [soPossiveis, setSoPossiveis] = useState(false)
  const lista = treinadas(dados)
  const totais = poderesTotais(dados)
  const escolhidos = dados.poderes
  // Um poder antigo só volta à lista de escolhidos se for pego de novo.
  const [deNovo, setDeNovo] = useState<string[]>([])
  const antigo = (id: string) => subindo?.antes.find((p) => p.id === id)
  const visiveis = escolhidos.filter((p) => !antigo(p.id) || deNovo.includes(p.id))
  const daOrigem = totais.filter((id) => !escolhidos.some((p) => p.id === id))
  const { classe } = dados
  const minha = classeBasica(classe?.id)
  const daClasse = outraClasse || minha
  const raca = racaDe(dados.raca?.id)
  // Vazio = a do personagem; "todas" = sem filtro.
  const daRaca = outraRaca || raca?.id || 'todas'
  const habilidades = habilidadesDaClasse(classe).map(idDe)
  /** Já vem como habilidade da classe (ex.: Alquimista Iniciado do alquimista). */
  const vemDaClasse = (p: Poder) => p.tipo === 'classe' && habilidades.includes(idDe(p.nome))
  const mudar = (id: string, m: Partial<PoderEscolhido>) => onChange(escolhidos.map((x) => (x.id === id ? { ...x, ...m } : x)))
  const termo = chave(busca.trim())
  const doTipo = (p: Poder) =>
    tipo === 'todos'
      ? p.tipo !== 'classe' || p.classe === minha
      : p.tipo === tipo && (tipo !== 'classe' || p.classe === daClasse) && (tipo !== 'raca' || daRaca === 'todas' || ehDaRaca(p, daRaca))
  // A busca olha todos os tipos; sem ela, só o tipo marcado.
  const doFiltro = PODERES.filter(
    (p) =>
      (termo ? chave(p.nome).includes(termo) : doTipo(p)) &&
      (!livro || p.livro === livro),
  ).map((p) => ({ p, reqs: requisitos(p, dados, lista) }))
  const falta = (reqs: Requisito[]) => reqs.filter((r) => r.ok === false).map((r) => r.texto)
  const cumpre = doFiltro.filter((x) => falta(x.reqs).length === 0)
  const achados = soPossiveis ? cumpre : [...cumpre, ...doFiltro.filter((x) => !cumpre.includes(x))]

  /** Escolhe, ou pega mais uma vez um que já tinha. */
  function escolher(p: Poder) {
    const tinha = antigo(p.id)
    if (!tinha) return onChange([...escolhidos, { id: p.id }])
    setDeNovo((l) => [...l, p.id])
    if (!ehAumento(p.id)) mudar(p.id, { vezes: (tinha.vezes ?? 1) + 1 })
  }
  function tirar(id: string) {
    const tinha = antigo(id)
    setDeNovo((l) => l.filter((x) => x !== id))
    onChange(tinha ? escolhidos.map((x) => (x.id === id ? tinha : x)) : escolhidos.filter((x) => x.id !== id))
  }

  const perda = carismaPerdido(dados)

  const pre = (reqs: Requisito[]) => {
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
      {subindo ? (
        <p role="status">
          Este nível dá <strong>{subindo.quantos === 0 ? 'nenhum poder' : subindo.quantos === 1 ? 'um poder' : `${subindo.quantos} poderes`}</strong>. Escolhidos agora:{' '}
          <strong>{poderesGastos(dados) - poderesGastos({ ...dados, poderes: subindo.antes })}</strong>.
        </p>
      ) : classe && (
        <p role="status">
          Pela classe, no {classe.nivel}º nível: <strong>{poderesDaClasse(classe)}</strong>, de classe, de raça ou gerais. Escolhidos aqui: <strong>{poderesGastos(dados)}</strong>, sem contar os da devoção. Raça e outras habilidades podem dar mais.
        </p>
      )}
      {daOrigem.length > 0 && (
        <p>
          <strong>Da origem:</strong> {daOrigem.map((id) => poderDe(id)!.nome).join(', ')}
        </p>
      )}
      {visiveis.length > 0 && (
        <ul className="criar-poderes-marcados" aria-label="Poderes escolhidos">
          {visiveis.map((e) => {
            const p = poderDe(e.id)!
            return (
              <li key={e.id}>
                <div className="criar-poder-topo">
                  <strong>{p.nome}</strong> {p.classe && <span className="muted small-text">{tipoDe(p)}</span>} <Fonte de={p} />
                  <button type="button" className="small" aria-label={`Tirar ${p.nome}`} onClick={() => tirar(e.id)}>
                    Tirar
                  </button>
                </div>
                {pre(requisitos(p, dados, lista))}
                {ehAumento(p.id) ? (
                  <Aumentos escolhido={e} antes={antigo(e.id)} nivel={classe?.nivel ?? 1} onChange={(atributos) => mudar(e.id, { atributos })} />
                ) : (
                  p.varias && (
                    <label className="field criar-vezes">
                      <span>Quantas vezes</span>
                      <select value={e.vezes ?? 1} onChange={(ev) => mudar(e.id, { vezes: Number(ev.target.value) })}>
                        {Array.from({ length: 19 }, (_, i) => i + 1)
                          .filter((n) => n >= (antigo(e.id)?.vezes ?? 1))
                          .map((n) => (
                            <option key={n}>{n}</option>
                          ))}
                      </select>
                    </label>
                  )
                )}
                {p.pede && (
                  <label className="field">
                    <span>{p.pede}</span>
                    {p.opcoes ? (
                      <select value={e.nota ?? ''} onChange={(ev) => mudar(e.id, { nota: ev.target.value })}>
                        <option value="">Escolha</option>
                        {p.opcoes.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input value={e.nota ?? ''} maxLength={120} onChange={(ev) => mudar(e.id, { nota: ev.target.value })} />
                    )}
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
        {[{ id: 'todos', nome: 'Todos' } as const, ...TIPOS].map((t) => (
          <button key={t.id} type="button" className={`small ${!termo && tipo === t.id ? 'active' : ''}`} aria-pressed={!termo && tipo === t.id} onClick={() => (setTipo(t.id), setBusca(''))}>
            {t.id === 'raca' && raca ? `Raça (${raca.nome.toLowerCase()})` : t.nome}
          </button>
        ))}
      </div>
      {!termo && tipo === 'classe' && (
        <label className="field criar-divindade">
          <span>Poderes de</span>
          <select value={daClasse ?? ''} onChange={(e) => setOutraClasse(e.target.value === minha ? '' : e.target.value)}>
            {!minha && <option value="">Escolha a classe</option>}
            {BASICAS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      {!termo && tipo === 'raca' && (
        <label className="field criar-divindade">
          <span>Poderes de</span>
          <select value={daRaca} onChange={(e) => setOutraRaca(e.target.value === raca?.id ? '' : e.target.value)}>
            <option value="todas">Todas as raças</option>
            {RACAS.filter((r) => r.id === raca?.id || PODERES.some((p) => ehDaRaca(p, r.id))).map((r) => (
              <option key={r.id} value={r.id}>
                {r.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      {/* A chave volta a lista ao começo quando o filtro muda. */}
      <ul key={`${tipo} ${daClasse} ${daRaca} ${termo}`} className="criar-poderes-lista" aria-label="Poderes para escolher">
        {achados.map(({ p, reqs }) => {
          const daHabilidade = vemDaClasse(p)
          const repete = Boolean(antigo(p.id)) && !deNovo.includes(p.id) && (ehAumento(p.id) || p.varias)
          const tem = (totais.includes(p.id) || daHabilidade) && !repete
          const faltam = tem ? [] : falta(reqs)
          const barrado = faltam.length > 0
          return (
            <li key={p.id} className={barrado ? 'criar-barrado' : undefined}>
              <div className="criar-poder-topo">
                <strong>{p.nome}</strong> {(termo || tipo === 'todos') && <span className="muted small-text">{tipoDe(p)}</span>} <Fonte de={p} />
                <button type="button" className="small" aria-label={`Escolher ${p.nome}`} disabled={tem || (barrado && !mestre)} onClick={() => escolher(p)}>
                  {daHabilidade ? 'Já vem da classe' : tem ? 'Já tem' : barrado ? (mestre ? 'Escolher mesmo assim' : 'Não cumpre') : repete ? 'Pegar de novo' : 'Escolher'}
                </button>
              </div>
              <p>{p.texto}</p>
              {barrado ? <p className="small-text criar-falta">Não cumpre os requisitos. Falta: {faltam.join('; ')}.</p> : pre(reqs)}
            </li>
          )
        })}
        {achados.length === 0 && (termo || tipo !== 'classe' || daClasse) && <li className="muted">Nenhum poder com esses filtros.</li>}
      </ul>
    </div>
  )
}

/** Aumento de Atributo: +1 por vez, cada atributo no máximo uma vez por patamar. */
function Aumentos({ escolhido, antes, nivel, onChange }: { escolhido: PoderEscolhido; /** O que já tinha: não dá para tirar. */ antes?: PoderEscolhido; nivel: number; onChange: (a: PoderEscolhido['atributos']) => void }) {
  const limite = patamar(nivel)
  const marcados = escolhido.atributos ?? {}
  return (
    <>
      <div className="criar-aumentos">
        {ATRIBUTOS.map((a) => {
          const n = marcados[a.id] ?? 0
          // Zero sai do objeto: a ficha só guarda os que mudaram.
          const por = (v: number) => onChange(Object.fromEntries(Object.entries({ ...marcados, [a.id]: v }).filter(([, x]) => x > 0)))
          return (
            <div key={a.id} className="criar-passo">
              <span>{a.nome}</span>
              <button type="button" className="small" aria-label={`Tirar aumento de ${a.nome}`} disabled={n <= (antes?.atributos?.[a.id] ?? 0)} onClick={() => por(n - 1)}>
                −
              </button>
              <strong>{n > 0 ? `+${n}` : 0}</strong>
              <button type="button" className="small" aria-label={`Aumentar ${a.nome} pelo poder`} disabled={n >= limite} onClick={() => por(n + 1)}>
                +
              </button>
            </div>
          )
        })}
      </div>
      <p className={`small-text ${Object.values(marcados).some((n) => n > limite) ? 'criar-falta' : 'muted'}`}>
        No {nivel}º nível, até {limite} em cada atributo.
      </p>
    </>
  )
}
