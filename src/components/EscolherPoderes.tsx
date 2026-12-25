import { useState } from 'react'
import { CLASSES, classeDe } from '../lib/classes'
import { LIVROS, idDe, type Livro } from '../lib/livros'
import { carismaPerdido, classeBasica, habilidadesDaClasse, patamar, poderesDaClasse, poderesGastos, poderesTotais, requisitos, treinadas, type Escolhas as Dados } from '../lib/personagem'
import { RACAS, racaDe } from '../lib/racas'
import { PODERES, TIPOS, ehAumento, ehDaRaca, poderDe, type Poder, type PoderEscolhido, type TipoPoder } from '../lib/poderes'
import { ATRIBUTOS } from '../lib/sheet'
import { chave } from '../lib/texto'
import { Busca, Fonte } from './CriarPartes'

/** Classes com poderes próprios: as variantes usam os da básica. */
const BASICAS = CLASSES.filter((c) => PODERES.some((p) => p.classe === c.id))

/** Poderes de classe e gerais: os escolhidos em cima e, embaixo, a lista por tipo (ou classe), livro e busca. Pré-requisito que falta só avisa. */
export function EscolherPoderes({ dados, onChange }: { dados: Dados; onChange: (p: PoderEscolhido[]) => void }) {
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState<TipoPoder>('classe')
  // Vazio = a do personagem.
  const [outraClasse, setOutraClasse] = useState('')
  const [outraRaca, setOutraRaca] = useState('')
  const [livro, setLivro] = useState<Livro | ''>('')
  const [soPossiveis, setSoPossiveis] = useState(false)
  const lista = treinadas(dados)
  const totais = poderesTotais(dados)
  const escolhidos = dados.poderes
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
  // A busca olha todos os tipos; sem ela, só o tipo marcado.
  const achados = PODERES.filter(
    (p) =>
      (termo ? chave(p.nome).includes(termo) : p.tipo === tipo && (tipo !== 'classe' || p.classe === daClasse) && (tipo !== 'raca' || daRaca === 'todas' || ehDaRaca(p, daRaca))) &&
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

  const deQuem = (p: Poder) => p.classe && <span className="muted small-text">{classeDe(p.classe)!.nome}</span>

  return (
    <div className="criar-poderes">
      {classe && (
        <p role="status">
          Pela classe, no {classe.nivel}º nível: <strong>{poderesDaClasse(classe)}</strong>, de classe, de raça ou gerais. Escolhidos aqui: <strong>{poderesGastos(dados)}</strong>, sem contar os da devoção. Raça e outras habilidades podem dar mais.
        </p>
      )}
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
                  <strong>{p.nome}</strong> {deQuem(p)} <Fonte de={p} />
                  <button type="button" className="small" aria-label={`Tirar ${p.nome}`} onClick={() => onChange(escolhidos.filter((x) => x.id !== e.id))}>
                    Tirar
                  </button>
                </div>
                {pre(p)}
                {ehAumento(p.id) ? (
                  <Aumentos escolhido={e} nivel={classe?.nivel ?? 1} onChange={(atributos) => mudar(e.id, { atributos })} />
                ) : (
                  p.varias && (
                    <label className="field criar-vezes">
                      <span>Quantas vezes</span>
                      <select value={e.vezes ?? 1} onChange={(ev) => mudar(e.id, { vezes: Number(ev.target.value) })}>
                        {Array.from({ length: 19 }, (_, i) => (
                          <option key={i}>{i + 1}</option>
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
        {TIPOS.map((t) => (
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
        {achados.map((p) => {
          const daHabilidade = vemDaClasse(p)
          const tem = totais.includes(p.id) || daHabilidade
          return (
            <li key={p.id}>
              <div className="criar-poder-topo">
                <strong>{p.nome}</strong> {termo && deQuem(p)} <Fonte de={p} />
                <button type="button" className="small" aria-label={`Escolher ${p.nome}`} disabled={tem} onClick={() => onChange([...escolhidos, { id: p.id }])}>
                  {daHabilidade ? 'Já vem da classe' : tem ? 'Escolhido' : 'Escolher'}
                </button>
              </div>
              <p>{p.texto}</p>
              {pre(p)}
            </li>
          )
        })}
        {achados.length === 0 && (termo || tipo !== 'classe' || daClasse) && <li className="muted">Nenhum poder com esses filtros.</li>}
      </ul>
    </div>
  )
}

/** Aumento de Atributo: +1 por vez, cada atributo no máximo uma vez por patamar. */
function Aumentos({ escolhido, nivel, onChange }: { escolhido: PoderEscolhido; nivel: number; onChange: (a: PoderEscolhido['atributos']) => void }) {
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
              <button type="button" className="small" aria-label={`Tirar aumento de ${a.nome}`} disabled={n === 0} onClick={() => por(n - 1)}>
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
