import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Arrow, Circle, Group, Image as KImage, Layer, Rect, Shape, Stage, Text, Transformer } from 'react-konva'
import Konva from 'konva'
import useImage from 'use-image'
import { BLANK_H, BLANK_W } from '../lib/mapa'
import type { Area, AreaKind, Aura, Character, Scene, SceneImage, Token } from '../lib/types'
import { KIND_LABEL, areaCells, formatMeters, SQUARE_M, sizeLabel, snapDir8, type AreaShape, type Cell } from '../lib/areas'
import type { AreaSprite, HabilidadeUse } from '../lib/habilidades'
import { AREA_FRAME_MS } from '../lib/sprites'
import { SpellEffectNode } from './SpellEffectNode'
import type { SpellEffect } from '../hooks/useSpellEffects'
import { TokenAura } from './TokenAura'
import { initials } from './Avatar'
import { AreaToolbar, type AreaUnit, type NavMode } from './AreaToolbar'

// Área usada quando a cena não tem imagem de mapa.

type Props = {
  scene: Scene
  tokens: Token[]
  characters: Character[]
  isGm: boolean
  myCharacterId: string | null
  selectedIds: string[]
  onSelect: (ids: string[]) => void
  /** Um ou vários tokens (seleção) soltos no lugar novo. */
  onMove: (moves: TokenMove[]) => void
  areas: Area[]
  myColor: string
  /** Coloca a área. Com habilidade, a área sai com a imagem dela (e o projétil, se houver). */
  onPlaceArea: (shape: AreaShape, color: string, hab: HabilidadeUse | null) => void
  onRemoveTokens: (ids: string[]) => void
  onDeleteAreas: (ids: string[]) => void
  effects: SpellEffect[]
  onEffectDone: (id: string) => void
  onEffectLand: (id: string) => void
  /** Áreas de habilidades cujo projétil ainda não chegou: já estão no banco, mas não aparecem. */
  hiddenAreaIds: string[]
  /** Imagens livres (só informativas): todos veem, só o mestre mexe. */
  images: SceneImage[]
  onAddImages: (items: NewImage[]) => void
  onUpdateImage: (id: string, patch: Partial<Pick<SceneImage, 'x' | 'y' | 'width' | 'height'>>) => void
  onDeleteImage: (id: string) => void
  /** Habilidade sem área: os pontos (pixels do mapa) onde a imagem toca ou os ajudantes aparecem, e o token de cada um. */
  onTarget: (hab: HabilidadeUse, alvos: Alvo[]) => void
  /** Efeitos ativos nos tokens da cena. */
  auras: Aura[]
  canRemoveAura: (a: Aura) => boolean
  onRemoveAuras: (ids: string[]) => void
  /** Pedido para abrir a ferramenta de área já com forma e tamanho (habilidade com área). */
  areaRequest?: AreaRequest | null
}

/**
 * Habilidade usada no painel; `n` muda a cada pedido. Com área, abre a ferramenta com a forma e o tamanho e a próxima
 * área é da habilidade. Sem área (kind nulo), o próximo clique escolhe o alvo.
 */
export type AreaRequest = { kind: AreaKind | null; size: number; n: number; hab: HabilidadeUse }

/** Alvo de uma habilidade sem área. Sem token = casa vazia. */
export type Alvo = { x: number; y: number; tokenId: string | null }

export type TokenMove = { id: string; x: number; y: number }

/** Imagem escolhida pelo mestre, já com posição e tamanho no mapa; o envio fica com quem chama. */
export type NewImage = { file: File; x: number; y: number; width: number; height: number }

/** Lê largura e altura de um arquivo de imagem. */
function imageSize(file: File): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`Não foi possível ler a imagem ${file.name}.`))
    }
    img.src = url
  })
}

// Tamanho inicial de cada forma, em quadrados (exemplos comuns do livro).
const DEFAULT_SIZES: Record<AreaKind, number> = { esfera: 4, cone: 6, linha: 20, quadrado: 2 }
const TOOL_KEY = 'rpg.areaTool'

type ToolPrefs = { sizes: Record<AreaKind, number>; unit: AreaUnit; color: string | null; nav: NavMode }

/** A pessoa está digitando num campo: os atalhos do mapa não valem. */
const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))

function loadToolPrefs(): ToolPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(TOOL_KEY) ?? '{}')
    const color = typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : null
    return { sizes: { ...DEFAULT_SIZES, ...(raw.sizes ?? {}) }, unit: raw.unit === 'q' ? 'q' : 'm', color, nav: raw.nav === 'mao' ? 'mao' : 'ponteiro' }
  } catch {
    return { sizes: DEFAULT_SIZES, unit: 'm', color: null, nav: 'ponteiro' }
  }
}

export function MapView({
  scene,
  tokens,
  characters,
  isGm,
  myCharacterId,
  selectedIds,
  onSelect,
  onMove,
  areas,
  myColor,
  onPlaceArea,
  onRemoveTokens,
  onDeleteAreas,
  effects,
  onEffectDone,
  onEffectLand,
  hiddenAreaIds,
  images,
  onAddImages,
  onUpdateImage,
  onDeleteImage,
  onTarget,
  auras,
  canRemoveAura,
  onRemoveAuras,
  areaRequest = null,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [mapImg] = useImage(scene.map_url ?? '', 'anonymous')
  const mapW = scene.map_url ? (mapImg?.width ?? 0) : BLANK_W
  const mapH = scene.map_url ? (mapImg?.height ?? 0) : BLANK_H
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 })
  const fitted = useRef({ key: '', size: '', view })

  // Ferramenta de área: tudo aqui é local até o clique que coloca a área.
  const [tool, setTool] = useState<AreaKind | null>(null)
  // Habilidade sendo usada: a próxima área colocada é dela (cor, imagem e projétil). Vale para um clique só.
  const [hab, setHab] = useState<HabilidadeUse | null>(null)
  const [prefs, setPrefs] = useState(loadToolPrefs)
  // Tecla segurada: espaço = mãozinha, shift = ponteiro. Vale por cima da ferramenta escolhida.
  const [held, setHeld] = useState<NavMode | null>(null)
  // Habilidade sem área: falta só clicar no alvo.
  const targeting = tool === null && hab !== null
  // Vários alvos: tokens marcados até clicar em Lançar.
  const [marcados, setMarcados] = useState<string[]>([])
  const varios = targeting && hab?.em === 'varios'
  const mode: NavMode | 'area' = held ?? (tool || targeting ? 'area' : prefs.nav)
  const aiming = mode === 'area'
  // Laço de seleção (pixels do mapa): existe enquanto o botão está apertado.
  const [marquee, setMarquee] = useState<{ from: { x: number; y: number }; to: { x: number; y: number }; moved: boolean } | null>(null)
  const overMap = useRef(false) // mouse sobre o mapa
  const tokenNodes = useRef(new Map<string, Konva.Group>())
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const [anchor, setAnchor] = useState<Cell | null>(null) // casa de origem do cone/linha
  const [hoverArea, setHoverArea] = useState<string | null>(null)
  // Régua do arraste de token: só na tela de quem arrasta.
  const [drag, setDrag] = useState<{ from: { x: number; y: number }; to: { x: number; y: number }; d: number; color: string } | null>(null)

  useEffect(() => {
    localStorage.setItem(TOOL_KEY, JSON.stringify(prefs))
  }, [prefs])

  // Espaço e shift segurados. O espaço só é capturado com o mouse sobre o mapa: fora dele, continua
  // acionando botões e rolando a página.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      if (e.code === 'Space' && overMap.current) {
        e.preventDefault()
        setHeld('mao')
      } else if (e.key === 'Shift') setHeld((h) => h ?? 'ponteiro')
    }
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        // Sem isto, soltar o espaço clicaria no último botão usado.
        if (!typing(e.target) && overMap.current) e.preventDefault()
        setHeld((h) => (h === 'mao' ? null : h))
      } else if (e.key === 'Shift') setHeld((h) => (h === 'ponteiro' ? null : h))
    }
    const release = () => setHeld(null)
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', release)
    }
  }, [])

  const canMove = (t: Token) => isGm || (myCharacterId !== null && (t.character_id === myCharacterId || t.dono_id === myCharacterId))

  // Laço: segue o mouse até fora do mapa e seleciona ao vivo os tokens que ele toca.
  useEffect(() => {
    if (!marquee) return
    const onPointerMove = (e: PointerEvent) => {
      const r = wrapRef.current?.getBoundingClientRect()
      if (!e.isPrimary || !r) return
      const to = { x: (e.clientX - r.left - view.x) / view.scale, y: (e.clientY - r.top - view.y) / view.scale }
      const { from } = marquee
      // Um clique com tremor de poucos pixels não vira laço.
      if (!marquee.moved && Math.hypot(to.x - from.x, to.y - from.y) * view.scale < 4) return
      setMarquee({ from, to, moved: true })
      const ids = tokens
        .filter((t) => {
          const d = Math.max(4, scene.grid_size) * t.size
          return (
            canMove(t) &&
            t.x < Math.max(from.x, to.x) &&
            t.x + d > Math.min(from.x, to.x) &&
            t.y < Math.max(from.y, to.y) &&
            t.y + d > Math.min(from.y, to.y)
          )
        })
        .map((t) => t.id)
      if (ids.join() !== selectedIds.join()) onSelect(ids)
    }
    const onEnd = (e: PointerEvent) => {
      if (e.isPrimary) setMarquee(null)
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
    }
  })

  /** Começa o laço quando o ponteiro aperta o fundo (ou uma área, que cobre o fundo). */
  function onStagePointerDown(e: Konva.KonvaEventObject<PointerEvent>) {
    if (mode !== 'ponteiro' || !e.evt.isPrimary || e.evt.button !== 0) return
    const stage = e.target.getStage()
    if (e.target !== stage && !e.target.findAncestor('.area', true)) return
    const p = stage?.getRelativePointerPosition()
    if (!p) return
    onSelect([])
    setSelectedImageId(null)
    setMarquee({ from: { x: p.x, y: p.y }, to: { x: p.x, y: p.y }, moved: false })
  }

  const snap = (x: number, y: number) => ({
    x: offX + Math.round((x - offX) / cell) * cell,
    y: offY + Math.round((y - offY) / cell) * cell,
  })

  /** Os outros tokens que andam junto com o arrastado (só se ele faz parte da seleção). */
  const companions = (lead: Token) =>
    selectedIds.includes(lead.id) ? tokens.filter((t) => t.id !== lead.id && selectedIds.includes(t.id) && canMove(t)) : []

  function dragTokens(lead: Token, x: number, y: number, color: string) {
    for (const t of companions(lead)) tokenNodes.current.get(t.id)?.position({ x: t.x + x - lead.x, y: t.y + y - lead.y })
    setDrag({ from: { x: lead.x, y: lead.y }, to: snap(x, y), d: cell * lead.size, color })
  }

  /** Solta: o arrastado encaixa no grid e os outros andam a mesma distância, mantendo a formação. */
  function dropTokens(lead: Token, x: number, y: number) {
    setDrag(null)
    const to = snap(x, y)
    const moves: TokenMove[] = [
      { id: lead.id, ...to },
      ...companions(lead).map((t) => ({ id: t.id, ...snap(t.x + to.x - lead.x, t.y + to.y - lead.y) })),
    ]
    for (const m of moves) tokenNodes.current.get(m.id)?.position({ x: m.x, y: m.y })
    onMove(moves)
  }

  // Imagens livres: seleção local do mestre (para mover, redimensionar e apagar).
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)
  const selectedImage = isGm ? (images.find((i) => i.id === selectedImageId) ?? null) : null
  const fileRef = useRef<HTMLInputElement>(null)

  // Tokens selecionados que o mestre pode tirar da cena. Com uma imagem selecionada, o Delete é dela.
  const removiveis = isGm && !selectedImage && !aiming ? tokens.filter((t) => selectedIds.includes(t.id)).map((t) => t.id) : []
  function tirarTokens() {
    if (removiveis.length > 1 && !confirm(`Tirar ${removiveis.length} tokens da cena?`)) return
    onRemoveTokens(removiveis)
  }

  /** Coloca as imagens com o centro no ponto dado (pixels do mapa), cabendo em ~40% da área visível. */
  async function addImageFiles(files: File[], at?: { x: number; y: number }) {
    const list = files.filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    const center = at ?? { x: (size.w / 2 - view.x) / view.scale, y: (size.h / 2 - view.y) / view.scale }
    const maxSide = (Math.min(size.w, size.h) / view.scale) * 0.4
    try {
      const items: NewImage[] = []
      for (const [i, file] of list.entries()) {
        const { w, h } = await imageSize(file)
        const k = Math.min(1, maxSide / Math.max(w, h))
        const width = w * k
        const height = h * k
        const shift = (i * 24) / view.scale // várias de uma vez ficam em cascata
        items.push({ file, width, height, x: center.x - width / 2 + shift, y: center.y - height / 2 + shift })
      }
      onAddImages(items)
    } catch (e) {
      alert((e as Error).message)
    }
  }

  // Mestre: Delete apaga a imagem selecionada ou tira da cena os tokens selecionados; Ctrl+V cola uma imagem no centro da tela.
  useEffect(() => {
    if (!isGm) return
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      // Com uma janela aberta (ex.: a biblioteca de NPCs), o Delete não mexe no mapa atrás dela.
      if (e.key === 'Delete' && removiveis.length && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        tirarTokens()
        return
      }
      if (!selectedImageId) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        onDeleteImage(selectedImageId)
        setSelectedImageId(null)
      } else if (e.key === 'Escape') setSelectedImageId(null)
    }
    const onPaste = (e: ClipboardEvent) => {
      if (typing(e.target)) return
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'))
      if (!files.length) return
      e.preventDefault()
      addImageFiles(files)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('paste', onPaste)
    }
  })

  function chooseTool(t: AreaKind | null) {
    setTool(t)
    setAnchor(null)
    setHab(null)
  }

  // Habilidade com área: abre a ferramenta com a forma e o tamanho da habilidade.
  useEffect(() => {
    if (!areaRequest) return
    const { kind, size } = areaRequest
    if (kind) setPrefs((p) => ({ ...p, sizes: { ...p.sizes, [kind]: size } }))
    setTool(kind)
    setMarcados([])
    setHab(areaRequest.hab)
    setAnchor(null)
  }, [areaRequest])

  useEffect(() => {
    if (!tool && !hab) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (anchor) setAnchor(null)
      else {
        setTool(null)
        setHab(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tool, anchor, hab])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Enquadra o mapa inteiro ao abrir uma cena, e de novo se a área do mapa mudar (a box dos NPCs abre ou some) antes de a
  // pessoa mexer no zoom ou na posição.
  useEffect(() => {
    const key = `${scene.id}|${mapW}x${mapH}`
    const sizeKey = `${size.w}x${size.h}`
    const last = fitted.current
    if (!size.w || !mapW || (last.key === key && (last.size === sizeKey || last.view !== view))) return
    const scale = Math.min(size.w / mapW, size.h / mapH) * 0.95
    const next = { scale, x: (size.w - mapW * scale) / 2, y: (size.h - mapH * scale) / 2 }
    fitted.current = { key, size: sizeKey, view: next }
    setView(next)
  }, [scene.id, mapW, mapH, size.w, size.h, view])

  function onWheel(e: Konva.KonvaEventObject<WheelEvent>) {
    e.evt.preventDefault()
    const stage = e.target.getStage()
    const pointer = stage?.getPointerPosition()
    if (!pointer) return
    const factor = e.evt.deltaY > 0 ? 1 / 1.12 : 1.12
    const scale = Math.min(8, Math.max(0.05, view.scale * factor))
    const mx = (pointer.x - view.x) / view.scale
    const my = (pointer.y - view.y) / view.scale
    setView({ scale, x: pointer.x - mx * scale, y: pointer.y - my * scale })
  }

  function onStageDragEnd(e: Konva.KonvaEventObject<DragEvent>) {
    const stage = e.target.getStage()
    if (e.target !== stage || !stage) return
    setView((v) => ({ ...v, x: stage.x(), y: stage.y() }))
  }

  const cell = Math.max(4, scene.grid_size)
  const offX = scene.grid_offset_x
  const offY = scene.grid_offset_y
  const charById = new Map(characters.map((c) => [c.id, c]))

  // Cor escolhida na barra; sem escolha, a cor do personagem (ou o vermelho do mestre).
  const areaColor = prefs.color ?? myColor
  const canDelete = (a: Area) => isGm || (myCharacterId !== null && a.character_id === myCharacterId)
  const mine = areas.filter((a) => (isGm ? a.character_id === null : a.character_id === myCharacterId))

  // Coordenadas do grid a partir de um ponto do mapa (pixels da imagem).
  const toGrid = (p: { x: number; y: number }) => ({ c: (p.x - offX) / cell, r: (p.y - offY) / cell })

  // Área que está sendo posicionada (só nesta tela).
  let preview: AreaShape | null = null
  let originOnly: Cell | null = null
  // Cor da área: a da habilidade em uso ou a escolhida na barra.
  const placeColor = hab ? hab.color : areaColor
  if (tool && aiming && pointer) {
    const size = prefs.sizes[tool]
    const g = toGrid(pointer)
    if (tool === 'esfera') {
      preview = { kind: tool, size, gx: Math.round(g.c), gy: Math.round(g.r), dir: 0 }
    } else if (tool === 'quadrado') {
      preview = { kind: tool, size, gx: Math.round(g.c - size / 2), gy: Math.round(g.r - size / 2), dir: 0 }
    } else if (!anchor) {
      originOnly = [Math.floor(g.c), Math.floor(g.r)]
    } else {
      const angle = Math.atan2(g.r - (anchor[1] + 0.5), g.c - (anchor[0] + 0.5))
      preview = { kind: tool, size, gx: anchor[0], gy: anchor[1], dir: snapDir8(angle) }
    }
  }

  /** Coloca a área. A de uma habilidade vale um clique: depois a ferramenta fecha. */
  function place(shape: AreaShape) {
    onPlaceArea(shape, placeColor, hab)
    if (hab) {
      setHab(null)
      setTool(null)
    }
  }

  /** Alvo no ponto: o centro do token que está ali (o de cima) ou da casa. */
  function targetAt(p: { x: number; y: number }): Alvo & { size: number } {
    const t = tokens.findLast((t) => p.x >= t.x && p.x < t.x + t.size * cell && p.y >= t.y && p.y < t.y + t.size * cell)
    if (t) return { x: t.x + (t.size * cell) / 2, y: t.y + (t.size * cell) / 2, size: t.size, tokenId: t.id }
    const g = toGrid(p)
    return { x: offX + (Math.floor(g.c) + 0.5) * cell, y: offY + (Math.floor(g.r) + 0.5) * cell, size: 1, tokenId: null }
  }

  const alvosMarcados = tokens.filter((t) => marcados.includes(t.id))
  function lancarNosMarcados() {
    if (!hab || !alvosMarcados.length) return
    onTarget(hab, alvosMarcados.map((t) => ({ x: t.x + (t.size * cell) / 2, y: t.y + (t.size * cell) / 2, tokenId: t.id })))
    setHab(null)
  }

  const nomeToken = (t: Token) => (t.character_id && charById.get(t.character_id)?.name) || t.label || 'Token'
  // Efeitos do token selecionado, para ver e remover direto no mapa.
  const tokenSel = selectedIds.length === 1 && !aiming ? tokens.find((t) => t.id === selectedIds[0]) : undefined
  const aurasSel = tokenSel ? auras.filter((a) => a.token_id === tokenSel.id) : []

  function handleMapClick(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if ('button' in e.evt && e.evt.button !== 0) return
    const stage = e.target.getStage()
    // Na mãozinha, clicar no fundo (sem arrastar) também limpa a seleção.
    if (mode === 'mao' && (e.target === stage || e.target.findAncestor('.area', true))) {
      onSelect([])
      setSelectedImageId(null)
    }
    if (!aiming) return
    const p = stage?.getRelativePointerPosition()
    if (!p) return
    if (!tool) {
      if (!hab) return
      const { x, y, tokenId } = targetAt(p)
      if (varios) {
        if (tokenId) setMarcados((ms) => (ms.includes(tokenId) ? ms.filter((id) => id !== tokenId) : [...ms, tokenId]))
        return
      }
      onTarget(hab, [{ x, y, tokenId }])
      setHab(null)
      return
    }
    const g = toGrid(p)
    const size = prefs.sizes[tool]
    if (tool === 'esfera') {
      place({ kind: tool, size, gx: Math.round(g.c), gy: Math.round(g.r), dir: 0 })
    } else if (tool === 'quadrado') {
      place({ kind: tool, size, gx: Math.round(g.c - size / 2), gy: Math.round(g.r - size / 2), dir: 0 })
    } else if (!anchor) {
      setAnchor([Math.floor(g.c), Math.floor(g.r)])
    } else {
      const angle = Math.atan2(g.r - (anchor[1] + 0.5), g.c - (anchor[0] + 0.5))
      place({ kind: tool, size, gx: anchor[0], gy: anchor[1], dir: snapDir8(angle) })
      setAnchor(null)
    }
  }

  const sair = hab ? 'Esc: desistir, sem gastar PM' : 'Esc: sair da ferramenta'

  return (
    <div
      ref={wrapRef}
      className={`map-wrap ${mode}`}
      onPointerEnter={() => {
        overMap.current = true
      }}
      onPointerLeave={() => {
        overMap.current = false
      }}
      onDragOver={(e) => {
        if (isGm && e.dataTransfer.types.includes('Files')) e.preventDefault()
      }}
      onDrop={(e) => {
        if (!isGm || !e.dataTransfer.files.length) return
        e.preventDefault()
        const r = e.currentTarget.getBoundingClientRect()
        const at = { x: (e.clientX - r.left - view.x) / view.scale, y: (e.clientY - r.top - view.y) / view.scale }
        addImageFiles(Array.from(e.dataTransfer.files), at)
      }}
    >
      {size.w > 0 && (
        <Stage
          width={size.w}
          height={size.h}
          x={view.x}
          y={view.y}
          scaleX={view.scale}
          scaleY={view.scale}
          draggable={mode !== 'ponteiro'}
          onWheel={onWheel}
          onDragEnd={onStageDragEnd}
          onPointerDown={onStagePointerDown}
          onMouseMove={(e) => {
            if (!aiming) return
            const p = e.target.getStage()?.getRelativePointerPosition()
            if (p) setPointer({ x: p.x, y: p.y })
          }}
          onMouseLeave={() => setPointer(null)}
          onClick={handleMapClick}
          onTap={handleMapClick}
          onContextMenu={(e) => {
            e.evt.preventDefault()
            if (anchor) setAnchor(null)
          }}
        >
          <Layer>
            {scene.map_url ? (
              mapImg && <KImage image={mapImg} listening={false} />
            ) : (
              <Rect width={BLANK_W} height={BLANK_H} fill="#2a2d34" listening={false} />
            )}
            {scene.grid_visible && mapW > 0 && (
              <Shape
                listening={false}
                stroke={scene.grid_color}
                strokeWidth={1 / view.scale}
                opacity={scene.grid_opacity}
                sceneFunc={(ctx, shape) => {
                  ctx.beginPath()
                  for (let x = ((offX % cell) + cell) % cell; x <= mapW; x += cell) {
                    ctx.moveTo(x, 0)
                    ctx.lineTo(x, mapH)
                  }
                  for (let y = ((offY % cell) + cell) % cell; y <= mapH; y += cell) {
                    ctx.moveTo(0, y)
                    ctx.lineTo(mapW, y)
                  }
                  ctx.strokeShape(shape)
                }}
              />
            )}
          </Layer>
          {/* Imagens livres: abaixo das áreas e dos tokens; só o mestre clica nelas. */}
          <Layer listening={isGm && mode === 'ponteiro' && held === null}>
            {images.map((im) => (
              <ImageNode
                key={im.id}
                image={im}
                editable={isGm}
                selected={im.id === selectedImage?.id}
                onSelect={() => {
                  setSelectedImageId(im.id)
                  onSelect([])
                }}
                onChange={(patch) => onUpdateImage(im.id, patch)}
              />
            ))}
          </Layer>
          <Layer listening={!aiming}>
            {areas.map((a) => (
              <AreaNode
                key={a.id}
                shape={a}
                color={a.color}
                sprite={a.sprite ? { url: a.sprite, mode: a.sprite_mode, frames: a.sprite_frames } : null}
                hidden={hiddenAreaIds.includes(a.id)}
                cell={cell}
                offX={offX}
                offY={offY}
                scale={view.scale}
                label={hoverArea === a.id ? `${KIND_LABEL[a.kind]} ${sizeLabel(a.kind, a.size)} · ${a.author}` : null}
                onHover={(on) => setHoverArea(on ? a.id : null)}
                onDelete={canDelete(a) ? () => onDeleteAreas([a.id]) : undefined}
              />
            ))}
          </Layer>
          <Layer listening={!aiming}>
            {tokens.map((t) => {
              const character = t.character_id ? (charById.get(t.character_id) ?? null) : null
              return (
                <TokenNode
                  key={t.id}
                  token={t}
                  character={character}
                  auras={auras.filter((a) => a.token_id === t.id)}
                  cell={cell}
                  scale={view.scale}
                  nodes={tokenNodes}
                  draggable={canMove(t)}
                  selected={selectedIds.includes(t.id)}
                  onPress={() => {
                    setSelectedImageId(null)
                    // Apertar um token já selecionado mantém o grupo, para poder arrastar todos.
                    if (!selectedIds.includes(t.id)) onSelect([t.id])
                  }}
                  onClick={() => {
                    setSelectedImageId(null)
                    onSelect([t.id])
                  }}
                  onDrop={(x, y) => dropTokens(t, x, y)}
                  onDragging={(x, y) => dragTokens(t, x, y, character?.color ?? t.color)}
                />
              )
            })}
          </Layer>
          <Layer listening={false}>
            {marquee?.moved && (
              <Rect
                x={Math.min(marquee.from.x, marquee.to.x)}
                y={Math.min(marquee.from.y, marquee.to.y)}
                width={Math.abs(marquee.to.x - marquee.from.x)}
                height={Math.abs(marquee.to.y - marquee.from.y)}
                fill="rgba(255, 210, 63, 0.15)"
                stroke="#ffd23f"
                strokeWidth={1.5 / view.scale}
              />
            )}
            {drag && <MoveRuler {...drag} cell={cell} scale={view.scale} />}
            {originOnly && (
              <Rect
                x={offX + originOnly[0] * cell}
                y={offY + originOnly[1] * cell}
                width={cell}
                height={cell}
                stroke={placeColor}
                strokeWidth={2 / view.scale}
                dash={[6 / view.scale, 4 / view.scale]}
              />
            )}
            {varios &&
              alvosMarcados.map((t) => (
                <TargetMark key={t.id} x={t.x + (t.size * cell) / 2} y={t.y + (t.size * cell) / 2} size={t.size} label="✓" color={hab.color} cell={cell} scale={view.scale} />
              ))}
            {targeting && aiming && pointer && <TargetMark {...targetAt(pointer)} label={hab.name} color={hab.color} cell={cell} scale={view.scale} />}
            {preview && (
              <AreaNode
                shape={preview}
                color={placeColor}
                sprite={hab?.sprite ?? null}
                cell={cell}
                offX={offX}
                offY={offY}
                scale={view.scale}
                label={`${hab ? `${hab.name} · ` : `${KIND_LABEL[preview.kind]} `}${sizeLabel(preview.kind, preview.size)}`}
                dashed
              />
            )}
          </Layer>
          {/* Sem suavização: os sprites são pixel art. */}
          <Layer listening={false} imageSmoothingEnabled={false}>
            {effects.map((fx) => (
              <SpellEffectNode key={fx.id} effect={fx} cell={cell} offX={offX} offY={offY} onDone={onEffectDone} onLand={onEffectLand} />
            ))}
          </Layer>
        </Stage>
      )}
      {isGm && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addImageFiles(Array.from(e.target.files ?? []))
            e.target.value = ''
          }}
        />
      )}
      <AreaToolbar
        tool={tool}
        onTool={chooseTool}
        mode={mode}
        onNav={(nav) => {
          chooseTool(null)
          setPrefs((p) => ({ ...p, nav }))
        }}
        size={tool ? prefs.sizes[tool] : 1}
        onSize={(n) => tool && setPrefs((p) => ({ ...p, sizes: { ...p.sizes, [tool]: n } }))}
        unit={prefs.unit}
        onUnit={(unit) => setPrefs((p) => ({ ...p, unit }))}
        color={areaColor}
        myColor={myColor}
        onColor={(c) => setPrefs((p) => ({ ...p, color: c }))}
        hasMine={mine.length > 0}
        hasAny={areas.length > 0}
        isGm={isGm}
        onClearMine={() => onDeleteAreas(mine.map((a) => a.id))}
        onClearAll={() => {
          if (confirm('Apagar todas as áreas desta cena?')) onDeleteAreas(areas.map((a) => a.id))
        }}
        extra={
          isGm && (
            <div className="area-clear">
              <button className="small" title="Imagem só informativa, sem regras. Também dá para arrastar arquivos para o mapa ou colar com Ctrl+V." onClick={() => fileRef.current?.click()}>
                🖼 Pôr imagem
              </button>
              {selectedImage && (
                <button
                  className="small danger"
                  onClick={() => {
                    onDeleteImage(selectedImage.id)
                    setSelectedImageId(null)
                  }}
                >
                  Tirar imagem
                </button>
              )}
              {removiveis.length > 0 && (
                <button className="small danger" title="Tirar da cena (Delete)" onClick={tirarTokens}>
                  {removiveis.length > 1 ? `Tirar ${removiveis.length} tokens` : 'Tirar token'}
                </button>
              )}
            </div>
          )
        }
      />
      {varios && (
        <div className="map-box">
          <span>
            <strong>{hab.name}</strong>:{' '}
            {alvosMarcados.length ? alvosMarcados.map(nomeToken).join(', ') : 'clique em cada alvo no mapa'}
          </span>
          <button className="rolar" disabled={!alvosMarcados.length} onClick={lancarNosMarcados}>
            Lançar{alvosMarcados.length > 0 && ` em ${alvosMarcados.length}`}
          </button>
          <button onClick={() => setHab(null)}>Cancelar</button>
        </div>
      )}
      {tokenSel && aurasSel.length > 0 && (
        <div className="map-box">
          <strong>{nomeToken(tokenSel)}</strong>
          {aurasSel.map((a) => (
            <span key={a.id} className="efeito">
              <span className="dot" style={{ background: a.color }} />
              {a.nome}
              {canRemoveAura(a) && (
                <button className="small" title={`Remover ${a.nome}`} onClick={() => onRemoveAuras([a.id])}>
                  Remover
                </button>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="map-hint">
        {targeting && aiming
          ? `${hab.name}: clique ${varios ? 'em cada alvo e depois em Lançar' : hab.invocacao && !hab.aura ? 'onde os ajudantes aparecem' : 'no alvo'} · Esc: desistir, sem gastar PM`
          : tool && aiming
          ? `${hab ? `${hab.name}: ` : ''}${
              anchor
                ? 'Clique para escolher a direção e colocar · Esc ou botão direito: escolher outra casa'
                : tool === 'cone' || tool === 'linha'
                  ? `Clique na casa de quem usa a habilidade · ${sair}`
                  : `Clique para colocar · ${sair} · Arraste o fundo: mover o mapa`
            }`
          : selectedImage
            ? 'Imagem: arraste para mover, puxe os cantos para redimensionar · Delete: tirar · Esc: soltar'
            : removiveis.length > 0
              ? 'Token selecionado: arraste para mover · Delete: tirar da cena · Clique no fundo: soltar'
            : mode === 'mao'
              ? 'Mãozinha: arraste o fundo para mover o mapa, ou um token para movê-lo · Segure Shift: selecionar tokens · Roda do mouse: zoom'
              : 'Ponteiro: arraste no fundo para selecionar tokens · Segure Espaço: mover o mapa · Roda do mouse: zoom'}
      </div>
    </div>
  )
}

type ImageNodeProps = {
  image: SceneImage
  editable: boolean
  selected: boolean
  onSelect: () => void
  onChange: (patch: { x?: number; y?: number; width?: number; height?: number }) => void
}

/** Imagem livre no mapa. O mestre arrasta (sem prender no grid) e redimensiona pelos cantos, mantendo a proporção. */
function ImageNode({ image, editable, selected, onSelect, onChange }: ImageNodeProps) {
  const [img] = useImage(image.url, 'anonymous')
  const nodeRef = useRef<Konva.Image>(null)
  const trRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    const tr = trRef.current
    const node = nodeRef.current
    if (!selected || !tr || !node) return
    tr.nodes([node])
    tr.getLayer()?.batchDraw()
  }, [selected, img])

  if (!img) return null
  return (
    <>
      <KImage
        ref={nodeRef}
        image={img}
        x={image.x}
        y={image.y}
        width={image.width}
        height={image.height}
        draggable={editable}
        onMouseDown={(e) => {
          e.cancelBubble = true
          onSelect()
        }}
        onTap={onSelect}
        onMouseEnter={(e) => {
          const c = e.target.getStage()?.container()
          if (c && editable) c.style.cursor = 'move'
        }}
        onMouseLeave={(e) => {
          const c = e.target.getStage()?.container()
          if (c) c.style.cursor = ''
        }}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
        onTransformEnd={() => {
          const node = nodeRef.current
          if (!node) return
          const width = Math.max(4, node.width() * node.scaleX())
          const height = Math.max(4, node.height() * node.scaleY())
          node.scale({ x: 1, y: 1 })
          node.size({ width, height })
          onChange({ x: node.x(), y: node.y(), width, height })
        }}
      />
      {selected && editable && (
        <Transformer
          ref={trRef}
          rotateEnabled={false}
          keepRatio
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          borderStroke="#ffd23f"
          anchorStroke="#ffd23f"
          ignoreStroke
          boundBoxFunc={(oldBox, box) => (Math.abs(box.width) < 8 || Math.abs(box.height) < 8 ? oldBox : box)}
        />
      )}
    </>
  )
}

/** Menor letra do nome do token, em pixels da tela. */
const NOME_MIN = 10
/** Limite desse mínimo, em casas: com o mapa muito pequeno (celular), letra maior faria os nomes se cobrirem. */
const NOME_CASA = 0.42

type TokenProps = {
  token: Token
  character: Character | null
  auras: Aura[]
  cell: number
  /** Zoom do mapa: o nome busca ter ao menos NOME_MIN na tela. */
  scale: number
  /** Registro dos nós no mapa, para mover a seleção inteira durante o arraste. */
  nodes: RefObject<Map<string, Konva.Group>>
  draggable: boolean
  selected: boolean
  /** Botão apertado no token (antes de saber se é clique ou arraste). */
  onPress: () => void
  /** Clique sem arrastar. */
  onClick: () => void
  onDrop: (x: number, y: number) => void
  onDragging: (x: number, y: number) => void
}

function TokenNode({ token, character, auras, cell, scale, nodes, draggable, selected, onPress, onClick, onDrop, onDragging }: TokenProps) {
  const url = token.image_url ?? character?.image_url ?? ''
  const [img] = useImage(url, 'anonymous')
  const d = cell * token.size
  const r = d / 2
  const color = character?.color ?? token.color
  const name = character?.name ?? token.label ?? ''

  // Posição controlada aqui (e não pela prop x/y) para animar quando o token muda de lugar em outra tela.
  const groupRef = useRef<Konva.Group>(null)
  const placed = useRef(false)
  useLayoutEffect(() => {
    const node = groupRef.current
    if (!node) return
    const map = nodes.current
    map.set(token.id, node)
    return () => {
      map.delete(token.id)
    }
  }, [nodes, token.id])
  useLayoutEffect(() => {
    const node = groupRef.current
    if (!node) return
    const to = { x: token.x, y: token.y }
    if (!placed.current) {
      placed.current = true
      node.position(to)
      return
    }
    // Quem arrastou já está no lugar certo; quem está arrastando agora não é interrompido.
    if (node.isDragging()) return
    const from = node.position()
    const dx = Math.round((to.x - from.x) / cell)
    const dy = Math.round((to.y - from.y) / cell)
    const steps = Math.abs(dx) + Math.abs(dy)
    if (steps === 0) {
      node.position(to)
      return
    }
    // Mesmo caminho da régua: diagonal primeiro, depois reto. ~0,12 s por quadrado, entre 0,3 s e 1,5 s.
    const total = Math.min(1.5, Math.max(0.3, steps * 0.12))
    const diag = Math.min(Math.abs(dx), Math.abs(dy))
    const mid = { x: from.x + Math.sign(dx) * diag * cell, y: from.y + Math.sign(dy) * diag * cell }
    const leg1 = (2 * diag) / steps
    let tween: Konva.Tween | null = null
    // Terminada a animação, não há o que desfazer: senão o próximo movimento partiria daqui, e não de onde o token está.
    const finish = () => {
      tween?.destroy()
      tween = null
    }
    const second = () => {
      tween = new Konva.Tween({ node, ...to, duration: total * (1 - leg1), easing: Konva.Easings.EaseOut, onFinish: finish })
      tween.play()
    }
    if (diag > 0 && (mid.x !== to.x || mid.y !== to.y)) {
      tween = new Konva.Tween({ node, ...mid, duration: total * leg1, easing: Konva.Easings.EaseIn, onFinish: second })
      tween.play()
    } else {
      tween = new Konva.Tween({ node, ...to, duration: total, easing: Konva.Easings.EaseInOut, onFinish: finish })
      tween.play()
    }
    return () => {
      if (!tween) return
      tween.destroy()
      node.position(to)
    }
  }, [token.x, token.y, cell])

  // Cabe a imagem inteira no espaço do token, mantendo a proporção.
  const fit = img
    ? (() => {
        const s = Math.min(d / img.width, d / img.height)
        const w = img.width * s
        const h = img.height * s
        return { x: (d - w) / 2, y: (d - h) / 2, w, h }
      })()
    : null

  return (
    <Group
      ref={groupRef}
      draggable={draggable}
      onMouseDown={onPress}
      onClick={(e) => {
        if (e.evt.button === 0) onClick()
      }}
      onTap={onClick}
      onMouseEnter={(e) => {
        const c = e.target.getStage()?.container()
        if (c && draggable) c.style.cursor = 'grab'
      }}
      onMouseLeave={(e) => {
        const c = e.target.getStage()?.container()
        if (c) c.style.cursor = ''
      }}
      onDragMove={(e) => onDragging(e.target.x(), e.target.y())}
      onDragEnd={(e) => onDrop(e.target.x(), e.target.y())}
    >
      <TokenAura auras={auras} d={d} />
      {img && fit ? (
        // Imagem desenhada como está, sem borda nem recorte (as artes já trazem a própria moldura).
        <KImage image={img} x={fit.x} y={fit.y} width={fit.w} height={fit.h} />
      ) : (
        <Circle
          x={r}
          y={r}
          radius={r * 0.92}
          fill={color}
          stroke="#111"
          strokeWidth={Math.max(2, d * 0.04)}
          shadowColor="black"
          shadowBlur={6}
          shadowOpacity={0.6}
        />
      )}
      <TokenAura auras={auras} d={d} frente />
      {selected && (
        <Rect
          width={d}
          height={d}
          stroke="#ffd23f"
          strokeWidth={Math.max(2, d * 0.03)}
          dash={[d * 0.1, d * 0.06]}
          cornerRadius={d * 0.08}
          listening={false}
        />
      )}
      {!img && (
        <Text
          text={initials(name)}
          width={d}
          height={d}
          align="center"
          verticalAlign="middle"
          fontSize={d * 0.36}
          fontStyle="bold"
          fill="#fff"
          listening={false}
        />
      )}
      <Text
        text={name}
        y={d + 2}
        x={-cell}
        width={d + cell * 2}
        align="center"
        fontSize={Math.max(10, cell * 0.22, Math.min(NOME_MIN / scale, cell * NOME_CASA))}
        fill="#fff"
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={1}
        listening={false}
      />
    </Group>
  )
}

type AreaNodeProps = {
  shape: AreaShape
  color: string
  cell: number
  offX: number
  offY: number
  scale: number
  label: string | null
  dashed?: boolean
  /** Imagem da área (da habilidade), desenhada abaixo dos tokens: repetida em cada casa ou uma só cobrindo a área. */
  sprite?: AreaSprite | null
  /** Montada, mas invisível (a imagem já carrega antes de aparecer). */
  hidden?: boolean
  onHover?: (on: boolean) => void
  onDelete?: () => void
}

/** Desenha os quadrados afetados por uma área, com contorno só na borda externa. */
function AreaNode({ shape, color, cell, offX, offY, scale, label, dashed, sprite, hidden, onHover, onDelete }: AreaNodeProps) {
  const sheet = sprite ?? null
  const [spriteImg] = useImage(sheet?.url ?? '', 'anonymous')
  const spriteRef = useRef<Konva.Shape>(null)
  const frames = sheet?.frames ?? 1
  const frameMs = AREA_FRAME_MS
  // Folha animada: o quadro vem do relógio (todas as áreas iguais ficam em sincronia); o intervalo só redesenha.
  useEffect(() => {
    if (!spriteImg || frames <= 1) return
    const id = window.setInterval(() => spriteRef.current?.getLayer()?.batchDraw(), frameMs)
    return () => window.clearInterval(id)
  }, [spriteImg, frames, frameMs])
  const cells = areaCells(shape)
  const set = new Set(cells.map(([c, r]) => `${c},${r}`))
  const has = (c: number, r: number) => set.has(`${c},${r}`)
  const X = (c: number) => offX + c * cell
  const Y = (r: number) => offY + r * cell

  // Ponto de origem: interseção (esfera) ou centro da casa de quem usa (cone e linha).
  const origin =
    shape.kind === 'esfera'
      ? { x: X(shape.gx), y: Y(shape.gy) }
      : shape.kind === 'quadrado'
        ? null
        : { x: X(shape.gx + 0.5), y: Y(shape.gy + 0.5) }

  const top = cells.reduce((m, [, r]) => Math.min(m, r), Infinity)
  const left = cells.reduce((m, [c]) => Math.min(m, c), Infinity)
  const right = cells.reduce((m, [c]) => Math.max(m, c), -Infinity)

  return (
    <Group name="area" visible={!hidden}>
      <Shape
        fill={color}
        opacity={spriteImg ? (sheet?.mode === 'geral' ? 0.1 : 0.15) : dashed ? 0.3 : 0.35}
        sceneFunc={(ctx, s) => {
          ctx.beginPath()
          for (const [c, r] of cells) ctx.rect(X(c), Y(r), cell, cell)
          ctx.fillStrokeShape(s)
        }}
        onMouseEnter={(e) => {
          onHover?.(true)
          const c = e.target.getStage()?.container()
          if (c && onDelete) c.style.cursor = 'context-menu'
        }}
        onMouseLeave={(e) => {
          onHover?.(false)
          const c = e.target.getStage()?.container()
          if (c) c.style.cursor = ''
        }}
        onContextMenu={(e) => {
          e.evt.preventDefault()
          e.cancelBubble = true
          onDelete?.()
        }}
        listening={Boolean(onHover || onDelete)}
      />
      {spriteImg && (
        <Shape
          ref={spriteRef}
          listening={false}
          sceneFunc={(ctx) => {
            // Faixa de quadros lado a lado: cada quadro tem a largura da imagem dividida pelo número de quadros.
            const fw = spriteImg.width / frames
            const fh = spriteImg.height
            const sx = (Math.floor(performance.now() / frameMs) % frames) * fw
            if (sheet?.mode === 'geral' && shape.kind === 'cone') {
              // A imagem aponta para a direita: gira com a ponta na borda da casa de quem usa e só aparece nas casas da área.
              const [dx, dy] = [Math.cos((shape.dir * Math.PI) / 4), Math.sin((shape.dir * Math.PI) / 4)]
              const diagonal = shape.dir % 2 !== 0
              const n = shape.size * cell
              // Na diagonal o cone do livro é um triângulo: mais curto e mais aberto que o reto.
              const [w, h] = diagonal ? [n * 0.85, n * 1.6] : [n, n * 1.15]
              const start = diagonal ? cell * Math.SQRT1_2 : cell / 2
              ctx.save()
              ctx.beginPath()
              for (const [c, r] of cells) ctx.rect(X(c), Y(r), cell, cell)
              ctx.clip()
              ctx.translate(X(shape.gx + 0.5) + dx * start, Y(shape.gy + 0.5) + dy * start)
              ctx.rotate((shape.dir * Math.PI) / 4)
              ctx.drawImage(spriteImg, sx, 0, fw, fh, 0, -h / 2, w, h)
              ctx.restore()
              return
            }
            if (sheet?.mode === 'geral') {
              // Uma imagem só, esticada no quadrado que contém a área (centrado nela).
              const w = right + 1 - left
              const h = Math.max(...cells.map(([, r]) => r)) + 1 - top
              const n = Math.max(w, h)
              ctx.drawImage(spriteImg, sx, 0, fw, fh, X(left + (w - n) / 2), Y(top + (h - n) / 2), n * cell, n * cell)
              return
            }
            for (const [c, r] of cells) ctx.drawImage(spriteImg, sx, 0, fw, fh, X(c), Y(r), cell, cell)
          }}
        />
      )}
      <Shape
        listening={false}
        stroke={color}
        strokeWidth={2 / scale}
        dash={dashed ? [8 / scale, 5 / scale] : undefined}
        sceneFunc={(ctx, s) => {
          ctx.beginPath()
          for (const [c, r] of cells) {
            if (!has(c, r - 1)) {
              ctx.moveTo(X(c), Y(r))
              ctx.lineTo(X(c + 1), Y(r))
            }
            if (!has(c, r + 1)) {
              ctx.moveTo(X(c), Y(r + 1))
              ctx.lineTo(X(c + 1), Y(r + 1))
            }
            if (!has(c - 1, r)) {
              ctx.moveTo(X(c), Y(r))
              ctx.lineTo(X(c), Y(r + 1))
            }
            if (!has(c + 1, r)) {
              ctx.moveTo(X(c + 1), Y(r))
              ctx.lineTo(X(c + 1), Y(r + 1))
            }
          }
          ctx.strokeShape(s)
        }}
      />
      {origin && <Circle listening={false} x={origin.x} y={origin.y} radius={5 / scale} fill={color} stroke="#fff" strokeWidth={1.5 / scale} />}
      {label && cells.length > 0 && (
        <Text
          listening={false}
          text={label}
          x={X(left)}
          y={Y(top) - 22 / scale}
          width={Math.max(X(right + 1) - X(left), 260 / scale)}
          fontSize={13 / scale}
          fontStyle="bold"
          fill="#fff"
          shadowColor="black"
          shadowBlur={4}
          shadowOpacity={1}
        />
      )}
    </Group>
  )
}

/** Mira de uma habilidade sem área: casa ou token sob o mouse. */
function TargetMark({ x, y, size, label, color, cell, scale }: { x: number; y: number; size: number; label: string; color: string; cell: number; scale: number }) {
  const d = size * cell
  return (
    <Group>
      <Rect x={x - d / 2} y={y - d / 2} width={d} height={d} stroke={color} strokeWidth={3 / scale} dash={[8 / scale, 5 / scale]} />
      <Text
        text={label}
        x={x - 150 / scale}
        y={y - d / 2 - 22 / scale}
        width={300 / scale}
        align="center"
        fontSize={13 / scale}
        fontStyle="bold"
        fill="#fff"
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={1}
      />
    </Group>
  )
}

type RulerProps = {
  from: { x: number; y: number }
  to: { x: number; y: number }
  d: number // lado do token em pixels
  color: string
  cell: number
  scale: number
}

/**
 * Seta do movimento enquanto o token é arrastado.
 * Mesma regra da linha de área: só reto ou a 45°, e cada passo na diagonal custa o dobro
 * ("mover-se na diagonal custa o dobro"). Por isso a distância é |dx| + |dy| quadrados, e o
 * caminho desenhado é a diagonal primeiro e depois a reta.
 */
function MoveRuler({ from, to, d, color, cell, scale }: RulerProps) {
  const dx = Math.round((to.x - from.x) / cell)
  const dy = Math.round((to.y - from.y) / cell)
  if (dx === 0 && dy === 0) return null
  const diag = Math.min(Math.abs(dx), Math.abs(dy))
  const sx = from.x + d / 2
  const sy = from.y + d / 2
  const mx = sx + Math.sign(dx) * diag * cell
  const my = sy + Math.sign(dy) * diag * cell
  const ex = to.x + d / 2
  const ey = to.y + d / 2
  const points = diag > 0 && (mx !== ex || my !== ey) ? [sx, sy, mx, my, ex, ey] : [sx, sy, ex, ey]
  const squares = Math.abs(dx) + Math.abs(dy)
  const label = `${squares} ${squares === 1 ? 'quadrado' : 'quadrados'} · ${formatMeters(squares * SQUARE_M)}`
  const w = 3 / scale
  return (
    <Group>
      <Arrow
        points={points}
        stroke="#000"
        fill="#000"
        strokeWidth={w + 3 / scale}
        pointerLength={14 / scale}
        pointerWidth={14 / scale}
        lineJoin="round"
        lineCap="round"
        opacity={0.6}
      />
      <Arrow
        points={points}
        stroke={color}
        fill={color}
        strokeWidth={w}
        pointerLength={12 / scale}
        pointerWidth={12 / scale}
        lineJoin="round"
        lineCap="round"
      />
      <Circle x={sx} y={sy} radius={5 / scale} fill={color} stroke="#000" strokeWidth={1.5 / scale} />
      <Text
        text={label}
        x={ex + 14 / scale}
        y={ey - 26 / scale}
        fontSize={15 / scale}
        fontStyle="bold"
        fill="#fff"
        padding={4 / scale}
        shadowColor="black"
        shadowBlur={6}
        shadowOpacity={1}
      />
    </Group>
  )
}
