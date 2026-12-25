import { useId, useState, type FormEvent } from 'react'
import { useInventario, type InventarioDaMesa, type ItemNovo } from '../hooks/useInventario'
import { destinosDe, emTibares, lerTibares, QUANTIDADE_MAX, TEXTO_MAX, type Destino, type Item } from '../lib/inventario'
import type { Character } from '../lib/types'
import { Section } from './Section'

/** Aba Inventário do jogador: o dele e o geral, do grupo. */
export function InventarioTab({ character: c }: { character: Character }) {
  const inv = useInventario()
  const destinos = destinosDe([c])
  return (
    <div className="gm">
      <Section id="meu-inventario" title="Meu inventário">
        <Inventario dono={c.id} inv={inv} destinos={destinos} />
      </Section>
      <Section id="inventario-geral" title="Inventário geral">
        <p className="muted small-text">É do grupo: todos veem e mexem.</p>
        <Inventario dono={null} inv={inv} destinos={destinos} />
      </Section>
    </div>
  )
}

/** Tibares e itens de um personagem ou, com dono nulo, do grupo. Tudo grava na hora. */
export function Inventario({ dono, inv, destinos }: { dono: string | null; inv: InventarioDaMesa; destinos: Destino[] }) {
  const [editando, setEditando] = useState<string | null>(null)
  const [adicionando, setAdicionando] = useState(false)
  const itens = inv.itensDe(dono)
  if (inv.carregando) return <p className="muted small-text">Carregando…</p>

  return (
    <div className="inventario">
      <Tibares total={inv.tibaresDe(dono)} onMudar={(quanto) => inv.mudarTibares(dono, quanto)} />
      {itens.length === 0 && !adicionando && <p className="muted small-text">Nenhum item.</p>}
      {itens.length > 0 && (
        <ul className="inv-lista">
          {itens.map((i) => (
            <li key={i.id}>
              {editando === i.id ? (
                <ItemForm
                  item={i}
                  dono={dono}
                  destinos={destinos}
                  onSalvar={({ quantidade, ...novo }, mudouQuantidade) => inv.salvar(i.id, mudouQuantidade ? { ...novo, quantidade } : novo)}
                  onFechar={() => setEditando(null)}
                  onApagar={() => {
                    if (!confirm(`Apagar "${i.texto}"?`)) return
                    setEditando(null)
                    void inv.apagar(i.id)
                  }}
                />
              ) : (
                <ItemLinha item={i} onQuantidade={(n) => void inv.mudarQuantidade(i.id, n)} onEditar={() => setEditando(i.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
      {adicionando ? (
        <ItemForm dono={dono} destinos={destinos} onSalvar={inv.adicionar} onFechar={() => setAdicionando(false)} />
      ) : (
        <div>
          <button type="button" className="small" onClick={() => setAdicionando(true)}>
            + Item
          </button>
        </div>
      )}
    </div>
  )
}

function Tibares({ total, onMudar }: { total: number; onMudar: (quanto: number) => Promise<boolean> }) {
  const [texto, setTexto] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const n = lerTibares(texto)
  const valido = n !== null && n > 0 && !ocupado
  const falta = n !== null && n > total

  async function mudar(sinal: 1 | -1) {
    if (!valido || (sinal < 0 && falta)) return
    setOcupado(true)
    if (await onMudar(sinal * n)) setTexto('')
    setOcupado(false)
  }

  return (
    <div className="inv-tibares">
      <strong title="Tibares">{emTibares(total)}</strong>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void mudar(-1)
        }}
      >
        <input inputMode="decimal" value={texto} placeholder="Quanto?" aria-label="Quantidade de T$" onChange={(e) => setTexto(e.target.value)} />
        <button className="small" disabled={!valido || falta} title={falta ? 'Não há T$ suficientes' : 'Enter'}>
          Gastar
        </button>
        <button type="button" className="small" disabled={!valido} onClick={() => void mudar(1)}>
          Receber
        </button>
      </form>
    </div>
  )
}

function ItemLinha({ item: i, onQuantidade, onEditar }: { item: Item; onQuantidade: (n: number) => void; onEditar: () => void }) {
  return (
    <div className={`inv-item ${i.quantidade === 0 ? 'acabou' : ''}`}>
      <span className="inv-texto">
        {i.texto}
        {i.valor !== null && (
          <span className="muted">
            {emTibares(i.valor)}
            {i.quantidade !== null && ' cada'}
          </span>
        )}
      </span>
      {i.quantidade !== null && (
        <span className="inv-quantidade">
          <button type="button" className="small" disabled={i.quantidade === 0} aria-label={`Tirar 1 de ${i.texto}`} onClick={() => onQuantidade(-1)}>
            −
          </button>
          <strong aria-label={`Quantidade: ${i.quantidade}`}>{i.quantidade}</strong>
          <button type="button" className="small" disabled={i.quantidade >= QUANTIDADE_MAX} aria-label={`Pôr mais 1 de ${i.texto}`} onClick={() => onQuantidade(1)}>
            +
          </button>
        </span>
      )}
      <button type="button" className="small" aria-label={`Editar ${i.texto}`} onClick={onEditar}>
        Editar
      </button>
    </div>
  )
}

type ItemFormProps = {
  /** Sem item = um novo. */
  item?: Item
  dono: string | null
  destinos: Destino[]
  /** mudouQuantidade: sem isso, salvar não pode desfazer o − e o + que outra pessoa usou enquanto o formulário estava aberto. */
  onSalvar: (item: ItemNovo, mudouQuantidade: boolean) => Promise<boolean>
  onFechar: () => void
  onApagar?: () => void
}

/** Item novo ou em edição. Depois de adicionar, fica aberto e vazio para o próximo. */
function ItemForm({ item, dono, destinos, onSalvar, onFechar, onApagar }: ItemFormProps) {
  const vazio = { texto: '', quantidade: '', valor: '' }
  const [d, setD] = useState(
    item ? { texto: item.texto, quantidade: item.quantidade?.toString() ?? '', valor: item.valor?.toString().replace('.', ',') ?? '' } : vazio,
  )
  const [quantidadeInicial] = useState(d.quantidade)
  const [onde, setOnde] = useState(dono)
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const id = useId()

  async function salvar(e: FormEvent) {
    e.preventDefault()
    const texto = d.texto.trim()
    if (!texto) return setErro('Escreva o item.')
    const quantidade = d.quantidade.trim() === '' ? null : Number(d.quantidade)
    if (quantidade !== null && (!Number.isInteger(quantidade) || quantidade < 0 || quantidade > QUANTIDADE_MAX)) {
      return setErro(`Quantidade: use um número inteiro de 0 a ${QUANTIDADE_MAX.toLocaleString('pt-BR')}.`)
    }
    const valor = d.valor.trim() === '' ? null : lerTibares(d.valor)
    if (valor === null && d.valor.trim() !== '') return setErro('Valor: use um número, como 15 ou 0,5.')
    setErro(null)
    setOcupado(true)
    const ok = await onSalvar({ character_id: onde, texto, quantidade, valor }, d.quantidade !== quantidadeInicial)
    setOcupado(false)
    if (!ok) return
    if (item) return onFechar()
    setD(vazio)
    document.getElementById(id)?.focus()
  }

  return (
    <form className="inv-form" onSubmit={(e) => void salvar(e)}>
      <label className="field">
        <span>Item</span>
        <input id={id} autoFocus value={d.texto} maxLength={TEXTO_MAX} placeholder="Ex.: Poção de cura" onChange={(e) => setD({ ...d, texto: e.target.value })} />
      </label>
      <div className="inv-form-numeros">
        <label className="field">
          <span>Quantidade (opcional)</span>
          <input inputMode="numeric" value={d.quantidade} onChange={(e) => setD({ ...d, quantidade: e.target.value })} />
        </label>
        <label className="field">
          <span>Valor de cada, em T$ (opcional)</span>
          <input inputMode="decimal" value={d.valor} onChange={(e) => setD({ ...d, valor: e.target.value })} />
        </label>
      </div>
      {item && (
        <label className="field">
          <span>Onde está</span>
          <select value={onde ?? ''} onChange={(e) => setOnde(e.target.value || null)}>
            {destinos.map((x) => (
              <option key={x.id ?? ''} value={x.id ?? ''}>
                {x.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      {erro && (
        <p className="error" role="alert">
          {erro}
        </p>
      )}
      <div className="row">
        <button className="primary small" disabled={ocupado}>
          {item ? 'Salvar' : 'Adicionar'}
        </button>
        <button type="button" className="small" onClick={onFechar}>
          {item ? 'Cancelar' : 'Fechar'}
        </button>
        <span className="grow" />
        {onApagar && (
          <button type="button" className="small danger" onClick={onApagar}>
            Apagar
          </button>
        )}
      </div>
    </form>
  )
}
