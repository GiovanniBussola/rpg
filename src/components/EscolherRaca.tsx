import { PODERES, ehDaRaca } from '../lib/poderes'
import { RACAS, livresDe, modsFixos, modsTexto, racaDe, resumoMods, type Grupo, type Mudancas, type Raca, type RacaEscolhida } from '../lib/racas'
import { ATRIBUTOS, type AtributoId } from '../lib/sheet'
import { Escolhas, Fonte, ListaDetalhe, Opcao } from './CriarPartes'
import { Beneficios } from './RacaResumo'

/** Lista de raças à esquerda; à direita, os benefícios e as escolhas da raça marcada. */
export function EscolherRaca({ escolha, onChange }: { escolha: RacaEscolhida | null; onChange: (e: RacaEscolhida) => void }) {
  const raca = racaDe(escolha?.id)
  const livres = raca && escolha ? livresDe(raca, escolha) : undefined
  const poderesDaRaca = raca ? PODERES.filter((p) => ehDaRaca(p, raca.id)) : []

  function marcarOpcao(g: Grupo, id: string) {
    if (!raca || !escolha) return
    const atuais = escolha.opcoes?.[g.id] ?? []
    // Grupo de uma opção só troca; nos outros, e no opcional, marca e desmarca até o limite.
    const novas = atuais.includes(id) && (g.quantos > 1 || g.opcional) ? atuais.filter((x) => x !== id) : g.quantos === 1 ? [id] : [...atuais, id].slice(0, g.ate ?? g.quantos)
    const opcoes = { ...escolha.opcoes, [g.id]: novas }
    // Uma opção pode impedir outras (ex.: golem de gelo não usa fogo): as impedidas saem.
    const impedidas = (raca.grupos ?? []).flatMap((x) => x.opcoes.filter((o) => opcoes[x.id]?.includes(o.id)).flatMap((o) => o.exclui ?? []))
    for (const x of raca.grupos ?? []) if (x.id !== g.id) opcoes[x.id] = (opcoes[x.id] ?? []).filter((o) => !impedidas.includes(o))
    const seguinte: RacaEscolhida = { ...escolha, opcoes }
    const antes = livresDe(raca, escolha)
    const depois = livresDe(raca, seguinte)
    // Mudou a regra dos bônus à escolha (ex.: +2 em um ou +1 em dois): começa de novo.
    if (antes?.quantos !== depois?.quantos || antes?.valor !== depois?.valor) seguinte.livres = []
    onChange(seguinte)
  }

  function marcarLivre(id: AtributoId) {
    if (!escolha || !livres) return
    const atuais = escolha.livres ?? []
    onChange({ ...escolha, livres: atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id].slice(0, livres.quantos) })
  }

  const impedidas = raca && escolha ? (raca.grupos ?? []).flatMap((g) => g.opcoes.filter((o) => escolha.opcoes?.[g.id]?.includes(o.id)).flatMap((o) => o.exclui ?? [])) : []

  return (
    <ListaDetalhe itens={RACAS} marcado={escolha?.id} tipo="raça" resumo={resumoMods} onMarcar={(r) => onChange({ id: r.id, ...(escolha?.notas ? { notas: escolha.notas } : {}) })}>
      {!raca || !escolha ? (
        <p className="muted">Clique numa raça para ver os modificadores e os benefícios.</p>
      ) : (
        <>
          <div>
            <h4 className="criar-raca-nome">{raca.nome}</h4>
            <span className="muted small-text">
              {resumoMods(raca)} · <Fonte de={raca} />
            </span>
          </div>
          {(raca.grupos ?? []).map((g) => {
            const marcadas = escolha.opcoes?.[g.id] ?? []
            return (
              <Escolhas key={g.id} titulo={g.nome} marcadas={marcadas.length} quantos={g.opcional ? undefined : g.quantos}>
                {g.opcoes.map((o) => {
                  const on = marcadas.includes(o.id)
                  return (
                    <Opcao
                      key={o.id}
                      on={on}
                      disabled={impedidas.includes(o.id) || (!on && g.quantos > 1 && marcadas.length >= (g.ate ?? g.quantos))}
                      onClick={() => marcarOpcao(g, o.id)}
                    >
                      {o.nome}
                    </Opcao>
                  )
                })}
              </Escolhas>
            )
          })}
          {livres && (
            <Escolhas titulo={`+${livres.valor} em`} marcadas={escolha.livres?.length ?? 0} quantos={livres.quantos}>
              {ATRIBUTOS.filter((a) => !livres.exceto?.includes(a.id)).map((a) => {
                const on = escolha.livres?.includes(a.id) ?? false
                return (
                  <Opcao key={a.id} on={on} disabled={!on && (escolha.livres?.length ?? 0) >= livres.quantos} onClick={() => marcarLivre(a.id)}>
                    {a.nome}
                  </Opcao>
                )
              })}
            </Escolhas>
          )}
          <RacasAbertas raca={raca} escolha={escolha} onChange={(abertos) => onChange({ ...escolha, abertos })} />
          <Beneficios raca={raca} escolha={escolha} />
          {poderesDaRaca.length > 0 && (
            <details>
              <summary>Poderes de {raca.nome.toLowerCase()} ({poderesDaRaca.length}), para escolher na etapa Poderes</summary>
              <ul className="raca-beneficios">
                {poderesDaRaca.map((p) => (
                  <li key={p.id}>
                    <strong>{p.nome}.</strong> {p.texto} <Fonte de={p} />
                  </li>
                ))}
              </ul>
            </details>
          )}
          <label className="field">
            <span>Outras escolhas da raça (perícias, poder, magia…)</span>
            <textarea rows={2} maxLength={500} value={escolha.notas ?? ''} onChange={(e) => onChange({ ...escolha, notas: e.target.value })} />
          </label>
        </>
      )}
    </ListaDetalhe>
  )
}

/** Raças Abertas: cada modificador fixo pode ir para outro atributo, um por atributo. */
function RacasAbertas({ raca, escolha, onChange }: { raca: Raca; escolha: RacaEscolhida; onChange: (m: Mudancas | undefined) => void }) {
  const fixos = modsFixos(raca, escolha)
  const de = ATRIBUTOS.filter((a) => fixos[a.id])
  if (de.length === 0) return null
  const onde = (a: AtributoId) => escolha.abertos?.[a] ?? a

  function mover(a: AtributoId, para: AtributoId) {
    // Quem já estava lá troca de lugar.
    const m = de.map((x) => [x.id, x.id === a ? para : onde(x.id) === para ? onde(a) : onde(x.id)] as const).filter(([x, y]) => x !== y)
    onChange(m.length > 0 ? Object.fromEntries(m) : undefined)
  }

  return (
    <details open={Boolean(escolha.abertos) || undefined}>
      <summary>Raças Abertas: mudar os modificadores de atributo</summary>
      <p className="muted small-text">
        Regra opcional, com o mestre. <Fonte de={{ livro: 'Heróis de Arton', pagina: 281 }} />
      </p>
      <div className="criar-dados">
        {de.map((a) => (
          <label key={a.id}>
            <strong>{modsTexto({ [a.id]: fixos[a.id] }).split(' ')[1]}</strong>
            <select value={onde(a.id)} aria-label={`Onde fica o modificador de ${a.nome}`} onChange={(e) => mover(a.id, e.target.value as AtributoId)}>
              {ATRIBUTOS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </details>
  )
}
