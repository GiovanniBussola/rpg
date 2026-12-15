import type { Sheet } from './sheet'

export type Character = {
  id: string
  name: string
  color: string
  image_url: string | null
  /** PV e PM atuais, editados na aba Mesa. Nulo = ainda não preenchido. */
  hp: number | null
  mp: number | null
  /** PV e PM máximos, informados na ficha (como na ficha física). */
  hp_max: number | null
  mp_max: number | null
  /** Ficha mínima para testes (valores totais informados pelo mestre). */
  sheet: Sheet
  sort: number
  created_at: string
}

export type Scene = {
  id: string
  name: string
  map_url: string | null
  grid_size: number
  grid_offset_x: number
  grid_offset_y: number
  grid_color: string
  grid_opacity: number
  grid_visible: boolean
  is_active: boolean
  session_id: string | null
  sort: number
  created_at: string
}

export type Token = {
  id: string
  scene_id: string
  character_id: string | null
  npc_id: string | null
  label: string | null
  color: string
  image_url: string | null
  x: number
  y: number
  size: number
  created_at: string
}

export type Roll = {
  id: string
  created_at: string
  author: string
  character_id: string | null
  expression: string
  label: string | null
  total: number
  detail: string
  nat: 'crit' | 'fumble' | null
  is_hidden: boolean
}

export type Session = {
  id: string
  name: string
  sort: number
  created_at: string
}

export type Npc = {
  id: string
  name: string
  image_url: string | null
  color: string
  size: number
  created_at: string
}

export type Me = { role: 'gm' } | { role: 'player'; characterId: string }

export type AreaKind = 'esfera' | 'cone' | 'linha' | 'quadrado'

export type Area = {
  id: string
  scene_id: string
  kind: AreaKind
  size: number
  gx: number
  gy: number
  dir: number
  color: string
  author: string
  character_id: string | null
  /** Imagem repetida em cada casa; ver AREA_SPRITES. Nula = área comum. */
  sprite: string | null
  created_at: string
}
