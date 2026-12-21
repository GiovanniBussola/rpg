import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const configured = Boolean(url && key)

export const supabase = createClient(url ?? 'http://localhost:54321', key ?? 'missing-key')

export const ASSETS_BUCKET = 'assets'
/** Imagens enviadas por jogadores (sem login): só imagens de até 5 MB, ver 0006_jogadores_editam.sql. */
export const PLAYERS_BUCKET = 'jogadores'
export const PLAYER_IMAGE_MAX_BYTES = 5 * 1024 * 1024

export async function uploadImage(file: File, folder: string, bucket: string = ASSETS_BUCKET): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** Músicas do mestre (ver 0015_musica.sql): bucket público, só o mestre grava, até 50 MB. */
export const MUSIC_BUCKET = 'musicas'
export const MUSIC_MAX_BYTES = 50 * 1024 * 1024

const MUSIC_TYPES: Record<string, string> = { mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4', mp4: 'audio/mp4' }

export function musicContentType(file: File): string {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return file.type || MUSIC_TYPES[ext] || 'audio/mpeg'
}

export async function uploadMusic(file: File): Promise<{ url: string; path: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp3'
  const path = `faixas/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from(MUSIC_BUCKET)
    .upload(path, file, { cacheControl: '31536000', contentType: musicContentType(file) })
  if (error) throw error
  return { url: supabase.storage.from(MUSIC_BUCKET).getPublicUrl(path).data.publicUrl, path }
}
