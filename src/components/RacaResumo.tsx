import { beneficiosDe, modificadores, modsTexto, opcoesMarcadas, racaDe, type Raca, type RacaEscolhida } from '../lib/racas'
import { Fonte } from './CriarPartes'

export function Beneficios({ raca, escolha }: { raca: Raca; escolha: RacaEscolhida }) {
  return (
    <ul className="raca-beneficios">
      {beneficiosDe(raca, escolha).map(([nome, texto]) => (
        <li key={nome}>
          <strong>{nome}.</strong> {texto}
        </li>
      ))}
    </ul>
  )
}

/** Raça do personagem na ficha, recolhida: modificadores, escolhas e benefícios. Só leitura. */
export function RacaResumo({ escolha, calculada }: { escolha: RacaEscolhida | undefined; /** PV, PM e perícias saíram da criação já com os bônus da raça. */ calculada: boolean }) {
  const raca = racaDe(escolha?.id)
  if (!raca || !escolha) return null
  const opcoes = opcoesMarcadas(raca, escolha).map((o) => o.nome)
  return (
    <details className="raca-resumo">
      <summary>
        <strong>{raca.nome}</strong> <span className="muted">{modsTexto(modificadores(raca, escolha))}</span> <Fonte de={raca} />
      </summary>
      <p className="muted small-text">
        Os modificadores já estão nos atributos. {calculada ? 'Os bônus fixos em PV, PM e perícias também já entraram.' : 'Os bônus em perícias você soma na ficha.'}
      </p>
      {opcoes.length > 0 && <p>{opcoes.join(' · ')}</p>}
      <Beneficios raca={raca} escolha={escolha} />
      {escolha.notas && <p className="raca-notas">{escolha.notas}</p>}
    </details>
  )
}
