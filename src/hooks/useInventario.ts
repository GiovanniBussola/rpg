import { supabase } from '../lib/supabase'
import type { Bolsa, Item } from '../lib/inventario'
import { useTable } from './useTable'

export type ItemNovo = Pick<Item, 'character_id' | 'texto' | 'quantidade' | 'valor'>

/** Itens e Tibares de todos os inventários (character_id nulo = geral). As ações devolvem falso quando o banco recusa. */
export function useInventario() {
  const itens = useTable<Item>('itens')
  const bolsas = useTable<Bolsa>('bolsas')

  function falhou(o: string, error: { message: string } | null): boolean {
    if (error) alert(`Não foi possível ${o}: ${error.message}`)
    return Boolean(error)
  }

  async function adicionar(item: ItemNovo): Promise<boolean> {
    const { error } = await supabase.from('itens').insert(item)
    if (falhou('adicionar o item', error)) return false
    await itens.reload()
    return true
  }

  async function salvar(id: string, patch: Partial<ItemNovo>): Promise<boolean> {
    const { error } = await supabase.from('itens').update(patch).eq('id', id)
    if (falhou('salvar o item', error)) return false
    await itens.reload()
    return true
  }

  async function apagar(id: string) {
    itens.setRows((rs) => rs.filter((i) => i.id !== id))
    const { error } = await supabase.from('itens').delete().eq('id', id)
    if (falhou('apagar o item', error)) void itens.reload()
  }

  // A soma é feita no banco: outra pessoa pode estar mexendo no mesmo item ou nos mesmos T$.
  async function mudarQuantidade(id: string, quanto: number) {
    itens.setRows((rs) => rs.map((i) => (i.id === id && i.quantidade !== null ? { ...i, quantidade: Math.max(0, i.quantidade + quanto) } : i)))
    const { error } = await supabase.rpc('mexer_quantidade', { item: id, quanto })
    if (falhou('mudar a quantidade', error)) void itens.reload()
  }

  async function mudarTibares(dono: string | null, quanto: number): Promise<boolean> {
    const { error } = await supabase.rpc('mexer_tibares', { dono, quanto })
    await bolsas.reload()
    return !falhou('mudar os T$', error)
  }

  return {
    carregando: itens.loading || bolsas.loading,
    itensDe: (dono: string | null) => itens.rows.filter((i) => i.character_id === dono),
    tibaresDe: (dono: string | null) => bolsas.rows.find((b) => b.character_id === dono)?.tibares ?? 0,
    adicionar,
    salvar,
    apagar,
    mudarQuantidade,
    mudarTibares,
  }
}

export type InventarioDaMesa = ReturnType<typeof useInventario>
