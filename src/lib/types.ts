import type { PoderMagia } from './habilidades'
import type { Sheet } from './sheet'
import type { Participante } from './turnos'

export type Character = {
  id: string
  name: string
  color: string
  image_url: string | null
  /** PV e PM atuais, editados no box à esquerda do mapa. Nulo = ainda não preenchido. */
  hp: number | null
  mp: number | null
  /** PV e PM máximos, informados na ficha (como na ficha física). */
  hp_max: number | null
  mp_max: number | null
  /** PV e PM temporários: não contam para o máximo e são gastos antes do atual. 0 = nenhum. */
  hp_temp: number
  mp_temp: number
  /** Ficha mínima para testes (valores totais informados pelo mestre). */
  sheet: Sheet
  /** Bônus nas habilidades (0023_poder_de_magia.sql). Nulo = não tem. Ler com poderDe. */
  poder_magia?: Partial<PoderMagia> | null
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
  /** Token de ajudante: personagem que conjurou (ele e o mestre controlam). Nulo = personagem ou NPC. */
  dono_id: string | null
  label: string | null
  color: string
  image_url: string | null
  x: number
  y: number
  size: number
  created_at: string
}

/** Efeito ativo num token (magia de cena ou sustentada): fica até alguém remover (0020_auras.sql). */
export type Aura = {
  id: string
  scene_id: string
  token_id: string
  /** Personagem que lançou. */
  character_id: string
  /** Nome da habilidade. */
  nome: string
  color: string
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
  /** Total de cada tipo de dano (0021_tipos_de_dano.sql). Ler com danosRolados. */
  danos?: unknown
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
  /** PV e PM máximos. Nulo = não é relevante e não aparece na box dos NPCs. */
  hp_max: number | null
  mp_max: number | null
  created_at: string
}

/** PV e PM de um token de NPC. O banco cria a linha quando o token entra na cena (0022_pv_pm_npcs.sql); só o mestre lê. */
export type NpcVitals = {
  token_id: string
  scene_id: string
  hp_max: number | null
  hp: number | null
  hp_temp: number
  mp_max: number | null
  mp: number | null
  mp_temp: number
}

/** Ordem dos turnos de uma cena (0025_turnos.sql). Só o mestre altera; a iniciativa entra por um gatilho em rolls. */
export type Turnos = {
  scene_id: string
  ordem: Participante[]
  /** Id do personagem ou 'mestre'. Nulo = o combate não começou. */
  vez: string | null
  rodada: number
  /** Esperando as rolagens de iniciativa. */
  coletando: boolean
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
  /** URL da imagem da área (vem da habilidade). Nula = área comum. */
  sprite: string | null
  /** quadrado = repetida em cada casa; geral = uma imagem cobrindo a área. */
  sprite_mode: 'quadrado' | 'geral'
  /** Quadros da faixa horizontal, tocados em loop (1 = imagem parada). */
  sprite_frames: number
  created_at: string
}

/** Imagem livre numa cena de batalha: só informativa, sem regra nenhuma. Posição e tamanho em pixels do mapa. */
export type SceneImage = {
  id: string
  scene_id: string
  url: string
  x: number
  y: number
  width: number
  height: number
  created_at: string
}

/** Faixa da playlist de música (geral, sem ligação com cena). */
export type Track = {
  id: string
  name: string
  url: string
  /** Caminho no bucket `musicas`. */
  path: string
  /** Segundos, medidos no navegador do mestre ao enviar. */
  duration: number
  size_bytes: number
  /** Ordem antiga, de antes das playlists. A biblioteca é mostrada por nome. */
  sort: number
  /** Já passou pelo compactador. */
  compressed: boolean
  created_at: string
}

export type Playlist = { id: string; name: string; sort: number; created_at: string }
export type PlaylistTrack = { playlist_id: string; track_id: string; sort: number }

export type MusicStatus = 'playing' | 'paused' | 'stopped'
export type RepeatMode = 'playlist' | 'faixa' | 'nenhum'

/** Linha única (id = 1) com o que está tocando. Tocando: posição = position + (agora do servidor - started_at). */
export type MusicState = {
  id: number
  track_id: string | null
  /** De onde vem a próxima música. Nulo = biblioteca inteira. */
  playlist_id: string | null
  status: MusicStatus
  position: number
  started_at: string | null
  repeat_mode: RepeatMode
  shuffle: boolean
  crossfade: number
  updated_at: string
}
