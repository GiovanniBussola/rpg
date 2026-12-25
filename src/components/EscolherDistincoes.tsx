import { useState } from 'react'
import { DISTINCOES, distincaoDe, type Distincao } from '../lib/distincoes'
import type { Marcada } from '../lib/opcionais'
import { Fonte, ListaDetalhe, Opcao } from './CriarPartes'

/** Distinções: grupos em que se entra durante o jogo. Quem admite é o mestre; os poderes delas se escolhem com os outros. */
export function EscolherDistincoes({ marcadas, nivel, mestre, onChange }: { marcadas: Marcada[]; /** Nível de personagem. */ nivel: number; mestre: boolean; onChange: (l: Marcada[]) => void }) {
  const [aberta, setAberta] = useState(marcadas[0]?.id)
  const d = distincaoDe(aberta)
  const minha = marcadas.find((m) => m.id === d?.id)
  const resumo = (x: Distincao) => (marcadas.some((m) => m.id === x.id) ? 'Faz parte' : `${x.poderes.length} poderes`)

  return (
    <>
      <p className="muted">
        Grupos em que o personagem é admitido por feitos em jogo. Quem entra ganha a marca e, do 5º nível em diante, pode pegar os poderes da distinção no lugar de poderes gerais ou de classe.{' '}
        {mestre ? '' : 'Quem admite é o mestre.'}
      </p>
      {marcadas.length > 0 && (
        <p>
          <strong>Faz parte de:</strong> {marcadas.map((m) => distincaoDe(m.id)?.nome).join(', ')}
        </p>
      )}
      <ListaDetalhe itens={DISTINCOES} marcado={d?.id} tipo="distinção" resumo={resumo} onMarcar={(x) => setAberta(x.id)}>
        {!d ? (
          <p className="muted">Clique numa distinção para ver a marca e os poderes.</p>
        ) : (
          <>
            <div>
              <h4 className="criar-raca-nome">{d.nome}</h4>
              <span className="muted small-text">
                O que se exige para entrar está no livro · <Fonte de={d} />
              </span>
            </div>
            <div>
              <Opcao on={Boolean(minha)} disabled={!mestre} onClick={() => onChange(minha ? marcadas.filter((m) => m !== minha) : [...marcadas, { id: d.id }])}>
                {minha ? 'Faz parte: tirar da distinção' : 'Admitir na distinção'}
              </Opcao>
            </div>
            {minha && nivel < 5 && <p className="criar-falta">Os poderes da distinção pedem o 5º nível.</p>}
            {minha && d.pede && (
              <label className="field">
                <span>{d.pede}</span>
                <input value={minha.nota ?? ''} maxLength={120} disabled={!mestre} onChange={(e) => onChange(marcadas.map((m) => (m === minha ? { ...m, nota: e.target.value } : m)))} />
              </label>
            )}
            <ul className="raca-beneficios">
              <li>
                <strong>Marca: {d.marca[0]}.</strong> {d.marca[1]} <Fonte de={{ livro: d.livro, pagina: d.paginaMarca }} />
              </li>
              {d.poderes.map((p) => (
                <li key={p.id}>
                  <strong>{p.nome}.</strong> {p.texto} {p.pre.length > 0 && <span className="muted small-text">Pré-requisitos: {p.pre.join(', ')}.</span>} <Fonte de={{ livro: d.livro, pagina: p.pagina }} />
                </li>
              ))}
            </ul>
          </>
        )}
      </ListaDetalhe>
    </>
  )
}
