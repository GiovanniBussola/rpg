import { useEffect, useRef, useState } from 'react'
import { Circle, Group, Image as KImage, Layer, Rect, Shape, Stage, Text } from 'react-konva'
import type Konva from 'konva'
import useImage from 'use-image'
import type { Character, Scene, Token } from '../lib/types'
import { initials } from './Avatar'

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
}

export function MapView({ scene, tokens, characters, isGm, myCharacterId, selectedId, onSelect, onMove }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [mapImg] = useImage(scene.map_url ?? '', 'anonymous')
  const mapW = scene.map_url ? (mapImg?.width ?? 0) : BLANK_W
  const mapH = scene.map_url ? (mapImg?.height ?? 0) : BLANK_H
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 })
  const fittedKey = useRef('')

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
            if (e.target === e.target.getStage()) onSelect(null)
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
          <Layer>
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
                  onMove={onMove}
                />
              )
            })}
          </Layer>
        </Stage>
      )}
      <div className="map-hint">Roda do mouse: zoom · Arraste o fundo: mover o mapa</div>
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
}

function TokenNode({ token, character, cell, offX, offY, draggable, selected, onSelect, onMove }: TokenProps) {
  const url = token.image_url ?? character?.image_url ?? ''
  const [img] = useImage(url, 'anonymous')
  const d = cell * token.size
  const r = d / 2
  const color = character?.color ?? token.color
  const name = character?.name ?? token.label ?? ''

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
      x={token.x}
      y={token.y}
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
