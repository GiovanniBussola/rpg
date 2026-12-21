import { useEffect, useRef } from 'react'
import { Group, Image as KImage } from 'react-konva'
import Konva from 'konva'
import useImage from 'use-image'
import { areaCenter, snapDir8 } from '../lib/areas'
import { projectileSeconds, spriteCrop } from '../lib/sprites'
import type { SpellEffect } from '../hooks/useSpellEffects'

type Props = {
  effect: SpellEffect
  cell: number
  offX: number
  offY: number
  /** O projétil chegou ao centro: a área da habilidade (já gravada, mas escondida) passa a aparecer. */
  onLand: (id: string) => void
  onDone: (id: string) => void
}

const FADE = 0.25 // segundos para o projétil se desfazer

/**
 * Animação de uma habilidade com projétil: o projétil sai do centro de quem lança e vai até o centro da área,
 * usando o quadro da folha de sprite que aponta para o sentido do movimento. Ao chegar, avisa (onLand) para a
 * área aparecer na hora e o projétil só some aos poucos, sem mudar de tamanho.
 */
export function SpellEffectNode({ effect, cell, offX, offY, onLand, onDone }: Props) {
  const url = effect.projectileUrl
  const sprite = url ? { url } : null
  const [img, status] = useImage(sprite?.url ?? '', 'anonymous')
  const groupRef = useRef<Konva.Group>(null)
  const projRef = useRef<Konva.Image>(null)
  const doneRef = useRef(onDone)
  const landRef = useRef(onLand)
  useEffect(() => {
    doneRef.current = onDone
    landRef.current = onLand
  }, [onDone, onLand])

  // Centro da área: a interseção da esfera ou o meio das casas afetadas.
  const center = areaCenter(effect.shape)
  const to = { x: offX + center.c * cell, y: offY + center.r * cell }
  const from = effect.from
  const dir = snapDir8(Math.atan2(to.y - from.y, to.x - from.x))
  // O lado do quadro é a altura da folha.
  const crop = img ? spriteCrop(img.height, dir) : null
  const size = cell * 1.2
  const ready = !sprite || status !== 'loading'

  useEffect(() => {
    if (!ready) return
    const layer = groupRef.current?.getLayer()
    if (!layer) return
    const proj = projRef.current
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    // Sem projétil, a área aparece na hora.
    const flight = sprite ? projectileSeconds(dist, cell) : 0
    let landed = false
    const anim = new Konva.Animation((frame) => {
      const t = (frame?.time ?? 0) / 1000
      if (t < flight) {
        // Começa um pouco mais devagar e acelera.
        const k = t / flight
        const e = k * k * 0.4 + k * 0.6
        proj?.position({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e })
        return
      }
      if (!landed) {
        landed = true
        landRef.current(effect.id)
      }
      const p = Math.min(1, (t - flight) / FADE)
      if (proj) {
        proj.position(to)
        proj.opacity(1 - p)
      }
      if (p >= 1) {
        anim.stop()
        doneRef.current(effect.id)
      }
    }, layer)
    anim.start()
    return () => {
      anim.stop()
    }
    // A animação roda uma vez por efeito; mudanças de zoom não a reiniciam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, effect.id])

  return (
    <Group ref={groupRef} listening={false}>
      {img && crop && (
        <KImage
          ref={projRef}
          image={img}
          crop={crop}
          x={from.x}
          y={from.y}
          width={size}
          height={size}
          offsetX={size / 2}
          offsetY={size / 2}
        />
      )}
    </Group>
  )
}
