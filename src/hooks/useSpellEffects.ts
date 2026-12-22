import { useCallback, useEffect, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { AreaShape } from '../lib/areas'
import type { Impacto } from '../lib/habilidades'

/** Habilidade com projétil: efeito visual passageiro, enviado a todos pelo Broadcast do Realtime (não vai ao banco). */
export type SpellEffect = {
  id: string
  sceneId: string
  /** Folha do projétil (9 quadros, ver src/lib/sprites.ts). Nula = a área aparece na hora. */
  projectileUrl: string | null
  /** Centro de quem lança, em pixels do mapa. */
  from: { x: number; y: number }
  /** Área alvo, em coordenadas do grid (o projétil vai até o centro dela). */
  shape: AreaShape
  color: string
  /** Id da área gravada por esta habilidade (fica escondida em todas as telas até o projétil chegar). */
  areaId: string | null
  /** Ponto exato de chegada, em pixels do mapa. Sem ele, vale o centro da área. */
  to?: { x: number; y: number }
  /** Imagem que toca uma vez na chegada (habilidade sem área). */
  impact?: Impacto | null
}

type Listener = (e: SpellEffect) => void

// Um canal por cena, compartilhado. Fecha com atraso para não piscar quando o React remonta (StrictMode).
let open: { sceneId: string; channel: RealtimeChannel; listeners: Set<Listener>; closeTimer?: number } | null = null

function acquire(sceneId: string, listener: Listener) {
  if (open && open.sceneId !== sceneId) {
    window.clearTimeout(open.closeTimer)
    supabase.removeChannel(open.channel)
    open = null
  }
  if (!open) {
    const listeners = new Set<Listener>()
    const channel = supabase
      .channel(`efeitos:${sceneId}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'habilidade' }, ({ payload }) => {
        const e = payload as SpellEffect
        if (e?.sceneId === sceneId) listeners.forEach((l) => l(e))
      })
      .subscribe()
    open = { sceneId, channel, listeners }
  }
  window.clearTimeout(open.closeTimer)
  open.listeners.add(listener)
  const mine = open
  return () => {
    mine.listeners.delete(listener)
    if (mine.listeners.size > 0) return
    mine.closeTimer = window.setTimeout(() => {
      if (open !== mine || mine.listeners.size > 0) return
      supabase.removeChannel(mine.channel)
      open = null
    }, 1000)
  }
}

/** Habilidades com projétil em andamento na cena e a função que lança uma (aparece aqui na hora e nas outras telas pelo Realtime). */
export function useSpellEffects(sceneId: string | null) {
  const [effects, setEffects] = useState<SpellEffect[]>([])
  const [landed, setLanded] = useState<string[]>([])

  useEffect(() => {
    if (!sceneId) return
    return acquire(sceneId, (e) => setEffects((es) => (es.some((x) => x.id === e.id) ? es : [...es, e])))
  }, [sceneId])

  const cast = useCallback(
    (e: Omit<SpellEffect, 'id' | 'sceneId'>) => {
      if (!sceneId) return
      const effect: SpellEffect = { ...e, id: crypto.randomUUID(), sceneId }
      setEffects((es) => [...es, effect])
      if (open?.sceneId === sceneId) {
        open.channel.send({ type: 'broadcast', event: 'habilidade', payload: effect })
      }
    },
    [sceneId],
  )

  /** O projétil chegou: a área da habilidade passa a aparecer. */
  const land = useCallback((id: string) => setLanded((ls) => (ls.includes(id) ? ls : [...ls, id])), [])
  const done = useCallback((id: string) => {
    setEffects((es) => es.filter((x) => x.id !== id))
    setLanded((ls) => ls.filter((x) => x !== id))
  }, [])

  const current = effects.filter((e) => e.sceneId === sceneId)
  const pendingAreaIds = current.flatMap((e) => (e.areaId && !landed.includes(e.id) ? [e.areaId] : []))
  return { effects: current, cast, land, done, pendingAreaIds }
}
