import { useState } from 'react'
import { COMPLICACOES, IDADES, complicacaoDe, faixaDeAnos, idadeDe, type Complicacao, type Marcada } from '../lib/opcionais'
import { impedimento, type Escolhas as Dados } from '../lib/personagem'
import { modsTexto } from '../lib/racas'
import { chave } from '../lib/texto'
import { Busca, Escolhas, Fonte, Opcao } from './CriarPartes'

type Parte = Pick<Dados, 'idade' | 'complicacoes'>

const daIdade = (m: Marcada) => complicacaoDe(m.id)?.tipo === 'idade'

/** Idade e complicações: regras opcionais, que só o mestre marca. O jogador vê o que tem. */
export function EscolherOpcionais({ dados, mestre, onChange }: { dados: Dados; mestre: boolean; onChange: (e: Parte) => void }) {
  const idade = idadeDe(dados.idade)
  const comuns = dados.complicacoes.filter((m) => !daIdade(m))
  const deIdade = dados.complicacoes.filter(daIdade)
  const mudar = (complicacoes: Marcada[]) => onChange({ idade: dados.idade, complicacoes })
  const lista = (titulo: string, itens: Complicacao[], marcadas: Marcada[], limite: number) => (
    <Lista titulo={titulo} itens={itens} marcadas={marcadas} limite={limite} dados={dados} mestre={mestre} onChange={(l) => mudar([...dados.complicacoes.filter((m) => !marcadas.includes(m)), ...l])} />
  )

  return (
    <div className="criar-poderes">
      <p className="muted">
        Regras opcionais <span className="fonte">Heróis de Arton, p. 282 a 291</span>. {mestre ? 'Sem elas, deixe em Jovem e siga.' : 'Quem marca é o mestre.'}
      </p>
      <Escolhas titulo="Idade">
        {IDADES.map((i) => (
          <Opcao
            key={i.id}
            on={i.id === idade.id}
            disabled={!mestre}
            // As complicações de idade que passam do que a nova faixa pede saem.
            onClick={() => onChange({ idade: i.id, complicacoes: [...comuns, ...deIdade.slice(0, i.complicacoes)] })}
          >
            {i.nome}
          </Opcao>
        ))}
      </Escolhas>
      <p>
        <strong>{faixaDeAnos(idade, dados.raca?.id)}.</strong> {idade.mods && `${modsTexto(idade.mods)}. `}
        {idade.texto} <Fonte de={{ livro: 'Heróis de Arton', pagina: idade.pagina }} />
      </p>
      {idade.complicacoes > 0 && lista('Complicações de idade', COMPLICACOES.filter((c) => c.tipo === 'idade'), deIdade, idade.complicacoes)}
      <h3>Complicação</h3>
      <p>
        No máximo uma, em troca de um poder geral a mais. As de conduta tiram todos os PM até o dia seguinte de quem as desrespeita.
      </p>
      {lista('Complicação', COMPLICACOES.filter((c) => c.tipo !== 'idade' && (!c.classe || !impedimento(c, dados) || comuns.some((m) => m.id === c.id))), comuns, 1)}
    </div>
  )
}

function Lista({ titulo, itens, marcadas, limite, dados, mestre, onChange }: { titulo: string; itens: Complicacao[]; marcadas: Marcada[]; limite: number; dados: Dados; mestre: boolean; onChange: (l: Marcada[]) => void }) {
  const [busca, setBusca] = useState('')
  const termo = chave(busca.trim())
  const outras = itens.filter((c) => !marcadas.some((m) => m.id === c.id) && chave(c.nome).includes(termo))
  const linha = (c: Complicacao) => (
    <>
      <strong>{c.nome}</strong> {c.conduta && <span className="muted small-text">conduta</span>} <Fonte de={c} />
    </>
  )
  return (
    <>
      {marcadas.length > 0 && (
        <ul className="criar-poderes-marcados" aria-label={`${titulo}: escolhidas`}>
          {marcadas.map((m) => {
            const c = complicacaoDe(m.id)!
            const erro = impedimento(c, dados)
            return (
              <li key={m.id}>
                <div className="criar-poder-topo">
                  {linha(c)}
                  {mestre && (
                    <button type="button" className="small" aria-label={`Tirar ${c.nome}`} onClick={() => onChange(marcadas.filter((x) => x !== m))}>
                      Tirar
                    </button>
                  )}
                </div>
                <p>{c.texto}</p>
                {erro && <p className="small-text criar-falta">{erro}</p>}
                {c.pede && (
                  <label className="field">
                    <span>{c.pede}</span>
                    <input value={m.nota ?? ''} maxLength={120} disabled={!mestre} onChange={(e) => onChange(marcadas.map((x) => (x === m ? { ...m, nota: e.target.value } : x)))} />
                  </label>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {mestre && marcadas.length < limite && (
        <>
          {limite > 1 && (
            <p className="criar-falta">
              {titulo}: {marcadas.length} de {limite}
            </p>
          )}
          <Busca valor={busca} rotulo="Buscar complicação" onChange={setBusca} />
          <ul className="criar-poderes-lista" aria-label={`${titulo} para escolher`}>
            {outras.map((c) => {
              const erro = impedimento(c, dados)
              return (
                <li key={c.id} className={erro ? 'criar-barrado' : undefined}>
                  <div className="criar-poder-topo">
                    {linha(c)}
                    <button type="button" className="small" aria-label={`Escolher ${c.nome}`} disabled={Boolean(erro)} onClick={() => onChange([...marcadas, { id: c.id }])}>
                      Escolher
                    </button>
                  </div>
                  <p>{c.texto}</p>
                  {erro && <p className="small-text criar-falta">{erro}</p>}
                </li>
              )
            })}
            {outras.length === 0 && <li className="muted">Nenhuma complicação com “{busca.trim()}”.</li>}
          </ul>
        </>
      )}
    </>
  )
}
