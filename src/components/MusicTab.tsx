import { useRef, useState } from 'react'
import { MUSIC_BUCKET, supabase } from '../lib/supabase'
import { chave } from '../lib/texto'
import type { RepeatMode, Track } from '../lib/types'
import type { Music } from '../hooks/useMusic'
import { Section } from './Section'
import { formatTime } from './MusicPlayer'
import { PlaylistsSection } from './PlaylistsSection'

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1)

async function run(p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p
  if (error) alert(error.message)
}

/** Aba Música (mestre): playlists, biblioteca (enviar, comprimir, renomear, apagar) e opções de reprodução. */
export function MusicTab({ music }: { music: Music }) {
  const { library, state, uploading } = music
  const [busca, setBusca] = useState('')
  const ocupado = Boolean(uploading?.name)
  const antigas = library.filter((t) => !t.compressed)
  const achadas = library.filter((t) => chave(t.name).includes(chave(busca.trim())))
  const fileInput = useRef<HTMLInputElement>(null)

  async function rename(t: Track, name: string) {
    const clean = name.trim()
    if (clean && clean !== t.name) await run(supabase.from('tracks').update({ name: clean }).eq('id', t.id))
  }

  async function remove(t: Track) {
    const em = music.items.filter((i) => i.track_id === t.id).length
    const aviso = em ? ` Ela também sai de ${em} ${em === 1 ? 'playlist' : 'playlists'}.` : ''
    if (!confirm(`Apagar "${t.name}" da biblioteca?${aviso}`)) return
    await run(supabase.from('tracks').delete().eq('id', t.id))
    await supabase.storage.from(MUSIC_BUCKET).remove([t.path])
  }

  return (
    <div className="gm">
      <PlaylistsSection music={music} />

      <Section id="musica-biblioteca" title={`Biblioteca (${library.length})`}>
        <div className="row">
          <input
            ref={fileInput}
            type="file"
            accept="audio/mpeg,audio/ogg,audio/mp4,audio/x-m4a,.mp3,.ogg,.m4a"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              e.target.value = ''
              if (files.length) music.upload(files)
            }}
          />
          <button className="primary" disabled={ocupado} onClick={() => fileInput.current?.click()}>
            Adicionar músicas
          </button>
          <span className="muted">MP3, OGG ou M4A. São comprimidas ao enviar.</span>
        </div>
        {antigas.length > 0 && !uploading && (
          <div className="music-upload">
            <span>
              {antigas.length} {antigas.length === 1 ? 'música ainda não foi comprimida' : 'músicas ainda não foram comprimidas'} ({mb(antigas.reduce((n, t) => n + t.size_bytes, 0))} MB).
            </span>
            <button disabled={state?.status === 'playing'} title={state?.status === 'playing' ? 'Pause a música antes' : undefined} onClick={() => void music.compressExisting()}>
              {state?.status === 'playing' ? 'Pause a música para comprimir' : 'Comprimir agora'}
            </button>
          </div>
        )}
        {uploading && (
          <div className="music-upload" role="status">
            {uploading.name && (
              <>
                <span>
                  {uploading.phase === 'comprimindo' ? `Comprimindo ${Math.round(uploading.progress * 100)}%` : 'Enviando'} · {uploading.current} de{' '}
                  {uploading.total}: {uploading.name}
                </span>
                <span className="muted">Não feche esta página até terminar.</span>
              </>
            )}
            {!uploading.name && uploading.before > 0 && (
              <span>
                Pronto: de {mb(uploading.before)} MB para {mb(uploading.after)} MB.
              </span>
            )}
            {!uploading.name && !uploading.before && !uploading.errors.length && <span>Pronto. Já estava leve, então ficou como era.</span>}
            {uploading.errors.map((e) => (
              <div key={e} className="music-error">
                {e}
              </div>
            ))}
            {!uploading.name && (
              <button className="small" onClick={music.dismissUpload}>
                Fechar
              </button>
            )}
          </div>
        )}
        {library.length > 0 && (
          <input type="search" className="music-busca" value={busca} placeholder="Buscar música" aria-label="Buscar na biblioteca" onChange={(e) => setBusca(e.target.value)} />
        )}
        {achadas.length === 0 ? (
          <p className="muted">{library.length ? 'Nenhuma música com esse nome.' : 'Nenhuma música ainda.'}</p>
        ) : (
          <ul className="list music-list">
            {achadas.map((t) => (
              <li key={t.id} className={state?.track_id === t.id && state.status !== 'stopped' ? 'active' : ''}>
                <button className="small" onClick={() => music.playFrom(null, t.id)} aria-label={`Tocar ${t.name}`} title="Tocar">
                  ▶
                </button>
                <input
                  className="grow"
                  defaultValue={t.name}
                  key={t.name}
                  onBlur={(e) => rename(t, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  aria-label="Nome da música"
                />
                <span className="muted music-meta">
                  {formatTime(t.duration)} · {mb(t.size_bytes)} MB
                </span>
                <button className="small danger" disabled={ocupado} onClick={() => remove(t)} aria-label={`Apagar ${t.name}`} title="Apagar da biblioteca">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="musica-opcoes" title="Reprodução">
        <div className="col">
          <label className="field">
            Repetir
            <select
              value={state?.repeat_mode ?? 'playlist'}
              onChange={(e) => music.setOptions({ repeat_mode: e.target.value as RepeatMode })}
            >
              <option value="playlist">Playlist inteira</option>
              <option value="faixa">Só a faixa atual</option>
              <option value="nenhum">Não repetir (para no fim)</option>
            </select>
          </label>
          <label className="mini">
            <input type="checkbox" checked={state?.shuffle ?? false} onChange={(e) => music.setOptions({ shuffle: e.target.checked })} />
            Ordem aleatória (só com “Playlist inteira”)
          </label>
          <label className="field">
            Transição suave entre faixas: {state?.crossfade ?? 3} s {state?.crossfade === 0 && '(desligada)'}
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={state?.crossfade ?? 3}
              onChange={(e) => music.setOptions({ crossfade: Number(e.target.value) })}
            />
          </label>
        </div>
      </Section>
    </div>
  )
}
