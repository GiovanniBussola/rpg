import { TIPOS_DANO, type Dano } from '../lib/danos'

type Props = {
  danos: Dano[]
  maxLength: number
  placeholder: string
  /** Texto da opção sem tipo. */
  semTipo: string
  onChange: (danos: Dano[]) => void
}

/** Dados e tipo de dano, uma linha por tipo (Lança Ígnea: 4d6 de perfuração e 4d6 de fogo). */
export function DanosEditor({ danos, maxLength, placeholder, semTipo, onChange }: Props) {
  const linhas = danos.length ? danos : [{ dados: '', tipo: null }]
  const set = (i: number, patch: Partial<Dano>) => onChange(linhas.map((d, j) => (j === i ? { ...d, ...patch } : d)))
  return (
    <div className="danos-editor">
      {linhas.map((d, i) => (
        <div key={i} className="row">
          <input aria-label="Dados" value={d.dados} maxLength={maxLength} placeholder={placeholder} onChange={(e) => set(i, { dados: e.target.value })} />
          <select aria-label="Tipo de dano" value={d.tipo ?? ''} onChange={(e) => set(i, { tipo: e.target.value || null })}>
            <option value="">{semTipo}</option>
            {TIPOS_DANO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {linhas.length > 1 && (
            <button type="button" className="small" title="Tirar estes dados" onClick={() => onChange(linhas.filter((_, j) => j !== i))}>
              ✕
            </button>
          )}
        </div>
      ))}
      {linhas.length < 6 && linhas.every((d) => d.dados.trim()) && (
        <button type="button" className="small" onClick={() => onChange([...linhas, { dados: '', tipo: null }])}>
          + Outro tipo de dano
        </button>
      )}
    </div>
  )
}
