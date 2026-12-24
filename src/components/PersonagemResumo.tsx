import { classeDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Proficiencia } from '../lib/classes'
import { origemDe, poderesDaOrigem, temUnico, treinosDaOrigem } from '../lib/origens'
import { nomeTreino } from '../lib/personagem'
import { poderDe } from '../lib/poderes'
import type { Sheet } from '../lib/sheet'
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
      {!classe.semPoderes && escolha.nivel >= 2 && (
        <p className="small-text">
          Até {escolha.nivel - 1} {escolha.nivel === 2 ? 'poder' : 'poderes'} pela classe, um por nível a partir do 2º. Cada um pode ser um poder geral.
        </p>
      )}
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
  const poderes = sheet?.poderes ?? []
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
      {(poderes.length > 0 || sheet?.divindade) && (
        <details className="raca-resumo">
          <summary>
            <strong>Poderes gerais</strong> <span className="muted">{[poderes.length || '', sheet?.divindade && `devoto ${sheet.divindade === 'Panteão' ? 'do' : 'de'} ${sheet.divindade}`].filter(Boolean).join(' · ')}</span>
          </summary>
          <ul className="raca-beneficios">
            {poderes.map(({ id, nota }) => {
              const p = poderDe(id)
              return (
                p && (
                  <li key={id}>
                    <strong>
                      {p.nome}
                      {nota && ` (${nota})`}.
                    </strong>{' '}
                    {p.texto} <Fonte de={p} />
                  </li>
                )
              )
            })}
          </ul>
        </details>
      )}
    </>
  )
}
