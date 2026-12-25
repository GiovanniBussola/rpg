import { useCatalogoParceiros } from '../hooks/useCatalogoParceiros'
import { ateONivel, CATEGORIAS, ganhosDeParceiro, opcoesDoGanho, type Categoria, type EscolhaParceiros, type Parceiro } from '../lib/parceiros'
import type { Escolhas as Dados } from '../lib/personagem'
import { Fonte } from './CriarPartes'
import { EfeitosParceiro } from './ParceiroTextos'

type Props = {
  dados: Dados
  escolha: EscolhaParceiros
  onChange: (e: EscolhaParceiros) => void
  catalogo: Parceiro[]
  estado: ReturnType<typeof useCatalogoParceiros>['estado']
}

/** Seção da criação: aparece só quando raça, classe, origem ou poder dá um parceiro ou montaria, e só com o que cada um permite. */
export function EscolherParceiros({ dados, escolha, onChange, catalogo, estado }: Props) {
  const ganhos = ganhosDeParceiro(dados)
  if (ganhos.length === 0) return null
  return (
    <>
      <h3>Parceiros e montarias</h3>
      {estado !== 'pronto' ? (
        <p className="muted">{estado === 'carregando' ? 'Carregando…' : 'Não foi possível ler o catálogo. Dá para acoplar depois, na ficha.'}</p>
      ) : (
        <ul className="criar-poderes-marcados">
          {ganhos.map((g) => {
            const opcoes = opcoesDoGanho(g, catalogo)
            const p = opcoes.find((x) => x.id === (escolha[g.chave] ?? g.sugestao))
            return (
              <li key={g.chave}>
                <label className="field">
                  <span>
                    <strong>{g.motivo}</strong>
                    {opcoes.some((o) => o.niveis.length > 0) && <span className="muted"> · {g.nivel}</span>}
                  </span>
                  <select value={p?.id ?? ''} onChange={(e) => onChange({ ...escolha, [g.chave]: e.target.value })}>
                    <option value="">{g.duvida ? 'Não se aplica ou escolher depois' : 'Escolher depois, na ficha'}</option>
                    {(Object.keys(CATEGORIAS) as Categoria[]).map((cat) => {
                      const lista = opcoes.filter((o) => o.categoria === cat)
                      return (
                        lista.length > 0 && (
                          <optgroup key={cat} label={CATEGORIAS[cat]}>
                            {lista.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.nome}
                                {cat === 'especial' && o.tipo ? ` (${o.tipo})` : ''}
                              </option>
                            ))}
                          </optgroup>
                        )
                      )
                    })}
                  </select>
                </label>
                {g.duvida && <p className="muted small-text">{g.duvida}</p>}
                {p && (
                  <>
                    <EfeitosParceiro efeitos={ateONivel(p.efeitos, g.nivel)} nota={p.nota} /> <Fonte de={p} />
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
