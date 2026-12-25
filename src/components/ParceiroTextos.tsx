import { NIVEIS, type Efeitos } from '../lib/parceiros'

const NOMES = { iniciante: 'Iniciante', veterano: 'Veterano', mestre: 'Mestre' }

/** Benefícios de um parceiro, um por nível. Cada nível soma com os anteriores ou os melhora. */
export function EfeitosParceiro({ efeitos, nota }: { efeitos: Efeitos; nota?: string | null }) {
  return (
    <ul className="raca-beneficios">
      {efeitos.sempre && <li>{efeitos.sempre}</li>}
      {NIVEIS.map(
        (n) =>
          efeitos[n] && (
            <li key={n}>
              <strong>{NOMES[n]}.</strong> {efeitos[n]}
            </li>
          ),
      )}
      {nota && <li className="muted">{nota}</li>}
    </ul>
  )
}
