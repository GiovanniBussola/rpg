import { ORIGENS, beneficiosDaOrigem, origemDe, temUnico, type Origem, type OrigemEscolhida } from '../lib/origens'
import { idDe } from '../lib/livros'
import { beneficiosPorEscolher, nomeTreino } from '../lib/personagem'
import { poderDe } from '../lib/poderes'
import { ATRIBUTOS } from '../lib/sheet'
import { Escolhas, Fonte, ListaDetalhe, Opcao } from './CriarPartes'

const resumo = (o: Origem) => [o.regiao, o.pericias.map(nomeTreino).join(', ')].filter(Boolean).join(' · ')

/** Origem: no livro base, dois benefícios da lista; no Heróis e no Atlas de Arton, o benefício vem inteiro. */
export function EscolherOrigem({ escolha, idade, jaTreinadas, onChange }: { escolha: OrigemEscolhida | null; idade: string; /** Perícias que a classe ou a raça já dá. */ jaTreinadas: string[]; onChange: (e: OrigemEscolhida) => void }) {
  const origem = origemDe(escolha?.id)
  const marcados = escolha?.beneficios ?? []
  const quantos = origem ? beneficiosPorEscolher(origem, idade) : 0

  return (
    <ListaDetalhe itens={ORIGENS} marcado={escolha?.id} tipo="origem" resumo={resumo} onMarcar={(o) => onChange({ id: o.id, ...(escolha?.notas ? { notas: escolha.notas } : {}) })}>
      {!origem || !escolha ? (
        <p className="muted">Clique numa origem para ver os benefícios.</p>
      ) : (
        <>
          <div>
            <h4 className="criar-raca-nome">{origem.nome}</h4>
            <span className="muted small-text">
              {origem.regiao && `Origem regional: ${origem.regiao}, para quem nasceu ou cresceu lá · `}
              <Fonte de={origem} />
            </span>
          </div>
          {origem.atributoLivre && (
            <Escolhas titulo="+1 em" marcadas={escolha.atributo ? 1 : 0} quantos={1}>
              {ATRIBUTOS.map((a) => (
                <Opcao key={a.id} on={escolha.atributo === a.id} onClick={() => onChange({ ...escolha, atributo: a.id })}>
                  {a.nome}
                </Opcao>
              ))}
            </Escolhas>
          )}
          {origem.quantos > 0 && (
            <Escolhas titulo="Benefícios" marcadas={marcados.length} quantos={quantos}>
              {beneficiosDaOrigem(origem).map((b) => {
                const on = marcados.includes(b.id)
                const repetida = b.tipo === 'pericia' && jaTreinadas.includes(b.valor)
                return (
                  <Opcao
                    key={b.id}
                    on={on}
                    disabled={!on && (repetida || marcados.length >= quantos)}
                    title={repetida ? 'Já é treinado pela classe ou pela raça' : undefined}
                    onClick={() => onChange({ ...escolha, beneficios: on ? marcados.filter((x) => x !== b.id) : [...marcados, b.id] })}
                  >
                    {b.tipo === 'pericia' ? nomeTreino(b.valor) : b.valor}
                  </Opcao>
                )
              })}
            </Escolhas>
          )}
          {quantos < origem.quantos && <p className="muted small-text">Adolescente recebe só um benefício de origem.</p>}
          {origem.quantos === 0 && origem.pericias.length > 0 && <p>Treinado em {origem.pericias.map(nomeTreino).join(', ')}.</p>}
          <ul className="raca-beneficios">
            <li>
              <strong>{origem.unico.nome}.</strong> {origem.unico.texto} {!temUnico(origem, escolha) && <span className="muted">(se escolher)</span>}
            </li>
            {origem.poderes.map((nome) => {
              const p = poderDe(idDe(nome))!
              return (
                <li key={p.id}>
                  <strong>{p.nome}.</strong> {p.texto} <Fonte de={p} />
                  {origem.quantos > 0 && !marcados.includes(`g:${p.id}`) && <span className="muted"> (se escolher)</span>}
                </li>
              )
            })}
          </ul>
          {origem.aberto && (origem.quantos === 0 || marcados.includes('aberto')) && <p className="muted small-text">{origem.aberto}: marque em Poderes.</p>}
          <p className="small-text">
            <strong>Itens:</strong> {origem.itens}
          </p>
          <label className="field">
            <span>Outras escolhas da origem (itens, detalhes…)</span>
            <textarea rows={2} maxLength={500} value={escolha.notas ?? ''} onChange={(e) => onChange({ ...escolha, notas: e.target.value })} />
          </label>
        </>
      )}
    </ListaDetalhe>
  )
}
