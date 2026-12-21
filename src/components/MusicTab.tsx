import { useRef } from 'react'
import { MUSIC_BUCKET, supabase } from '../lib/supabase'
import type { RepeatMode, Track } from '../lib/types'
import type { Music } from '../hooks/useMusic'
import { Section } from './Section'
import { formatTime } from './MusicPlayer'

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1)

async function run(p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p
  if (error) alert(error.message)
}

/** Aba Música (mestre): enviar arquivos, ordenar a playlist e ajustar repetição, aleatório e transição. */
export function MusicTab({ music }: { music: Music }) {
  const { tracks, state, uploading } = music
  const fileInput = useRef<HTMLInputElement>(null)

  async function move(index: number, dir: -1 | 1) {
    const to = index + dir
    if (to < 0 || to >= tracks.length) return
    const order = [...tracks]
    ;[order[index], order[to]] = [order[to], order[index]]
    await Promise.all(order.flatMap((t, i) => (t.sort === i ? [] : [run(supabase.from('tracks').update({ sort: i }).eq('id', t.id))])))
  }

  async function rename(t: Track, name: string) {
    const clean = name.trim()
    if (clean && clean !== t.name) await run(supabase.from('tracks').update({ name: clean }).eq('id', t.id))
  }

  async function remove(t: Track) {
    if (!confirm(`Apagar "${t.name}"?`)) return
    await run(supabase.from('tracks').delete().eq('id', t.id))
    await supabase.storage.from(MUSIC_BUCKET).remove([t.path])
  }

  return (
    <div className="gm">
      <Section id="musica-playlist" title="Playlist">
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
          <button className="primary" disabled={Boolean(uploading?.name)} onClick={() => fileInput.current?.click()}>
            Adicionar músicas
          </button>
          <span className="muted">MP3, OGG ou M4A, até 50 MB cada</span>
        </div>
        {uploading && (
          <div className="music-upload">
            {uploading.name && (
              <span>
                Enviando {uploading.current} de {uploading.total}: {uploading.name}
              </span>
            )}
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
        {tracks.length === 0 ? (
          <p className="muted">Nenhuma música ainda.</p>
        ) : (
          <ul className="list music-list">
            {tracks.map((t, i) => (
              <li key={t.id} className={state?.track_id === t.id && state.status !== 'stopped' ? 'active' : ''}>
                <button className="small" onClick={() => music.playTrack(t.id)} aria-label={`Tocar ${t.name}`} title="Tocar">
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
                <span className="muted music-meta" title={`${mb(t.size_bytes)} MB`}>
                  {formatTime(t.duration)}
                </span>
                <button className="small" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir" title="Subir">
                  ▲
                </button>
                <button className="small" onClick={() => move(i, 1)} disabled={i === tracks.length - 1} aria-label="Descer" title="Descer">
                  ▼
                </button>
                <button className="small danger" onClick={() => remove(t)} aria-label="Apagar" title="Apagar">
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
