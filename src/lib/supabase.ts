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
