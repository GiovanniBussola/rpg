import { useEffect, useState } from 'react'
import type { Music } from '../hooks/useMusic'

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function Volume({ music }: { music: Music }) {
  return (
    <label className="music-volume" title="Volume da música (só neste navegador)">
      <span aria-hidden>♪</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={music.volume}
        onChange={(e) => music.setVolume(Number(e.target.value))}
        aria-label="Volume da música"
      />
    </label>
  )
}

/** Avisos comuns: som bloqueado pelo navegador, entrou sem música, baixando em segundo plano. */
function Notices({ music }: { music: Music }) {
  const { skipped, dl } = music.loader
  return (
    <>
      {music.blocked && (
        <button className="small primary" onClick={music.unlock}>
          Clique para ativar o som
        </button>
      )}
      {skipped && (
        <button className="small" onClick={music.loader.enable}>
          Ativar música
        </button>
      )}
      {!skipped && dl && !music.loader.open && (
        <span className="muted music-note">
          Baixando música {Math.min(dl.done + 1, dl.count)} de {dl.count}…
        </span>
      )}
    </>
  )
}

/** Lado do mestre: controle completo, fixo no topo do painel lateral. */
function GmPlayer({ music }: { music: Music }) {
  const { state, track } = music
  const duration = track?.duration ?? 0
  const playing = state?.status === 'playing'
  const [pos, setPos] = useState(0)
  const [drag, setDrag] = useState<number | null>(null)

  useEffect(() => {
    const update = () => setPos(Math.min(Math.max(music.getExpected(), 0), duration || Infinity))
    update()
    if (!playing) return
    const t = window.setInterval(update, 250)
    return () => window.clearInterval(t)
  }, [music, playing, duration, state?.position, state?.track_id])

  const shown = drag ?? pos
  const empty = music.queue.length === 0 && !track

  return (
    <div className="music-player">
      <div className="music-title" title={track?.name}>
        {track ? track.name : music.tracks.length === 0 ? 'Nenhuma música (adicione na aba Música)' : 'Nada tocando'}
      </div>
      {music.playlists.length > 0 && (
        <select
          className="music-playlist"
          value={state?.playlist_id ?? ''}
          onChange={(e) => music.selectPlaylist(e.target.value || null)}
          aria-label="Playlist"
          title="Trocar de playlist"
        >
          <option value="">Biblioteca inteira</option>
          {music.playlists.map((p) => {
            const vazia = music.tracksOf(p.id).length === 0
            return (
              <option key={p.id} value={p.id} disabled={vazia}>
                {p.name}
                {vazia ? ' (vazia)' : ''}
              </option>
            )
          })}
        </select>
      )}
      <div className="music-controls">
        <button className="small" onClick={music.prev} disabled={empty} aria-label="Faixa anterior" title="Anterior">
          ⏮
        </button>
        <button className="small primary" onClick={music.togglePlay} disabled={empty} aria-label={playing ? 'Pausar' : 'Tocar'} title={playing ? 'Pausar' : 'Tocar'}>
          {playing ? '⏸' : '▶'}
        </button>
        <button className="small" onClick={music.next} disabled={empty} aria-label="Próxima faixa" title="Próxima">
          ⏭
        </button>
        <Volume music={music} />
      </div>
      <div className="music-seek">
        <span className="muted">{formatTime(shown)}</span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(shown, duration || 1)}
          disabled={!track}
          onChange={(e) => setDrag(Number(e.target.value))}
          onPointerUp={() => {
            if (drag !== null) music.seek(drag)
            setDrag(null)
          }}
          onKeyUp={() => {
            if (drag !== null) music.seek(drag)
            setDrag(null)
          }}
          aria-label="Posição da faixa"
        />
        <span className="muted">{formatTime(duration)}</span>
      </div>
      <Notices music={music} />
    </div>
  )
}

/** Lado dos jogadores: só o volume (e os avisos necessários). */
function PlayerVolume({ music }: { music: Music }) {
  if (!music.tracks.length) return null
  return (
    <div className="music-player music-player-compact">
      <Volume music={music} />
      <Notices music={music} />
    </div>
  )
}

export function MusicPlayer({ music }: { music: Music }) {
  return music.isGm ? <GmPlayer music={music} /> : <PlayerVolume music={music} />
}
