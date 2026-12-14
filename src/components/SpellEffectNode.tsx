import { useEffect, useRef } from 'react'
import { Group, Image as KImage, Shape } from 'react-konva'
import Konva from 'konva'
import useImage from 'use-image'
import { areaCells, snapDir8 } from '../lib/areas'
import { SPELLS } from '../lib/spells'
import { SPRITES, spriteCrop } from '../lib/sprites'
import type { SpellEffect } from '../hooks/useSpellEffects'

type Props = {
  effect: SpellEffect
  cell: number
  offX: number
  offY: number
  onDone: (id: string) => void
}

const SPEED = 14 // quadrados por segundo
const IMPACT = 0.6 // segundos do brilho da área depois que o projétil chega
const FADE = 0.25 // segundos para o projétil se desfazer

/**
 * Animação de uma magia lançada: o projétil sai do centro de quem lança e vai até o centro da área,
 * usando o quadro da folha de sprite que aponta para o sentido do movimento. Ao chegar, se desfaz e a
 * área brilha e some. É só visual: nada fica gravado.
 */
export function SpellEffectNode({ effect, cell, offX, offY, onDone }: Props) {
  const spell = SPELLS.find((s) => s.id === effect.spellId)
  const sprite = spell?.projectile ? SPRITES[spell.projectile] : null
  const [img, status] = useImage(sprite?.url ?? '', 'anonymous')
  const projRef = useRef<Konva.Image>(null)
  const areaRef = useRef<Konva.Shape>(null)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  }, [onDone])

  const X = (c: number) => offX + c * cell
  const Y = (r: number) => offY + r * cell
  // Esfera: o centro é a interseção (gx, gy).
  const to = { x: X(effect.shape.gx), y: Y(effect.shape.gy) }
  const from = effect.from
  const dir = snapDir8(Math.atan2(to.y - from.y, to.x - from.x))
  const crop = sprite ? spriteCrop(sprite, dir) : null
  const size = cell * 1.2
  const cells = areaCells(effect.shape)
  const ready = !sprite || status !== 'loading'

  useEffect(() => {
    if (!ready) return
    const area = areaRef.current
    const layer = area?.getLayer()
    if (!area || !layer) return
    const proj = projRef.current
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    const flight = Math.min(1.6, Math.max(0.35, dist / (cell * SPEED)))
    const anim = new Konva.Animation((frame) => {
      const t = (frame?.time ?? 0) / 1000
      if (t < flight) {
        // Começa um pouco mais devagar e acelera.
        const k = t / flight
        const e = k * k * 0.4 + k * 0.6
        proj?.position({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e })
        area.opacity(0.18)
        return
      }
      const after = t - flight
      if (proj) {
        const p = Math.min(1, after / FADE)
        proj.position(to)
        proj.opacity(1 - p)
        proj.scale({ x: 1 + p * 0.8, y: 1 + p * 0.8 })
      }
      const q = Math.min(1, after / IMPACT)
      area.opacity(0.55 * (1 - q))
      if (after >= Math.max(FADE, IMPACT)) {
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
    <Group listening={false}>
      <Shape
        ref={areaRef}
        opacity={0}
        fill={effect.color}
        sceneFunc={(ctx, s) => {
          ctx.beginPath()
          for (const [c, r] of cells) ctx.rect(X(c), Y(r), cell, cell)
          ctx.fillStrokeShape(s)
        }}
      />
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
