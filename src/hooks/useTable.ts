import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Options = {
  eq?: [column: string, value: string | boolean]
  order?: [column: string, ascending: boolean]
  limit?: number
  enabled?: boolean
}

/**
 * Lê uma tabela e mantém o resultado atualizado ao vivo:
 * qualquer mudança na tabela (vinda do Supabase Realtime) dispara uma nova leitura.
 * Para uma mesa de 5 pessoas isso é simples e barato.
 */
export function useTable<T>(table: string, options: Options = {}) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const key = JSON.stringify(options)

  const load = useCallback(async () => {
    const o = JSON.parse(key) as Options
    if (o.enabled === false) {
      setRows([])
      setLoading(false)
      return
    }
    let q = supabase.from(table).select('*')
    if (o.eq) q = q.eq(o.eq[0], o.eq[1])
    const [col, asc] = o.order ?? ['created_at', true]
    const { data, error } = await q.order(col, { ascending: asc }).limit(o.limit ?? 1000)
    if (error) console.error(`[${table}]`, error.message, '(rodou a migração em supabase/migrations?)')
    else setRows(data as T[])
    setLoading(false)
  }, [table, key])

  useEffect(() => {
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(load, 60)
    }
    const channel = supabase
      .channel(`${table}-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, schedule)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') schedule()
      })
    schedule()
    return () => {
      window.clearTimeout(timer)
      supabase.removeChannel(channel)
    }
  }, [table, load])

  return { rows, setRows, loading, reload: load }
}
