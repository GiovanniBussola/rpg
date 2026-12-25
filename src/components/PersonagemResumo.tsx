import { classeDe, classesDe, nivelDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Proficiencia } from '../lib/classes'
import { origemDe, poderesDaOrigem, temUnico, treinosDaOrigem } from '../lib/origens'
import { nomeTreino } from '../lib/personagem'
import { devocaoDe } from '../lib/deuses'
import { distincaoDe } from '../lib/distincoes'
import { complicacaoDe, idadeDe } from '../lib/opcionais'
import { modsTexto } from '../lib/racas'
import { poderDe, quantasVezes, type PoderEscolhido, type TipoPoder } from '../lib/poderes'
import { ATRIBUTOS, type Sheet } from '../lib/sheet'
import { Fonte } from './CriarPartes'
import { SobreDevocao } from './EscolherDivindade'
import { RacaResumo } from './RacaResumo'

const PROFICIENCIAS: Record<Proficiencia, string> = { marciais: 'armas marciais', pesadas: 'armaduras pesadas', escudos: 'escudos' }

export function proficienciasTexto(c: Classe): string {
  // Todos têm armas simples e armaduras leves, menos o machado de pedra.
  const todas = [...(c.id === 'machado-de-pedra' ? [] : ['armas simples', 'armaduras leves']), ...c.proficiencias.map((p) => PROFICIENCIAS[p])]
  return `Proficiências: ${todas.join(', ')}.`
}

/** Habilidades até o nível escolhido, com as opções marcadas no 1º nível, e as próximas recolhidas. */
export function HabilidadesDaClasse({ classe, escolha, proximas = true }: { classe: Classe; escolha: ClasseEscolhida; proximas?: boolean }) {
  const tem = classe.habilidades.filter((h) => h.nivel <= escolha.nivel)
  const depois = classe.habilidades.filter((h) => h.nivel > escolha.nivel)
  const linhas = (l: Classe['habilidades']) =>
    l.map((h) => (
      <li key={`${h.nivel}-${h.nome}`}>
        <strong>
          {h.nivel}º {h.nome}.
        </strong>{' '}
        {h.texto} <Fonte de={h} />
      </li>
    ))
  return (
    <>
      <ul className="raca-beneficios">
        {opcoesDaClasse(classe, escolha).map((o) => (
          <li key={o.id}>
            <strong>{o.nome}.</strong> {o.texto} <Fonte de={o} />
          </li>
        ))}
        {linhas(tem)}
      </ul>
      {proximas && depois.length > 0 && (
        <details>
          <summary>Nos próximos níveis</summary>
          <ul className="raca-beneficios">{linhas(depois)}</ul>
        </details>
      )}
    </>
  )
}

/** Raça, classes, origem, devoção, distinções, idade e poderes na ficha, recolhidos e só para leitura. */
export function PersonagemResumo({ sheet }: { sheet: Sheet | undefined }) {
  const classes = classesDe(sheet ?? {})
  const idade = idadeDe(sheet?.idade)
  const complicacoes = sheet?.complicacoes ?? []
  const origem = origemDe(sheet?.origem?.id)
  const devocao = devocaoDe(sheet?.divindade)
  const poderes = sheet?.poderes ?? []
  const daDevocao = poderes.filter((p) => devocao && poderDe(p.id)?.deuses?.includes(devocao.id))
  const doTipo = (tipo: TipoPoder) => poderes.filter((p) => poderDe(p.id)?.tipo === tipo)
  const deClasse = doTipo('classe')
  const deRaca = doTipo('raca')
  const deDistincao = doTipo('distincao')
  const gerais = poderes.filter((p) => ![...daDevocao, ...deClasse, ...deRaca, ...deDistincao].includes(p))
  const grupos: [string, PoderEscolhido[]][] = [['Poderes de classe', deClasse], ['Poderes de raça', deRaca], ['Poderes de distinção', deDistincao], ['Poderes gerais', gerais]]
  return (
    <>
      <RacaResumo escolha={sheet?.raca} calculada={Boolean(sheet?.classe)} />
      {classes.map((c, i) => {
        const classe = classeDe(c.id)
        return (
          classe && (
            <details key={c.id} className="raca-resumo">
              <summary>
                <strong>{classe.nome}</strong> <span className="muted">{classes.length > 1 ? `${c.nivel} de ${nivelDe(sheet!)} níveis` : `${c.nivel}º nível`}</span> <Fonte de={classe} />
              </summary>
              {/* Só a classe do 1º nível dá perícias e proficiências. */}
              {i === 0 && sheet?.treinadas && sheet.treinadas.length > 0 && <p>Treinado em {sheet.treinadas.map(nomeTreino).join(', ')}.</p>}
              {i === 0 && <p>{proficienciasTexto(classe)}</p>}
              <HabilidadesDaClasse classe={classe} escolha={c} />
              {c.notas && <p className="raca-notas">{c.notas}</p>}
            </details>
          )
        )
      })}
      {origem && sheet?.origem && (
        <details className="raca-resumo">
          <summary>
            <strong>{origem.nome}</strong> <span className="muted">{origem.regiao ?? 'origem'}</span> <Fonte de={origem} />
          </summary>
          {treinosDaOrigem(origem, sheet.origem).length > 0 && <p>Treinado em {treinosDaOrigem(origem, sheet.origem).map(nomeTreino).join(', ')}.</p>}
          <ul className="raca-beneficios">
            {temUnico(origem, sheet.origem) && (
              <li>
                <strong>{origem.unico.nome}.</strong> {origem.unico.texto}
                {sheet.origem.atributo && ` Foi em ${ATRIBUTOS.find((a) => a.id === sheet.origem!.atributo)?.nome}.`}
              </li>
            )}
            {poderesDaOrigem(origem, sheet.origem).map((id) => {
              const p = poderDe(id)!
              return (
                <li key={id}>
                  <strong>{p.nome}.</strong> {p.texto} <Fonte de={p} />
                </li>
              )
            })}
          </ul>
          <p>Itens: {origem.itens}</p>
          {sheet.origem.notas && <p className="raca-notas">{sheet.origem.notas}</p>}
        </details>
      )}
      {devocao && (
        <details className="raca-resumo">
          <summary>
            <strong>{devocao.nome}</strong> <span className="muted">{sheet?.fundamentalista ? 'devoção, fundamentalista' : 'devoção'}</span> <Fonte de={devocao} />
          </summary>
          <SobreDevocao d={devocao} fundamentalista={Boolean(sheet?.fundamentalista)} />
          <ListaDePoderes poderes={daDevocao} />
        </details>
      )}
      {(idade.id || complicacoes.length > 0) && (
        <details className="raca-resumo">
          <summary>
            <strong>{idade.id ? idade.nome : complicacoes.length > 1 ? 'Complicações' : 'Complicação'}</strong>{' '}
            <span className="muted">{idade.id && complicacoes.length > 0 ? `${complicacoes.length} ${complicacoes.length > 1 ? 'complicações' : 'complicação'}` : idade.id ? 'idade' : complicacoes.length}</span>
          </summary>
          {idade.id && (
            <p>
              {idade.mods && `${modsTexto(idade.mods)}, já nos atributos. `}
              {idade.texto} <Fonte de={{ livro: 'Heróis de Arton', pagina: idade.pagina }} />
            </p>
          )}
          <ul className="raca-beneficios">
            {complicacoes.map((m) => {
              const c = complicacaoDe(m.id)
              return (
                c && (
                  <li key={m.id}>
                    <strong>
                      {c.nome}
                      {m.nota && ` (${m.nota})`}.
                    </strong>{' '}
                    {c.texto} {c.conduta && 'Desrespeitar tira todos os PM até o dia seguinte. '}
                    <Fonte de={c} />
                  </li>
                )
              )
            })}
          </ul>
        </details>
      )}
      {(sheet?.distincoes ?? []).map((m) => {
        const d = distincaoDe(m.id)
        return (
          d && (
            <details key={m.id} className="raca-resumo">
              <summary>
                <strong>{d.nome}</strong> <span className="muted">distinção</span> <Fonte de={d} />
              </summary>
              <ul className="raca-beneficios">
                <li>
                  <strong>
                    {d.marca[0]}
                    {m.nota && ` (${m.nota})`}.
                  </strong>{' '}
                  {d.marca[1]} <Fonte de={{ livro: d.livro, pagina: d.paginaMarca }} />
                </li>
              </ul>
            </details>
          )
        )
      })}
      {grupos.map(
        ([nome, l]) =>
          l.length > 0 && (
            <details key={nome} className="raca-resumo">
              <summary>
                <strong>{nome}</strong> <span className="muted">{l.reduce((s, p) => s + quantasVezes(p), 0)}</span>
              </summary>
              <ListaDePoderes poderes={l} />
            </details>
          ),
      )}
    </>
  )
}

function ListaDePoderes({ poderes }: { poderes: PoderEscolhido[] }) {
  return (
    <ul className="raca-beneficios">
      {poderes.map(({ id, nota, vezes, atributos }) => {
        const p = poderDe(id)
        const onde = atributos && ATRIBUTOS.filter((a) => atributos[a.id]).map((a) => `${a.nome} +${atributos[a.id]}`).join(', ')
        const detalhe = [vezes && `${vezes} vezes`, onde, nota].filter(Boolean).join(': ')
        return (
          p && (
            <li key={id}>
              <strong>
                {p.nome}
                {detalhe && ` (${detalhe})`}.
              </strong>{' '}
              {p.texto} <Fonte de={p} />
            </li>
          )
        )
      })}
    </ul>
  )
}
