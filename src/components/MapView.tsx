import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Arrow, Circle, Group, Image as KImage, Layer, Rect, Shape, Stage, Text } from 'react-konva'
import Konva from 'konva'
import useImage from 'use-image'
import type { Area, AreaKind, Character, Scene, Token } from '../lib/types'
import { KIND_LABEL, areaCells, formatMeters, metersToSquares, SQUARE_M, sizeLabel, snapDir8, type AreaShape, type Cell } from '../lib/areas'
import type { Spell } from '../lib/spells'
import { AREA_SPRITES, type AreaSpriteId } from '../lib/sprites'
import { SpellEffectNode } from './SpellEffectNode'
import type { SpellEffect } from '../hooks/useSpellEffects'
import { initials } from './Avatar'
import { AreaToolbar, type AreaUnit } from './AreaToolbar'

// Área usada quando a cena não tem imagem de mapa.
const BLANK_W = 2100
const BLANK_H = 1400

type Props = {
  scene: Scene
  tokens: Token[]
  characters: Character[]
  isGm: boolean
  myCharacterId: string | null
  selectedId: string | null
  onSelect: (id: string | null) => void
  onMove: (id: string, x: number, y: number) => void
  areas: Area[]
  myColor: string
  onPlaceArea: (shape: AreaShape, color: string) => void
  onDeleteAreas: (ids: string[]) => void
  /** Magia escolhida na aba Magias: mira com a área já configurada, só nesta tela. */
  spell: Spell | null
  /** Há um token de quem lança (o do jogador, ou o selecionado pelo mestre). */
  hasCaster: boolean
  onCastSpell: (shape: AreaShape) => void
  onCancelSpell: () => void
  effects: SpellEffect[]
  onEffectDone: (id: string) => void
  onEffectLand: (id: string) => void
  /** Áreas de magias cujo projétil ainda não chegou: já estão no banco, mas não aparecem. */
  hiddenAreaIds: string[]
}

// Tamanho inicial de cada forma, em quadrados (exemplos comuns do livro).
const DEFAULT_SIZES: Record<AreaKind, number> = { esfera: 4, cone: 6, linha: 20, quadrado: 2 }
const TOOL_KEY = 'rpg.areaTool'

type ToolPrefs = { sizes: Record<AreaKind, number>; unit: AreaUnit; color: string | null }

function loadToolPrefs(): ToolPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(TOOL_KEY) ?? '{}')
    const color = typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : null
    return { sizes: { ...DEFAULT_SIZES, ...(raw.sizes ?? {}) }, unit: raw.unit === 'q' ? 'q' : 'm', color }
  } catch {
    return { sizes: DEFAULT_SIZES, unit: 'm', color: null }
  }
}

export function MapView({
  scene,
  tokens,
  characters,
  isGm,
  myCharacterId,
  selectedId,
  onSelect,
  onMove,
  areas,
  myColor,
  onPlaceArea,
  onDeleteAreas,
  spell,
  hasCaster,
  onCastSpell,
  onCancelSpell,
  effects,
  onEffectDone,
  onEffectLand,
  hiddenAreaIds,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [mapImg] = useImage(scene.map_url ?? '', 'anonymous')
  const mapW = scene.map_url ? (mapImg?.width ?? 0) : BLANK_W
  const mapH = scene.map_url ? (mapImg?.height ?? 0) : BLANK_H
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 })
  const fittedKey = useRef('')

  // Ferramenta de área: tudo aqui é local até o clique que coloca a área.
  const [toolState, setTool] = useState<AreaKind | null>(null)
  // Com uma magia escolhida, a ferramenta de área fica de lado.
  const tool = spell ? null : toolState
  const aiming = tool !== null || spell !== null
  const [prefs, setPrefs] = useState(loadToolPrefs)
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const [anchor, setAnchor] = useState<Cell | null>(null) // casa de origem do cone/linha
  const [hoverArea, setHoverArea] = useState<string | null>(null)
  // Régua do arraste de token: só na tela de quem arrasta.
  const [drag, setDrag] = useState<{ from: { x: number; y: number }; to: { x: number; y: number }; d: number; color: string } | null>(null)

  useEffect(() => {
    localStorage.setItem(TOOL_KEY, JSON.stringify(prefs))
  }, [prefs])

  function chooseTool(t: AreaKind | null) {
    setTool(t)
    setAnchor(null)
    if (spell) onCancelSpell()
  }

  useEffect(() => {
    if (!spell) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelSpell()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [spell, onCancelSpell])

  useEffect(() => {
    if (!tool) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (anchor) setAnchor(null)
      else setTool(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tool, anchor])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Enquadra o mapa inteiro ao abrir uma cena.
  useEffect(() => {
    const key = `${scene.id}|${mapW}x${mapH}`
    if (!size.w || !mapW || fittedKey.current === key) return
    fittedKey.current = key
    const scale = Math.min(size.w / mapW, size.h / mapH) * 0.95
    setView({ scale, x: (size.w - mapW * scale) / 2, y: (size.h - mapH * scale) / 2 })
  }, [scene.id, mapW, mapH, size.w, size.h])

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
  const spellShape = (g: { c: number; r: number }): AreaShape | null =>
    spell ? { kind: spell.area.kind, size: metersToSquares(spell.area.meters), gx: Math.round(g.c), gy: Math.round(g.r), dir: 0 } : null
  if (spell && pointer) {
    preview = spellShape(toGrid(pointer))
  } else if (tool && pointer) {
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

  function handleMapClick(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if (!tool && !spell) return
    if ('button' in e.evt && e.evt.button !== 0) return
    if (spell && e.target !== e.target.getStage()) return // clique num token: só escolhe quem lança
    const stage = e.target.getStage()
    const p = stage?.getRelativePointerPosition()
    if (!p) return
    const g = toGrid(p)
    const target = spellShape(g)
    if (target) {
      if (!hasCaster) return
      onCastSpell(target)
      return
    }
    if (!tool) return
    const size = prefs.sizes[tool]
    if (tool === 'esfera') {
      onPlaceArea({ kind: tool, size, gx: Math.round(g.c), gy: Math.round(g.r), dir: 0 }, areaColor)
    } else if (tool === 'quadrado') {
      onPlaceArea({ kind: tool, size, gx: Math.round(g.c - size / 2), gy: Math.round(g.r - size / 2), dir: 0 }, areaColor)
    } else if (!anchor) {
      setAnchor([Math.floor(g.c), Math.floor(g.r)])
    } else {
      const angle = Math.atan2(g.r - (anchor[1] + 0.5), g.c - (anchor[0] + 0.5))
      onPlaceArea({ kind: tool, size, gx: anchor[0], gy: anchor[1], dir: snapDir8(angle) }, areaColor)
      setAnchor(null)
    }
  }

  return (
    <div ref={wrapRef} className="map-wrap">
      {size.w > 0 && (
        <Stage
          width={size.w}
          height={size.h}
          x={view.x}
          y={view.y}
          scaleX={view.scale}
          scaleY={view.scale}
          draggable
          onWheel={onWheel}
          onDragEnd={onStageDragEnd}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage() && !aiming) onSelect(null)
          }}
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
          <Layer listening={!aiming}>
            {areas.map((a) => (
              <AreaNode
                key={a.id}
                shape={a}
                color={a.color}
                sprite={a.sprite}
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
          <Layer listening={!tool}>
            {tokens.map((t) => {
              const character = t.character_id ? (charById.get(t.character_id) ?? null) : null
              return (
                <TokenNode
                  key={t.id}
                  token={t}
                  character={character}
                  cell={cell}
                  offX={offX}
                  offY={offY}
                  draggable={isGm || (myCharacterId !== null && t.character_id === myCharacterId)}
                  selected={t.id === selectedId}
                  onSelect={onSelect}
                  onMove={(id, x, y) => {
                    setDrag(null)
                    onMove(id, x, y)
                  }}
                  onDragging={(from, to) =>
                    setDrag({ from, to, d: cell * t.size, color: character?.color ?? t.color })
                  }
                />
              )
            })}
          </Layer>
          <Layer listening={false}>
            {drag && <MoveRuler {...drag} cell={cell} scale={view.scale} />}
            {originOnly && (
              <Rect
                x={offX + originOnly[0] * cell}
                y={offY + originOnly[1] * cell}
                width={cell}
                height={cell}
                stroke={areaColor}
                strokeWidth={2 / view.scale}
                dash={[6 / view.scale, 4 / view.scale]}
              />
            )}
            {preview && (
              <AreaNode
                shape={preview}
                color={spell ? spell.color : areaColor}
                cell={cell}
                offX={offX}
                offY={offY}
                scale={view.scale}
                label={
                  spell
                    ? `${spell.name} · ${sizeLabel(preview.kind, preview.size)}`
                    : `${KIND_LABEL[preview.kind]} ${sizeLabel(preview.kind, preview.size)}`
                }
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
      <AreaToolbar
        tool={tool}
        onTool={chooseTool}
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
      />
      <div className="map-hint">
        {spell
          ? hasCaster
            ? `${spell.name}: clique no ponto do mapa para lançar · Esc: cancelar`
            : `${spell.name}: clique no token de quem lança · Esc: cancelar`
          : tool
          ? anchor
            ? 'Clique para escolher a direção e colocar · Esc ou botão direito: escolher outra casa'
            : tool === 'cone' || tool === 'linha'
              ? 'Clique na casa de quem usa a habilidade · Esc: sair da ferramenta'
              : 'Clique para colocar · Esc: sair da ferramenta · Arraste o fundo: mover o mapa'
          : 'Roda do mouse: zoom · Arraste o fundo: mover o mapa'}
      </div>
    </div>
  )
}

type TokenProps = {
  token: Token
  character: Character | null
  cell: number
  offX: number
  offY: number
  draggable: boolean
  selected: boolean
  onSelect: (id: string) => void
  onMove: (id: string, x: number, y: number) => void
  onDragging: (from: { x: number; y: number }, to: { x: number; y: number }) => void
}

function TokenNode({ token, character, cell, offX, offY, draggable, selected, onSelect, onMove, onDragging }: TokenProps) {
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
    const second = () => {
      tween = new Konva.Tween({ node, ...to, duration: total * (1 - leg1), easing: Konva.Easings.EaseOut })
      tween.play()
    }
    if (diag > 0 && (mid.x !== to.x || mid.y !== to.y)) {
      tween = new Konva.Tween({ node, ...mid, duration: total * leg1, easing: Konva.Easings.EaseIn, onFinish: second })
      tween.play()
    } else {
      tween = new Konva.Tween({ node, ...to, duration: total, easing: Konva.Easings.EaseInOut })
      tween.play()
    }
    return () => {
      tween?.destroy()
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
      onMouseDown={() => onSelect(token.id)}
      onTap={() => onSelect(token.id)}
      onMouseEnter={(e) => {
        const c = e.target.getStage()?.container()
        if (c && draggable) c.style.cursor = 'grab'
      }}
      onMouseLeave={(e) => {
        const c = e.target.getStage()?.container()
        if (c) c.style.cursor = ''
      }}
      onDragMove={(e) => {
        const node = e.target
        const nx = offX + Math.round((node.x() - offX) / cell) * cell
        const ny = offY + Math.round((node.y() - offY) / cell) * cell
        onDragging({ x: token.x, y: token.y }, { x: nx, y: ny })
      }}
      onDragEnd={(e) => {
        const node = e.target
        const nx = offX + Math.round((node.x() - offX) / cell) * cell
        const ny = offY + Math.round((node.y() - offY) / cell) * cell
        node.position({ x: nx, y: ny })
        onMove(token.id, nx, ny)
      }}
    >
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
        fontSize={Math.max(10, cell * 0.22)}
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
  /** Imagem repetida em cada casa (AREA_SPRITES), desenhada abaixo dos tokens. */
  sprite?: string | null
  /** Montada, mas invisível (a imagem já carrega antes de aparecer). */
  hidden?: boolean
  onHover?: (on: boolean) => void
  onDelete?: () => void
}

/** Desenha os quadrados afetados por uma área, com contorno só na borda externa. */
function AreaNode({ shape, color, cell, offX, offY, scale, label, dashed, sprite, hidden, onHover, onDelete }: AreaNodeProps) {
  const sheet = sprite && sprite in AREA_SPRITES ? AREA_SPRITES[sprite as AreaSpriteId] : null
  const [spriteImg] = useImage(sheet?.url ?? '', 'anonymous')
  const spriteRef = useRef<Konva.Shape>(null)
  const frames = sheet?.frames ?? 1
  const frameMs = sheet?.frameMs ?? 100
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
    <Group visible={!hidden}>
      <Shape
        fill={color}
        opacity={spriteImg ? 0.15 : dashed ? 0.3 : 0.35}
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
            const side = spriteImg.height
            const sx = (Math.floor(performance.now() / frameMs) % frames) * side
            for (const [c, r] of cells) ctx.drawImage(spriteImg, sx, 0, side, side, X(c), Y(r), cell, cell)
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
