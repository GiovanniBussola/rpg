import { classeDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Proficiencia } from '../lib/classes'
import { origemDe, poderesDaOrigem, temUnico, treinosDaOrigem } from '../lib/origens'
import { nomeTreino } from '../lib/personagem'
import { poderDe, quantasVezes, type PoderEscolhido } from '../lib/poderes'
import { ATRIBUTOS, type Sheet } from '../lib/sheet'
import { Fonte } from './CriarPartes'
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

/** Raça, classe, origem e poderes na ficha, recolhidos e só para leitura. */
export function PersonagemResumo({ sheet }: { sheet: Sheet | undefined }) {
  const classe = classeDe(sheet?.classe?.id)
  const origem = origemDe(sheet?.origem?.id)
  const deClasse = (sheet?.poderes ?? []).filter((p) => poderDe(p.id)?.tipo === 'classe')
  const poderes = (sheet?.poderes ?? []).filter((p) => !deClasse.includes(p))
  return (
    <>
      <RacaResumo escolha={sheet?.raca} calculada={Boolean(sheet?.classe)} />
      {classe && sheet?.classe && (
        <details className="raca-resumo">
          <summary>
            <strong>{classe.nome}</strong> <span className="muted">criado no {sheet.classe.nivel}º nível</span> <Fonte de={classe} />
          </summary>
          {sheet.treinadas && sheet.treinadas.length > 0 && <p>Treinado em {sheet.treinadas.map(nomeTreino).join(', ')}.</p>}
          <p>{proficienciasTexto(classe)}</p>
          <HabilidadesDaClasse classe={classe} escolha={sheet.classe} />
          {sheet.classe.notas && <p className="raca-notas">{sheet.classe.notas}</p>}
        </details>
      )}
      {origem && sheet?.origem && (
        <details className="raca-resumo">
          <summary>
            <strong>{origem.nome}</strong> <span className="muted">origem</span> <Fonte de={origem} />
          </summary>
          {treinosDaOrigem(origem, sheet.origem).length > 0 && <p>Treinado em {treinosDaOrigem(origem, sheet.origem).map(nomeTreino).join(', ')}.</p>}
          <ul className="raca-beneficios">
            {temUnico(origem, sheet.origem) && (
              <li>
                <strong>{origem.unico.nome}.</strong> {origem.unico.texto}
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
      {deClasse.length > 0 && (
        <details className="raca-resumo">
          <summary>
            <strong>Poderes de classe</strong> <span className="muted">{deClasse.reduce((s, p) => s + quantasVezes(p), 0)}</span>
          </summary>
          <ListaDePoderes poderes={deClasse} />
        </details>
      )}
      {(poderes.length > 0 || sheet?.divindade) && (
        <details className="raca-resumo">
          <summary>
            <strong>Poderes gerais</strong> <span className="muted">{[poderes.length || '', sheet?.divindade && `devoto ${sheet.divindade === 'Panteão' ? 'do' : 'de'} ${sheet.divindade}`].filter(Boolean).join(' · ')}</span>
          </summary>
          <ListaDePoderes poderes={poderes} />
        </details>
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
