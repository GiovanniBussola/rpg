import { classesDe } from '../lib/classes'
import { DEVOCOES, concedidosDe, devocaoDe, podeSerDevoto, quantosConcedidos, sempreDevota, type Devocao } from '../lib/deuses'
import type { Escolhas as Dados } from '../lib/personagem'
import type { PoderEscolhido } from '../lib/poderes'
import { Escolhas, Fonte, ListaDetalhe, Opcao } from './CriarPartes'

export type EscolhaDevocao = { divindade: string; fundamentalista: boolean; poderes: PoderEscolhido[] }

/** Divindade, crenças, obrigações e poderes concedidos. Quem não pode ser devoto só é avisado: o mestre decide. */
export function EscolherDivindade({ dados, onChange }: { dados: Dados; onChange: (e: EscolhaDevocao) => void }) {
  const { raca, poderes, fundamentalista } = dados
  const classes = classesDe(dados)
  const d = devocaoDe(dados.divindade)
  const obrigada = sempreDevota(classes)
  const quantos = quantosConcedidos(d, classes, fundamentalista)
  const concedidos = d ? concedidosDe(d) : []
  const marcados = concedidos.filter((p) => poderes.some((x) => x.id === p.id))
  const permissao = d && podeSerDevoto(d, raca, classes)

  /** Trocar de deus solta os poderes concedidos que o novo não dá. */
  function marcar(novo: Devocao | null) {
    const saem = concedidos.filter((p) => !novo || !p.deuses?.includes(novo.id)).map((p) => p.id)
    onChange({ divindade: novo?.id ?? '', fundamentalista: Boolean(novo?.dogma) && fundamentalista, poderes: poderes.filter((p) => !saem.includes(p.id)) })
  }

  const resumo = (x: Devocao) => {
    const { ok } = podeSerDevoto(x, raca, classes)
    return ok || !raca || classes.length === 0 ? x.titulo : `${x.titulo} · ${ok === null ? 'com o mestre' : 'não aceita'}`
  }

  return (
    <>
      <p className="muted">
        {obrigada
          ? `${obrigada.nome} é sempre devoto: escolha a quem.`
          : 'Opcional. O devoto segue as obrigações do deus e recebe um poder concedido.'}
      </p>
      {!obrigada && (
        <div className="criar-metodos">
          <Opcao on={!d} onClick={() => marcar(null)}>
            Sem devoção
          </Opcao>
        </div>
      )}
      <ListaDetalhe itens={DEVOCOES} marcado={d?.id} tipo="divindade" resumo={resumo} onMarcar={marcar}>
        {!d || !permissao ? (
          <p className="muted">Clique numa divindade para ver as crenças, as obrigações e os poderes concedidos.</p>
        ) : (
          <>
            <div>
              <h4 className="criar-raca-nome">{d.nome}</h4>
              <span className="muted small-text">
                {d.titulo} · <Fonte de={d} />
              </span>
            </div>
            <p className={permissao.ok ? 'muted small-text' : 'criar-falta'}>
              {permissao.texto}
              {permissao.ok === false && (
                <>
                  {' '}
                  Com Devoções Abertas, se a mesa usar, vale qualquer deus. <span className="fonte">Heróis de Arton, p. 281</span>
                </>
              )}
            </p>
            <SobreDevocao d={d} fundamentalista={fundamentalista} />
            {d.dogma && (
              <label className="check">
                <input type="checkbox" checked={fundamentalista} onChange={(e) => onChange({ divindade: d.id, fundamentalista: e.target.checked, poderes })} />
                <span>
                  Fundamentalista: segue um dogma mais rígido e recebe um poder a mais <span className="fonte">Deuses de Arton, p. 11</span>
                </span>
              </label>
            )}
            {d.status && (
              <p>
                Deus menor, de status divino {d.status}: um só poder concedido, e magias divinas só até o {d.status}º círculo. As classes que teriam dois poderes ganham no lugar {1 + d.status} PM (até o seu nível), já somados.
              </p>
            )}
            {d.ampla ? (
              <p>Não recebe poder concedido: ganha 2 PM por patamar, já somados.{fundamentalista && ' O poder a mais do fundamentalista você marca em Poderes.'}</p>
            ) : (
              <div className="criar-concedidos">
                <Escolhas titulo="Poderes concedidos" marcadas={marcados.length} quantos={quantos}>
                  {concedidos.map((p) => {
                    const on = marcados.includes(p)
                    return (
                      <Opcao
                        key={p.id}
                        on={on}
                        disabled={!on && marcados.length >= quantos}
                        onClick={() => onChange({ divindade: d.id, fundamentalista, poderes: on ? poderes.filter((x) => x.id !== p.id) : [...poderes, { id: p.id }] })}
                      >
                        {p.nome}
                      </Opcao>
                    )
                  })}
                </Escolhas>
                <ul className="raca-beneficios">
                  {concedidos.map((p) => (
                    <li key={p.id}>
                      <strong>{p.nome}.</strong> {p.texto} {p.pre.length > 0 && <span className="muted small-text">Pré-requisitos: {p.pre.join(', ')}.</span>} <Fonte de={p} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </ListaDetalhe>
    </>
  )
}

/** O que o devoto segue, na criação e na ficha. */
export function SobreDevocao({ d, fundamentalista }: { d: Devocao; fundamentalista: boolean }) {
  return (
    <>
      <p>
        <strong>Energia:</strong> {d.energia.toLowerCase()} · <strong>Arma preferida:</strong> {d.arma.toLowerCase()}
        {d.simbolo && (
          <>
            {' '}
            · <strong>Símbolo:</strong> {d.simbolo.toLowerCase()}
          </>
        )}
      </p>
      <p>
        <strong>Crenças.</strong> {d.crencas}
      </p>
      <p>
        <strong>Obrigações e restrições.</strong> {d.obrigacoes}
      </p>
      {fundamentalista && d.dogma && (
        <p>
          <strong>Dogma.</strong> {d.dogma}{!d.ampla && ' Só usa a arma do deus.'} <span className="fonte">Deuses de Arton, p. {d.paginaDogma}</span>
        </p>
      )}
      <p className="muted small-text">
        {fundamentalista
          ? 'Quem descumpre fica sem PM e sem habilidades de classe divina até o dia seguinte. Se repetir na mesma aventura, só recupera com a penitência dada por outro fundamentalista.'
          : 'Quem descumpre fica sem PM até o dia seguinte. Se repetir na mesma aventura, só recupera depois de uma penitência.'}{' '}
        <span className="fonte">{fundamentalista ? 'Deuses de Arton, p. 11' : 'Livro base, p. 96'}</span>
      </p>
    </>
  )
}
