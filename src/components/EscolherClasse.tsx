import { CLASSES, classeDe, type Classe, type ClasseEscolhida } from '../lib/classes'
import { NIVEL_MAX } from '../lib/evolucao'
import { Fonte, ListaDetalhe } from './CriarPartes'
import { OpcoesDaClasse } from './Multiclasse'
import { HabilidadesDaClasse, proficienciasTexto } from './PersonagemResumo'

const resumo = (c: Classe) => `PV ${c.pv[0]} +${c.pv[1]}/nível, PM ${c.pm}/nível`

/** Classe, nível e as escolhas do 1º nível. As perícias e os poderes ficam nas seções deles. */
export function EscolherClasse({ escolha, outrosNiveis = 0, onChange }: { escolha: ClasseEscolhida | null; /** Níveis nas outras classes. */ outrosNiveis?: number; onChange: (e: ClasseEscolhida) => void }) {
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
            <span>{outrosNiveis > 0 ? `Nível de ${classe.nome.toLowerCase()}` : 'Nível'}</span>
            <select value={escolha.nivel} onChange={(e) => onChange({ ...escolha, nivel: Number(e.target.value) })}>
              {Array.from({ length: Math.max(escolha.nivel, NIVEL_MAX - outrosNiveis) }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}º
                </option>
              ))}
            </select>
          </label>
          <OpcoesDaClasse escolha={escolha} onChange={onChange} />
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
