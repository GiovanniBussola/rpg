import { CLASSES, classeDe, classesDe, gruposDaClasse, nivelDe, type ClasseEscolhida } from '../lib/classes'
import { classeBasica, type Escolhas as Dados } from '../lib/personagem'
import { NIVEL_MAX } from '../lib/evolucao'
import { Escolhas, Fonte, Opcao } from './CriarPartes'
import { HabilidadesDaClasse } from './PersonagemResumo'

/** Escolhas que a classe pede no 1º nível dela (caminho, linhagem…). */
export function OpcoesDaClasse({ escolha, onChange }: { escolha: ClasseEscolhida; onChange: (e: ClasseEscolhida) => void }) {
  return gruposDaClasse(classeDe(escolha.id)!, escolha).map((g) => (
    <Escolhas key={g.id} titulo={g.nome} marcadas={escolha.opcoes?.[g.id] ? 1 : 0} quantos={1}>
      {g.opcoes.map((o) => (
        <Opcao key={o.id} on={escolha.opcoes?.[g.id] === o.id} onClick={() => onChange({ ...escolha, opcoes: { ...escolha.opcoes, [g.id]: o.id } })}>
          {o.nome}
        </Opcao>
      ))}
    </Escolhas>
  ))
}

/** Lista das classes que ainda dá para pegar: uma variante conta como a básica. */
export function NovaClasse({ dados, rotulo, valor = '', onChange }: { dados: Pick<Dados, 'classe' | 'multiclasse'>; rotulo: string; valor?: string; onChange: (id: string) => void }) {
  const minhas = classesDe(dados).map((c) => classeBasica(c.id))
  return (
    <select value={valor} aria-label={rotulo} onChange={(e) => e.target.value && onChange(e.target.value)}>
      <option value="">{rotulo}</option>
      {CLASSES.filter((c) => c.id === valor || !minhas.includes(classeBasica(c.id)))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
        .map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome}
          </option>
        ))}
    </select>
  )
}

/** As classes além da primeira, com o nível em cada uma (livro base, p. 35). */
export function Multiclasse({ dados, onChange }: { dados: Dados; onChange: (l: ClasseEscolhida[]) => void }) {
  if (!dados.classe) return null
  const l = dados.multiclasse
  const total = nivelDe(dados)
  const trocar = (nova: ClasseEscolhida) => onChange(l.map((c) => (c.id === nova.id ? nova : c)))
  return (
    <section className="criar-multiclasse" aria-label="Outras classes">
      <h3>Outras classes</h3>
      <p className="muted">
        Multiclasse: cada nível pode ser de uma classe. A nova dá PV de nível seguinte e PM, mas não perícias nem proficiências. <span className="fonte">Livro base, p. 35</span>
      </p>
      {l.map((c) => {
        const classe = classeDe(c.id)!
        return (
          <details key={c.id} className="raca-resumo" open>
            <summary>
              <strong>{classe.nome}</strong> <Fonte de={classe} />
            </summary>
            <div className="row">
              <label className="field criar-nivel">
                <span>Nível de {classe.nome.toLowerCase()}</span>
                <select value={c.nivel} onChange={(e) => trocar({ ...c, nivel: Number(e.target.value) })}>
                  {Array.from({ length: Math.max(c.nivel, NIVEL_MAX - total + c.nivel) }, (_, i) => (
                    <option key={i} value={i + 1}>
                      {i + 1}º
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="small" aria-label={`Tirar ${classe.nome}`} onClick={() => onChange(l.filter((x) => x !== c))}>
                Tirar
              </button>
            </div>
            <OpcoesDaClasse escolha={c} onChange={trocar} />
            <HabilidadesDaClasse classe={classe} escolha={c} proximas={false} />
          </details>
        )
      })}
      {l.length > 0 && (
        <p>
          <strong>Nível de personagem: {total}º.</strong>
        </p>
      )}
      {total < NIVEL_MAX && <NovaClasse dados={dados} rotulo="Adicionar outra classe" onChange={(id) => onChange([...l, { id, nivel: 1 }])} />}
    </section>
  )
}
