import { METODOS, REGRAS, comRegra, rolar, sobraDePontos, valoresDe, type Geracao, type Regra } from '../lib/atributos'
import { CUSTO, PONTOS, type Mods } from '../lib/racas'
import { ATRIBUTOS } from '../lib/sheet'

const comSinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')
export const semZero = (n: number) => (n < 0 ? `−${-n}` : `${n}`)

/** Atributos por pontos, rolagem ou digitados, com o total já somado à raça, aos poderes e à idade. */
export function EscolherAtributos({ geracao: g, raca, outros, onChange }: { geracao: Geracao; /** Modificadores da raça. */ raca: Mods; /** Dos poderes e da idade. */ outros: Mods; onChange: (g: Geracao) => void }) {
  const base = valoresDe(g)
  const sobra = sobraDePontos(g)
  const regra = REGRAS.find((r) => r.id === g.regra)!
  const mudar = (m: Partial<Geracao>) => onChange({ ...g, ...m })
  const pontuar = (i: number, n: number) => mudar({ pontos: g.pontos.map((v, j) => (j === i ? v + n : v)) })
  const trocar = (i: number, rolagem: number) => mudar({ ordem: g.ordem.map((r, j) => (j === i ? rolagem : r === rolagem ? g.ordem[i] : r)) })
  const rolou = g.regra === 'valkaria' ? g.dados.length > 0 : g.rolagens !== null

  return (
    <>
      <div className="criar-metodos" role="group" aria-label="Como definir os atributos">
        {METODOS.map((m) => (
          <button key={m.id} type="button" className={`small ${g.metodo === m.id ? 'active' : ''}`} aria-pressed={g.metodo === m.id} onClick={() => mudar({ metodo: m.id })}>
            {m.nome}
          </button>
        ))}
        {g.metodo === 'pontos' && (
          <>
            <select value={g.limite} aria-label="Quantos pontos" onChange={(e) => mudar({ limite: Number(e.target.value) })}>
              {PONTOS.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.nome}
                </option>
              ))}
            </select>
            <strong className={sobra < 0 ? 'error' : ''} role="status">
              {sobra < 0 ? `${-sobra} acima do limite` : `${sobra} de ${g.limite} pontos livres`}
            </strong>
          </>
        )}
        {g.metodo === 'rolagem' && (
          <>
            <select value={g.regra} aria-label="Regra da rolagem" onChange={(e) => onChange(comRegra(g, e.target.value as Regra))}>
              {REGRAS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nome}
                </option>
              ))}
            </select>
            {regra.botao && (
              <button type="button" className="rolar" onClick={() => onChange(rolar(g))}>
                {rolou ? 'Rolar de novo' : regra.botao}
              </button>
            )}
          </>
        )}
      </div>
      <p className="muted small-text">
        {g.metodo === 'pontos' && 'Baixar um atributo para −1 devolve 1 ponto. '}
        {g.metodo === 'digitar' && 'Valores já prontos, antes dos modificadores da raça. '}
        {g.metodo === 'rolagem' && `${regra.ajuda} `}
        {g.metodo === 'pontos' && g.limite !== 10 && <span className="fonte">Heróis de Arton, p. 281</span>}
        {g.metodo === 'rolagem' && g.regra !== 'padrao' && <span className="fonte">Heróis de Arton, p. {g.regra === 'classica' || g.regra === 'epica' ? 280 : 281}</span>}
      </p>
      {g.metodo === 'rolagem' && g.dados.length > 0 && (
        <div className="criar-dados" role="group" aria-label="Onde vai cada dado">
          {g.dados.map((d, i) => (
            <label key={i}>
              <strong>{d}</strong>
              <select value={g.onde[i]} aria-label={`Dado ${i + 1}, que deu ${d}`} onChange={(e) => mudar({ onde: g.onde.map((o, j) => (j === i ? Number(e.target.value) : o)) })}>
                <option value={-1}>Escolha</option>
                {ATRIBUTOS.map((a, j) => (
                  <option key={a.id} value={j}>
                    {a.nome}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <div className="criar-atributos">
        {ATRIBUTOS.map((a, i) => {
          const mod = raca[a.id] ?? 0
          const ganho = outros[a.id] ?? 0
          return (
            <div key={a.id} className="criar-atributo">
              <span className="criar-atributo-nome">{a.nome}</span>
              {g.metodo === 'pontos' && (
                <span className="criar-passo">
                  <button type="button" className="small" aria-label={`Diminuir ${a.nome}`} disabled={g.pontos[i] <= -1} onClick={() => pontuar(i, -1)}>
                    −
                  </button>
                  <span>{semZero(g.pontos[i])}</span>
                  <button
                    type="button"
                    className="small"
                    aria-label={`Aumentar ${a.nome}`}
                    disabled={g.pontos[i] >= 4 || CUSTO[g.pontos[i] + 1] - CUSTO[g.pontos[i]] > sobra}
                    onClick={() => pontuar(i, 1)}
                  >
                    +
                  </button>
                </span>
              )}
              {g.metodo === 'rolagem' &&
                (g.regra === 'valkaria' ? (
                  <span className="muted">{base[i] === null ? 'a rolar' : `soma ${8 + g.dados.reduce((s, d, j) => s + (g.onde[j] === i ? d : 0), 0)}`}</span>
                ) : g.rolagens ? (
                  <select value={g.ordem[i]} aria-label={`Valor de ${a.nome}`} onChange={(e) => trocar(i, Number(e.target.value))}>
                    {g.rolagens.map((r, j) => (
                      <option key={j} value={j}>
                        {semZero(r.valor)} {r.soma !== null && `(${g.regra === 'nimb' ? 'dado' : 'soma'} ${r.soma})`}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="muted">a rolar</span>
                ))}
              {g.metodo === 'digitar' && (
                <input type="number" step={1} value={g.digitados[i]} aria-label={a.nome} onChange={(e) => mudar({ digitados: g.digitados.map((v, j) => (j === i ? e.target.value : v)) })} />
              )}
              <span className="muted">
                raça {comSinal(mod)}
                {ganho !== 0 && `, outros ${comSinal(ganho)}`}
              </span>
              <strong title={`${a.nome} final`}>{base[i] === null ? '?' : semZero(base[i]! + mod + ganho)}</strong>
            </div>
          )
        })}
      </div>
    </>
  )
}
