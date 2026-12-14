import { useState } from 'react'
import { PLAYERS_BUCKET, PLAYER_IMAGE_MAX_BYTES, uploadImage } from '../lib/supabase'
import type { Character, Token } from '../lib/types'
import type { Sheet } from '../lib/sheet'
import { Avatar } from './Avatar'
import { Section } from './Section'
import { SheetEditor, SizeSelect } from './GmPanel'

type Props = {
  character: Character
  /** Token do personagem na cena atual, se houver. */
  token: Token | null
  onUpdate: (patch: Partial<Character>) => void
  onTokenSize: (size: number) => void
}

/** Aba Personagem do jogador: imagem e tamanho do token e a ficha para testes. */
export function PlayerPanel({ character: c, token, onUpdate, onTokenSize }: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function setImage(f: File) {
    setError(null)
    if (!f.type.startsWith('image/')) return setError('Escolha um arquivo de imagem (PNG, JPG, WebP ou GIF).')
    if (f.size > PLAYER_IMAGE_MAX_BYTES) return setError('A imagem pode ter no máximo 5 MB.')
    setUploading(true)
    try {
      onUpdate({ image_url: await uploadImage(f, 'tokens', PLAYERS_BUCKET) })
    } catch (e) {
      setError(`Não foi possível enviar: ${(e as Error).message ?? String(e)}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="gm">
      <Section id="meu-token" title="Token">
        <div className="row">
          <Avatar character={c} size={56} />
          <div className="col">
            <div className="row">
              <label className={`small file-btn ${uploading ? 'disabled' : ''}`}>
                {uploading ? 'Enviando…' : 'Enviar imagem'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  hidden
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (f) setImage(f)
                  }}
                />
              </label>
              {c.image_url && (
                <button className="small" onClick={() => onUpdate({ image_url: null })}>
                  Remover imagem
                </button>
              )}
            </div>
            <label className="row small-text">
              Tamanho
              {token ? (
                <SizeSelect value={token.size} onChange={onTokenSize} />
              ) : (
                <span className="muted">seu token ainda não está na cena</span>
              )}
            </label>
          </div>
        </div>
        <p className="muted small-text">A imagem aparece inteira no token, sem recorte. Até 5 MB.</p>
        {error && <p className="error">{error}</p>}
      </Section>
      <Section id="minha-ficha" title="Ficha para testes">
        <SheetEditor sheet={c.sheet ?? {}} onSave={(sheet: Sheet) => onUpdate({ sheet })} />
      </Section>
    </div>
  )
}
