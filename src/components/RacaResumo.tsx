import { beneficiosDe, modificadores, modsTexto, opcoesMarcadas, racaDe, type Raca, type RacaEscolhida } from '../lib/racas'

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
export function RacaResumo({ escolha }: { escolha: RacaEscolhida | undefined }) {
  const raca = racaDe(escolha?.id)
  if (!raca || !escolha) return null
  const opcoes = opcoesMarcadas(raca, escolha).map((o) => o.nome)
  return (
    <details className="raca-resumo">
      <summary>
        <strong>{raca.nome}</strong> <span className="muted">{modsTexto(modificadores(raca, escolha))}</span>
      </summary>
      <p className="muted small-text">Os modificadores já estão nos atributos. Os bônus em perícias você soma na ficha.</p>
      {opcoes.length > 0 && <p>{opcoes.join(' · ')}</p>}
      <Beneficios raca={raca} escolha={escolha} />
      {escolha.notas && <p className="raca-notas">{escolha.notas}</p>}
    </details>
  )
}
