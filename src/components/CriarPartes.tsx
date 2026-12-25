import { useState, type ReactNode } from 'react'
import { LIVROS, fonteTexto, type Fonte as FonteLivro } from '../lib/livros'
import { chave } from '../lib/texto'

/** De que livro vem o recurso: "Heróis de Arton, p. 41". */
export function Fonte({ de }: { de: FonteLivro }) {
  return <span className="fonte">{fonteTexto(de)}</span>
}

/** `regiao` também entra na busca. */
type Item = FonteLivro & { id: string; nome: string; regiao?: string }

/** Lista com busca à esquerda, separada por livro; à direita, os detalhes e as escolhas do item marcado. */
export function ListaDetalhe<T extends Item>({
  itens,
  marcado,
  tipo,
  resumo,
  onMarcar,
  children,
}: {
  itens: T[]
  marcado: string | undefined
  /** "raça", "classe", "origem" (as três femininas). */
  tipo: string
  resumo: (item: T) => string
  onMarcar: (item: T) => void
  children: ReactNode
}) {
  const [busca, setBusca] = useState('')
  const termo = chave(busca.trim())
  const achados = itens.filter((i) => chave(`${i.nome} ${i.regiao ?? ''}`).includes(termo))
  return (
    <div className="criar-raca">
      <div className="criar-raca-lista">
        <Busca valor={busca} rotulo={`Buscar ${tipo}`} onChange={setBusca} />
        <div className="criar-raca-rolagem">
          {LIVROS.map((livro) => {
            const doLivro = achados.filter((i) => i.livro === livro)
            if (doLivro.length === 0) return null
            return (
              <div key={livro} role="group" aria-label={livro}>
                <h4>{livro}</h4>
                {doLivro.map((i) => (
                  <button key={i.id} type="button" className={i.id === marcado ? 'active' : ''} aria-pressed={i.id === marcado} onClick={() => i.id !== marcado && onMarcar(i)}>
                    {i.nome}
                    <span className="muted">{resumo(i)}</span>
                  </button>
                ))}
              </div>
            )
          })}
          {achados.length === 0 && (
            <p className="muted">
              Nenhuma {tipo} com “{busca.trim()}”.
            </p>
          )}
        </div>
      </div>
      <div className="criar-raca-detalhe">{children}</div>
    </div>
  )
}

export function Busca({ valor, rotulo, onChange }: { valor: string; rotulo: string; onChange: (v: string) => void }) {
  return (
    <input
      type="search"
      value={valor}
      placeholder={rotulo}
      aria-label={rotulo}
      onChange={(e) => onChange(e.target.value)}
      // Enter na busca não cria o personagem.
      onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
    />
  )
}

/** Grupo de botões de escolha, com a contagem quando há limite. */
export function Escolhas({ titulo, marcadas, quantos, children }: { titulo: string; marcadas?: number; quantos?: number; children: ReactNode }) {
  return (
    <div className="criar-escolhas" role="group" aria-label={titulo}>
      <span>
        <strong>{titulo}</strong>{' '}
        {quantos !== undefined && marcadas !== undefined && (
          <span className={marcadas < quantos ? 'criar-falta' : 'muted'}>
            {marcadas} de {quantos}
          </span>
        )}
      </span>
      <div>{children}</div>
    </div>
  )
}

export function Opcao({ on, disabled, title, onClick, children }: { on: boolean; disabled?: boolean; title?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`small ${on ? 'active' : ''}`} aria-pressed={on} disabled={disabled} title={title} onClick={onClick}>
      {children}
    </button>
  )
}
