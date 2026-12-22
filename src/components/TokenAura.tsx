import { useEffect, useRef } from 'react'
import { Shape } from 'react-konva'
import Konva from 'konva'
import type { Aura } from '../lib/types'

type Props = {
  auras: Aura[]
  /** Lado do token em pixels do mapa. */
  d: number
  /** Atrás do token ficam o brilho no chão e a maior parte dos fios; na frente, só alguns, para a arte continuar legível. */
  frente?: boolean
}

const QUADRO_MS = 40
const parado = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Número fixo entre 0 e 1 para cada fio (sempre o mesmo, para a aura não piscar). */
const sorte = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

/** Fios de luz que sobem do token enquanto um efeito está ativo, na cor da habilidade. Várias auras dividem o espaço. */
export function TokenAura({ auras, d, frente = false }: Props) {
  const ref = useRef<Konva.Shape>(null)
  const ativa = auras.length > 0

  useEffect(() => {
    if (!ativa || parado) return
    const id = window.setInterval(() => ref.current?.getLayer()?.batchDraw(), QUADRO_MS)
    return () => window.clearInterval(id)
  }, [ativa])

  if (!ativa) return null
  // Com uma aura, 16 fios atrás e 6 na frente; com várias, cada cor fica com a sua parte.
  const fios = Math.max(auras.length * 3, frente ? 6 : 16)
  return (
    <Shape
      ref={ref}
      listening={false}
      sceneFunc={(ctx) => {
        const t = parado ? 0.4 : performance.now() / 1000
        ctx.save()
        if (!frente) {
          // Brilho no chão, embaixo do token.
          ctx.translate(d / 2, d * 0.9)
          ctx.scale(1, 0.4)
          auras.forEach((a, i) => {
            const r = d * (0.72 + i * 0.1 + 0.03 * Math.sin(t * 2.5 + i))
            const g = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r)
            g.addColorStop(0, `${a.color}cc`)
            g.addColorStop(0.7, `${a.color}66`)
            g.addColorStop(1, `${a.color}00`)
            ctx.beginPath()
            ctx.arc(0, 0, r, 0, Math.PI * 2)
            ctx.setAttr('fillStyle', g)
            ctx.fill()
          })
          ctx.scale(1, 2.5)
          ctx.translate(-d / 2, -d * 0.9)
        }
        ctx.setAttr('globalCompositeOperation', 'lighter')
        for (let i = 0; i < fios; i++) {
          const cor = auras[i % auras.length].color
          const semente = i + (frente ? 50 : 0)
          // k = 0 nasce nos pés; k = 1 se desfaz acima da cabeça.
          const k = (t * (0.45 + 0.3 * sorte(semente)) + sorte(semente + 9)) % 1
          const angulo = ((i + 0.5) / fios) * Math.PI * (frente ? 1 : -1)
          const x = d / 2 + Math.cos(angulo) * d * 0.55 + Math.sin(t * 2 + semente) * d * 0.03
          const base = d * 0.92 + Math.sin(angulo) * d * 0.12
          const altura = d * (0.35 + 0.25 * sorte(semente + 3))
          const y = base - k * d * 1.15
          const largura = d * (0.035 + 0.03 * sorte(semente + 5))
          ctx.setAttr('globalAlpha', Math.sin(Math.PI * k) * (frente ? 0.75 : 0.95))
          const g = ctx.createLinearGradient(0, y, 0, y - altura)
          g.addColorStop(0, `${cor}00`)
          g.addColorStop(0.35, cor)
          g.addColorStop(1, `${cor}00`)
          ctx.setAttr('fillStyle', g)
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.quadraticCurveTo(x - largura, y - altura * 0.4, x, y - altura)
          ctx.quadraticCurveTo(x + largura, y - altura * 0.4, x, y)
          ctx.fill()
        }
        ctx.restore()
      }}
    />
  )
}
