import { classeDe, type Treino } from '../lib/classes'
import { nomeTreino, oficiosPedidos, treinadas, treinamento, type EscolhaPericias, type Escolhas as Dados, type FonteOficio } from '../lib/personagem'
import { PERICIAS } from '../lib/sheet'
import { Escolhas, Opcao } from './CriarPartes'

const TODAS: Treino[] = [...PERICIAS.map((p) => p.id as Treino), 'oficio'].sort((a, b) => nomeTreino(a).localeCompare(nomeTreino(b), 'pt-BR')) as Treino[]

const NOME_FONTE: Record<FonteOficio, string> = {
  fixa: 'Ofício da classe',
  raca: 'Ofício da raça',
  origem: 'Ofício da origem',
  classe: 'Ofício escolhido na classe',
  inteligencia: 'Ofício por Inteligência',
  outras: 'Outros Ofícios',
}

/** Treinamento em perícias: o que vem pronto da classe, da raça e da origem, e o que se escolhe. */
export function EscolherPericias({ dados, onChange }: { dados: Dados; onChange: (p: EscolhaPericias) => void }) {
  const classe = classeDe(dados.classe?.id)
  if (!classe) return <p className="muted">Escolha a classe para ver as perícias.</p>
  const e = dados.pericias
  const t = treinamento(dados)
  const lista = treinadas(dados, t)
  const prontas = [...t.fixas, ...t.raca, ...t.origem]

  /** Botões de uma fonte. Perícia treinada por outra fonte fica desligada. */
  const grupo = (fonte: 'classe' | 'inteligencia' | 'outras', titulo: string, opcoes: Treino[], quantos?: number) => {
    const minhas = t[fonte]
    return (
      <Escolhas titulo={titulo} marcadas={minhas.length} quantos={quantos}>
        {opcoes.map((p) => {
          const on = minhas.includes(p)
          const outra = p !== 'oficio' && !on && lista.includes(p)
          return (
            <Opcao
              key={p}
              on={on}
              disabled={!on && (outra || (quantos !== undefined && minhas.length >= quantos))}
              title={outra ? 'Já é treinado' : undefined}
              onClick={() => onChange({ ...e, [fonte]: on ? minhas.filter((x) => x !== p) : [...minhas, p] })}
            >
              {nomeTreino(p)}
            </Opcao>
          )
        })}
      </Escolhas>
    )
  }

  return (
    <div className="criar-pericias">
      {classe.fixas.map(
        (f, i) =>
          Array.isArray(f) && (
            <Escolhas key={i} titulo="Uma destas" marcadas={e.alternativas[i] && f.includes(e.alternativas[i]) ? 1 : 0} quantos={1}>
              {f.map((p) => (
                <Opcao key={p} on={e.alternativas[i] === p} onClick={() => onChange({ ...e, alternativas: { ...e.alternativas, [i]: p } })}>
                  {nomeTreino(p)}
                </Opcao>
              ))}
            </Escolhas>
          ),
      )}
      {prontas.length > 0 && (
        <p>
          <strong>Já treinadas:</strong> {prontas.map(nomeTreino).join(', ')} <span className="muted">(classe, raça e origem)</span>
        </p>
      )}
      {grupo('classe', `Da lista de ${classe.nome.toLowerCase()}`, classe.lista, t.quantasClasse)}
      {t.trocas > 0 && <p className="muted small-text">Conta {t.trocas} a mais: a origem dava treino no que você já tem.</p>}
      {t.quantasInteligencia > 0 && grupo('inteligencia', 'Por Inteligência, qualquer uma', TODAS, t.quantasInteligencia)}
      <details open={t.outras.length > 0 || undefined}>
        <summary>Outras perícias (treino dado por raça, poder ou habilidade)</summary>
        {grupo('outras', 'Outras perícias', TODAS)}
      </details>
      {oficiosPedidos(t).map((f) => (
        <label key={f} className="field">
          <span>{NOME_FONTE[f]}: qual? {f === 'outras' && '(vários, separados por vírgula)'}</span>
          <input value={e.oficios[f] ?? ''} maxLength={120} placeholder="alquimista, armeiro, cozinheiro…" onChange={(ev) => onChange({ ...e, oficios: { ...e.oficios, [f]: ev.target.value } })} />
        </label>
      ))}
    </div>
  )
}
