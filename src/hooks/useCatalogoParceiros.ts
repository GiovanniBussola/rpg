import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Parceiro } from '../lib/parceiros'

/** Catálogo de parceiros e montarias. O banco só o entrega ao mestre; muda só por SQL, então é lido uma vez. */
export function useCatalogoParceiros() {
  const [catalogo, setCatalogo] = useState<Parceiro[]>([])
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  useEffect(() => {
    let vivo = true
    void supabase
      .from('parceiros')
      .select('*')
      .order('nome')
      .then(({ data, error }) => {
        if (!vivo) return
        if (error) console.error('[parceiros]', error.message)
        else setCatalogo(data as Parceiro[])
        setEstado(error ? 'erro' : 'pronto')
      })
    return () => {
      vivo = false
    }
  }, [])
  return { catalogo, estado }
}
