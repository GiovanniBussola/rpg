import { CLASSES, classeDe, gruposDaClasse, type Classe, type ClasseEscolhida } from '../lib/classes'
import { Escolhas, Fonte, ListaDetalhe, Opcao } from './CriarPartes'
import { HabilidadesDaClasse, proficienciasTexto } from './PersonagemResumo'

const resumo = (c: Classe) => `PV ${c.pv[0]} +${c.pv[1]}/nível, PM ${c.pm}/nível`

/** Classe, nível e as escolhas do 1º nível. As perícias e os poderes ficam nas seções deles. */
export function EscolherClasse({ escolha, onChange }: { escolha: ClasseEscolhida | null; onChange: (e: ClasseEscolhida) => void }) {
  const classe = classeDe(escolha?.id)
  const base = classeDe(classe?.varianteDe)

  return (
    <ListaDetalhe
      itens={CLASSES}
      marcado={escolha?.id}
      tipo="classe"
      resumo={resumo}
      onMarcar={(c) => onChange({ id: c.id, nivel: escolha?.nivel ?? 1, ...(escolha?.notas ? { notas: escolha.notas } : {}) })}
    >
      {!classe || !escolha ? (
        <p className="muted">Clique numa classe para ver as habilidades.</p>
      ) : (
        <>
          <div>
            <h4 className="criar-raca-nome">{classe.nome}</h4>
            <span className="muted small-text">
              {resumo(classe)}
              {base && ` · variante de ${base.nome.toLowerCase()}`} · <Fonte de={classe} />
            </span>
          </div>
          <label className="field criar-nivel">
            <span>Nível</span>
            <select value={escolha.nivel} onChange={(e) => onChange({ ...escolha, nivel: Number(e.target.value) })}>
              {Array.from({ length: 20 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}º
                </option>
              ))}
            </select>
          </label>
          {gruposDaClasse(classe, escolha).map((g) => (
            <div key={g.id}>
              <Escolhas titulo={g.nome} marcadas={escolha.opcoes?.[g.id] ? 1 : 0} quantos={1}>
                {g.opcoes.map((o) => (
                  <Opcao key={o.id} on={escolha.opcoes?.[g.id] === o.id} onClick={() => onChange({ ...escolha, opcoes: { ...escolha.opcoes, [g.id]: o.id } })}>
                    {o.nome}
                  </Opcao>
                ))}
              </Escolhas>
            </div>
          ))}
          <p className="small-text">{proficienciasTexto(classe)}</p>
          <HabilidadesDaClasse classe={classe} escolha={escolha} />
          <label className="field">
            <span>Outras escolhas da classe (magias, escolas, animal…)</span>
            <textarea rows={2} maxLength={500} value={escolha.notas ?? ''} onChange={(e) => onChange({ ...escolha, notas: e.target.value })} />
          </label>
        </>
      )}
    </ListaDetalhe>
  )
}
