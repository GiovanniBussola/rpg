import { useEffect, useRef, useState } from 'react'
import type { Character, Roll } from '../lib/types'
import { detailToNotation } from '../lib/diceAnim'
import { lerIndividuais } from '../lib/dice'
import { DanosRolados } from './DanosRolados'

type Box = {
  initialize: () => Promise<void>
  roll: (notation: string) => Promise<unknown>
  clearDice: () => void
  updateConfig: (c: Record<string, unknown>) => Promise<void>
}

const SETTINGS_KEY = 'rpg.diceAnim'
export function diceAnimEnabled() {
  return localStorage.getItem(SETTINGS_KEY) !== 'off'
}
export function setDiceAnimEnabled(on: boolean) {
  localStorage.setItem(SETTINGS_KEY, on ? 'on' : 'off')
}

const SHOW_MS = 2200

/**
 * Camada transparente por cima da tela inteira que joga dados 3D a cada rolagem nova.
 * A biblioteca (three.js + física) só é carregada na primeira rolagem.
 */
export function DiceOverlay({ rolls, characters, loaded }: { rolls: Roll[]; characters: Character[]; loaded: boolean }) {
  const boxRef = useRef<Box | null>(null)
  const loading = useRef<Promise<Box> | null>(null)
  const seen = useRef<Set<string> | null>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  const token = useRef(0)
  const [visible, setVisible] = useState(false)
  const [banner, setBanner] = useState<{ text: string; totais: number[]; nat: Roll['nat']; danos: Roll['danos'] } | null>(null)

  function getBox(): Promise<Box> {
    if (boxRef.current) return Promise.resolve(boxRef.current)
    loading.current ??= import('@3d-dice/dice-box-threejs').then(async (mod) => {
      const DiceBox = mod.default as unknown as new (selector: string, config: Record<string, unknown>) => Box
      const box = new DiceBox('#dice-overlay', {
        theme_colorset: 'white',
        theme_material: 'glass',
        shadows: true,
        sounds: false,
        gravity_multiplier: 400,
        strength: 1.2,
        light_intensity: 0.9,
        baseScale: 100,
      })
      await box.initialize()
      boxRef.current = box
      return box
    })
    return loading.current
  }

  useEffect(() => {
    // Na primeira carga, o histórico existente não é animado.
    if (!loaded) return
    if (seen.current === null) {
      seen.current = new Set(rolls.map((r) => r.id))
      return
    }
    const fresh = rolls.filter((r) => !seen.current!.has(r.id))
    if (fresh.length === 0) return
    fresh.forEach((r) => seen.current!.add(r.id))
    if (!diceAnimEnabled()) return
    const roll = fresh[0] // a lista vem da mais nova para a mais antiga
    const notation = detailToNotation(roll.detail)
    if (!notation) return
    const color = characters.find((c) => c.id === roll.character_id)?.color ?? '#c8102e'
    play(roll, notation, color)
  }, [rolls, loaded])

  async function play(roll: Roll, notation: string, color: string) {
    const my = ++token.current
    window.clearTimeout(hideTimer.current)
    setBanner(null)
    setVisible(true)
    try {
      const box = await getBox()
      if (my !== token.current) return
      box.clearDice()
      await box.updateConfig({
        theme_customColorset: {
          name: `c-${color}`,
          foreground: '#ffffff',
          background: color,
          outline: '#000000',
          texture: 'none',
          material: 'glass',
        },
      })
      await box.roll(notation)
      if (my !== token.current) return
      setBanner({ text: roll.label ? `${roll.author} · ${roll.label}` : roll.author, totais: lerIndividuais(roll.detail)?.map((r) => r.total) ?? [roll.total], nat: roll.nat, danos: roll.danos })
      hideTimer.current = window.setTimeout(() => {
        if (my !== token.current) return
        setVisible(false)
        setBanner(null)
        box.clearDice()
      }, SHOW_MS)
    } catch (e) {
      console.error('Animação de dados falhou', e)
      setVisible(false)
    }
  }

  return (
    <div className={`dice-overlay ${visible ? 'show' : ''}`}>
      <div id="dice-overlay" />
      {banner && (
        <div className={`dice-banner ${banner.nat ?? ''}`}>
          <span>{banner.text}</span>
          <strong className={banner.totais.length > 3 ? 'muitos' : ''}>{banner.totais.join(' | ')}</strong>
          <DanosRolados roll={banner} />
        </div>
      )}
    </div>
  )
}
