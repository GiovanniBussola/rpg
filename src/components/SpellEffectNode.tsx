import { useEffect, useRef } from 'react'
import { Group, Shape } from 'react-konva'
import Konva from 'konva'
import useImage from 'use-image'
import { areaCenter, snapDir8 } from '../lib/areas'
import { EFFECT_FRAME_MS, PIXEL_ART_MAX, projectileSeconds, spriteCrop } from '../lib/sprites'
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
const MIN_IMPACT = 1.2 // segundos no mínimo para a imagem no alvo (vale para imagem parada)

/**
 * Animação de uma habilidade: o projétil sai do centro de quem lança e vai até o centro da área (ou o alvo),
 * usando o quadro da folha de sprite que aponta para o sentido do movimento. Ao chegar, avisa (onLand) para a
 * área aparecer na hora e o projétil só some aos poucos, sem mudar de tamanho. Se a habilidade tem imagem no
 * alvo, ela toca uma vez ali.
 */
export function SpellEffectNode({ effect, cell, offX, offY, onLand, onDone }: Props) {
  const url = effect.projectileUrl
  const impact = effect.impact ?? null
  const [img, status] = useImage(url ?? '', 'anonymous')
  const [impImg, impStatus] = useImage(impact?.url ?? '', 'anonymous')
  const groupRef = useRef<Konva.Group>(null)
  const projRef = useRef<Konva.Shape>(null)
  const impRef = useRef<Konva.Shape>(null)
  const impFrame = useRef(0)
  const doneRef = useRef(onDone)
  const landRef = useRef(onLand)
  useEffect(() => {
    doneRef.current = onDone
    landRef.current = onLand
  }, [onDone, onLand])

  // Centro da área: a interseção da esfera ou o meio das casas afetadas.
  const center = areaCenter(effect.shape)
  const to = effect.to ?? { x: offX + center.c * cell, y: offY + center.r * cell }
  const from = effect.from
  const dir = snapDir8(Math.atan2(to.y - from.y, to.x - from.x))
  const size = cell * 1.2
  const frames = Math.max(1, impact?.frames ?? 1)
  const impSize = cell * (impact?.size ?? 1)
  const ready = (!url || status !== 'loading') && (!impact || impStatus !== 'loading')

  useEffect(() => {
    if (!ready) return
    const layer = groupRef.current?.getLayer()
    if (!layer) return
    const proj = projRef.current
    const imp = impRef.current
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    // Sem projétil, a área (ou a imagem no alvo) aparece na hora.
    const flight = url ? projectileSeconds(dist, cell) : 0
    const play = impact ? Math.max(MIN_IMPACT, (frames * EFFECT_FRAME_MS) / 1000) : 0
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
      const since = t - flight
      if (proj) {
        proj.position(to)
        proj.opacity(1 - Math.min(1, since / FADE))
      }
      if (imp) {
        impFrame.current = Math.floor((since * 1000) / EFFECT_FRAME_MS) % frames
        // Some aos poucos no fim: nem toda folha termina vazia.
        imp.opacity(Math.max(0, Math.min(1, (play - since) / (play * 0.2))))
        imp.visible(since < play)
      }
      if (since >= Math.max(FADE, play)) {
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
      {impact && impImg && (
        <Shape
          ref={impRef}
          visible={false}
          x={to.x}
          y={to.y}
          sceneFunc={(ctx) => {
            const fw = impImg.width / frames
            ctx.setAttr('imageSmoothingEnabled', impImg.height > PIXEL_ART_MAX)
            ctx.drawImage(impImg, impFrame.current * fw, 0, fw, impImg.height, -impSize / 2, -impSize / 2, impSize, impSize)
          }}
        />
      )}
      {img && (
        <Shape
          ref={projRef}
          x={from.x}
          y={from.y}
          sceneFunc={(ctx) => {
            // O lado do quadro é a altura da folha.
            const crop = spriteCrop(img.height, dir)
            ctx.setAttr('imageSmoothingEnabled', img.height > PIXEL_ART_MAX)
            ctx.drawImage(img, crop.x, crop.y, crop.width, crop.height, -size / 2, -size / 2, size, size)
          }}
        />
      )}
    </Group>
  )
}
