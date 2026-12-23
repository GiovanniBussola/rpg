import { useEffect, useState } from 'react'
import type { Music } from '../hooks/useMusic'
import type { RepeatMode } from '../lib/types'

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

/** O botão de repetir passa por estes três modos. */
const REPETIR: Record<RepeatMode, { nome: string; proximo: RepeatMode }> = {
  playlist: { nome: 'Repetindo a playlist', proximo: 'faixa' },
  faixa: { nome: 'Repetindo só esta música', proximo: 'nenhum' },
  nenhum: { nome: 'Sem repetir', proximo: 'playlist' },
}

/** Lado do mestre: controle completo, fixo no topo do painel lateral. */
function GmPlayer({ music, naAba }: { music: Music; naAba: boolean }) {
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

  const repeat = state?.repeat_mode ?? 'playlist'
  const aleatorio = Boolean(state?.shuffle) && repeat === 'playlist'
  const shown = drag ?? pos
  const empty = music.queue.length === 0 && !track

  return (
    <div className="music-player">
      <div className="music-faixa">
      <div className="music-title" title={track?.name}>
        {track ? track.name : music.tracks.length === 0 ? 'Nenhuma música (adicione na aba Música)' : 'Nada tocando'}
      </div>
        {/* Na aba Música as playlists já estão logo abaixo. */}
        {music.playlists.length > 0 && !naAba && (
          <select
            className="music-playlist"
            value={state?.playlist_id ?? ''}
            onChange={(e) => music.selectPlaylist(e.target.value || null)}
            aria-label="Trocar de playlist"
            title="Trocar de playlist"
          >
            <option value="">Todas as músicas</option>
            {music.playlists.map((p) => (
              <option key={p.id} value={p.id} disabled={music.tracksOf(p.id).length === 0}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="music-controls">
        <button
          className={`small music-modo ${aleatorio ? 'active' : ''}`}
          aria-pressed={aleatorio}
          aria-label="Ordem aleatória"
          title={`Ordem aleatória: ${aleatorio ? 'ligada' : 'desligada'}`}
          onClick={() => music.setOptions(aleatorio ? { shuffle: false } : { shuffle: true, repeat_mode: 'playlist' })}
        >
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M1 4h2.5l6 8H14M1 12h2.5l1.7-2.3M7.8 6.300 9.500 4H14M12 2l2 2-2 2M12 10l2 2-2 2" />
          </svg>
        </button>
        <button className="small" onClick={music.prev} disabled={empty} aria-label="Faixa anterior" title="Anterior">
          ⏮
        </button>
        <button className="small primary" onClick={music.togglePlay} disabled={empty} aria-label={playing ? 'Pausar' : 'Tocar'} title={playing ? 'Pausar' : 'Tocar'}>
          {playing ? '⏸' : '▶'}
        </button>
        <button className="small" onClick={music.next} disabled={empty} aria-label="Próxima faixa" title="Próxima">
          ⏭
        </button>
        <button
          className={`small music-modo ${repeat === 'nenhum' ? '' : 'active'}`}
          aria-label={REPETIR[repeat].nome}
          title={`${REPETIR[repeat].nome}. Clique para mudar.`}
          onClick={() => music.setOptions({ repeat_mode: REPETIR[repeat].proximo })}
        >
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M2 7.500V6a2 2 0 0 1 2-2h9.500M11.500 2l2 2-2 2M14 8.500V10a2 2 0 0 1-2 2H2.500M4.500 10l-2 2 2 2" />
          </svg>
          {repeat === 'faixa' && <span className="music-um">1</span>}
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

/** `naAba`: a aba Música está aberta. */
export function MusicPlayer({ music, naAba }: { music: Music; naAba: boolean }) {
  return music.isGm ? <GmPlayer music={music} naAba={naAba} /> : <PlayerVolume music={music} />
}
