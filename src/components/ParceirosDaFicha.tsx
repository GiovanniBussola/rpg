import { useEffect, useState } from 'react'
import { useTable } from '../hooks/useTable'
import { NIVEIS, resumoParceiro, type NivelParceiro, type Parceiro, type ParceiroAcoplado } from '../lib/parceiros'
import { supabase } from '../lib/supabase'
import type { Character } from '../lib/types'
import { Fonte } from './CriarPartes'
import { ParceiroLibrary } from './ParceiroLibrary'
import { EfeitosParceiro } from './ParceiroTextos'

/** Parceiros e montarias acoplados à ficha. O jogador só lê; o mestre acopla, muda o nível, dá nome e tira. */
export function ParceirosDaFicha({ character: c, mestre }: { character: Character; mestre: boolean }) {
  const { rows, setRows, reload } = useTable<ParceiroAcoplado>('personagem_parceiros', { eq: ['character_id', c.id] })
  const [aberta, setAberta] = useState(false)
  // Em que níveis cada um existe no catálogo.
  const [niveis, setNiveis] = useState<Record<string, NivelParceiro[]>>({})
  const ids = rows.flatMap((r) => r.parceiro_id ?? []).join(',')

  useEffect(() => {
    if (!mestre || !ids) return
    void supabase
      .from('parceiros')
      .select('id, niveis')
      .in('id', ids.split(','))
      .then(({ data }) => setNiveis(Object.fromEntries((data ?? []).map((p) => [p.id, p.niveis]))))
  }, [mestre, ids])

  async function acoplar(p: Parceiro, nivel: NivelParceiro | null): Promise<string | null> {
    const { error } = await supabase.from('personagem_parceiros').insert({ character_id: c.id, parceiro_id: p.id, nivel })
    if (!error) void reload()
    return error?.message ?? null
  }

  async function mudar(id: string, patch: Partial<ParceiroAcoplado>) {
    const { error } = await supabase.from('personagem_parceiros').update(patch).eq('id', id)
    if (error) alert(`Não foi possível salvar: ${error.message}`)
    void reload()
  }

  async function tirar(r: ParceiroAcoplado) {
    if (!confirm(`Tirar ${r.apelido || r.nome} da ficha de ${c.name}?`)) return
    setRows((rs) => rs.filter((x) => x.id !== r.id))
    const { error } = await supabase.from('personagem_parceiros').delete().eq('id', r.id)
    if (error) alert(`Não foi possível tirar: ${error.message}`)
    void reload()
  }

  if (!mestre && rows.length === 0) return null
  return (
    <section className="parceiros-ficha" aria-label="Parceiros e montarias">
      {mestre && <h4>Parceiros e montarias</h4>}
      {rows.map((r) => (
        <details key={r.id} className="raca-resumo">
          <summary>
            <strong>{r.apelido || r.nome}</strong> <span className="muted">{[r.apelido && r.nome, resumoParceiro(r), r.nivel].filter(Boolean).join(' · ')}</span> <Fonte de={r} />
          </summary>
          {r.motivo && <p className="muted small-text">Veio de {r.motivo}.</p>}
          <EfeitosParceiro efeitos={r.efeitos} nota={r.nota} />
          {mestre ? (
            <div className="parceiro-editar">
              <Texto rotulo="Nome próprio" valor={r.apelido} max={60} onSave={(apelido) => void mudar(r.id, { apelido })} />
              <Texto rotulo="Anotação (o jogador vê)" valor={r.anotacao} max={300} onSave={(anotacao) => void mudar(r.id, { anotacao })} />
              <div className="row">
                {r.parceiro_id && (niveis[r.parceiro_id]?.length ?? 0) > 1 && (
                  <select value={r.nivel ?? ''} aria-label={`Nível de ${r.apelido || r.nome}`} onChange={(e) => void mudar(r.id, { nivel: e.target.value as NivelParceiro })}>
                    {NIVEIS.filter((n) => niveis[r.parceiro_id!].includes(n)).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                )}
                <span className="grow" />
                <button type="button" className="small danger" aria-label={`Tirar ${r.apelido || r.nome}`} onClick={() => void tirar(r)}>
                  Tirar
                </button>
              </div>
            </div>
          ) : (
            r.anotacao && <p className="raca-notas">{r.anotacao}</p>
          )}
        </details>
      ))}
      {mestre && (
        <div>
          <button type="button" className="small" onClick={() => setAberta(true)}>
            + Parceiro ou montaria
          </button>
        </div>
      )}
      {aberta && <ParceiroLibrary personagem={c.name} raca={c.sheet?.raca?.id} acoplados={rows} onAdd={acoplar} onClose={() => setAberta(false)} />}
    </section>
  )
}

/** Campo que grava ao sair dele. */
function Texto({ rotulo, valor, max, onSave }: { rotulo: string; valor: string | null; max: number; onSave: (v: string | null) => void }) {
  const [texto, setTexto] = useState(valor ?? '')
  return (
    <label className="field">
      <span>{rotulo}</span>
      <input value={texto} maxLength={max} onChange={(e) => setTexto(e.target.value)} onBlur={() => texto.trim() !== (valor ?? '') && onSave(texto.trim() || null)} />
    </label>
  )
}
