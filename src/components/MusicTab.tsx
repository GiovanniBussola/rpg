import { useEffect, useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { MUSIC_BUCKET, supabase } from '../lib/supabase'
import { chave } from '../lib/texto'
import type { Playlist, Track } from '../lib/types'
import type { Music } from '../hooks/useMusic'
import { formatTime } from './MusicPlayer'

/** Com poucas músicas a busca só ocupa espaço. */
const BUSCA_A_PARTIR_DE = 9

const mb = (bytes: number) => (bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
const quantas = (n: number) => (n === 1 ? '1 música' : `${n} músicas`)

function resumo(list: Track[]) {
  if (!list.length) return 'Nenhuma música ainda'
  return `${quantas(list.length)}, ${Math.max(1, Math.round(list.reduce((n, t) => n + t.duration, 0) / 60))} min`
}

/**
 * Aba Música (mestre). Uma lista só: os botões do topo escolhem se ela mostra todas as músicas ou uma playlist.
 * Clicar numa música toca; a que está tocando fica dourada.
 */
export function MusicTab({ music }: { music: Music }) {
  const { library, playlists, state } = music
  const [vista, setVista] = useState<string | null>(state?.playlist_id ?? null)
  const [criando, setCriando] = useState(false)
  // Escolhendo músicas para a playlist aberta: a mesma lista mostra a biblioteca com caixas de marcar.
  const [marcando, setMarcando] = useState(false)
  const [editando, setEditando] = useState(false)
  const [detalhe, setDetalhe] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const [arrasto, setArrasto] = useState<{ de: number; para: number } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const { stopPreview } = music
  useEffect(() => stopPreview, [stopPreview]) // sair da aba para a prévia

  const playlist = playlists.find((p) => p.id === vista) ?? null
  const lista = music.tracksOf(playlist?.id ?? null)
  const dentro = new Set(lista.map((t) => t.id))
  const escolhendo = marcando && playlist !== null
  const base = playlist && !escolhendo ? lista : library
  const comBusca = base.length >= BUSCA_A_PARTIR_DE
  const termo = comBusca ? chave(busca.trim()) : ''
  const mostradas = base.filter((t) => chave(t.name).includes(termo))
  const ordenavel = playlist !== null && !escolhendo && !termo && lista.length > 1
  const ocupado = Boolean(music.uploading?.name)
  const parada = !state || state.status === 'stopped'
  const tocandoAqui = !parada && (state.playlist_id ?? null) === (playlist?.id ?? null)

  function abrir(id: string | null) {
    setVista(id)
    setMarcando(false)
    setEditando(false)
    setDetalhe(null)
    setBusca('')
  }

  async function salvar(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p
    if (error) alert(`Não foi possível salvar: ${error.message}`)
    await music.reloadPlaylists()
    return !error
  }

  async function criar(name: string) {
    const nova = { id: crypto.randomUUID(), name, sort: Math.max(-1, ...playlists.map((p) => p.sort)) + 1 }
    setCriando(false)
    if (!(await salvar(supabase.from('playlists').insert(nova)))) return
    abrir(nova.id)
    setMarcando(true)
  }

  async function apagarPlaylist(p: Playlist) {
    if (!confirm(`Apagar a playlist "${p.name}"? As músicas continuam em Todas.`)) return
    if (await salvar(supabase.from('playlists').delete().eq('id', p.id))) abrir(null)
  }

  function marcar(playlistId: string, t: Track, entra: boolean) {
    if (entra) {
      const sort = Math.max(-1, ...music.items.filter((i) => i.playlist_id === playlistId).map((i) => i.sort)) + 1
      const item = { playlist_id: playlistId, track_id: t.id, sort }
      music.setItems((rs) => [...rs, item])
      void salvar(supabase.from('playlist_tracks').insert(item))
    } else {
      music.setItems((rs) => rs.filter((i) => i.playlist_id !== playlistId || i.track_id !== t.id))
      void salvar(supabase.from('playlist_tracks').delete().eq('playlist_id', playlistId).eq('track_id', t.id))
    }
  }

  function mover(de: number, para: number) {
    if (!playlist || de === para || para < 0 || para >= lista.length) return
    const ordem = [...lista]
    ordem.splice(para, 0, ...ordem.splice(de, 1))
    const itens = ordem.map((t, sort) => ({ playlist_id: playlist.id, track_id: t.id, sort }))
    music.setItems((rs) => [...rs.filter((i) => i.playlist_id !== playlist.id), ...itens])
    void salvar(supabase.from('playlist_tracks').upsert(itens))
  }

  async function renomearMusica(t: Track, name: string) {
    const { error } = await supabase.from('tracks').update({ name }).eq('id', t.id)
    if (error) alert(`Não foi possível renomear: ${error.message}`)
  }

  async function apagarMusica(t: Track) {
    const em = music.items.filter((i) => i.track_id === t.id).length
    const aviso = em ? ` Ela também sai de ${em} ${em === 1 ? 'playlist' : 'playlists'}.` : ''
    if (!confirm(`Apagar "${t.name}" da mesa?${aviso}`)) return
    const { error } = await supabase.from('tracks').delete().eq('id', t.id)
    if (error) return alert(`Não foi possível apagar: ${error.message}`)
    await supabase.storage.from(MUSIC_BUCKET).remove([t.path])
  }

  const alca = (t: Track, i: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', t.name)
      const linha = e.currentTarget.closest('li')
      if (linha) e.dataTransfer.setDragImage(linha, 12, 16)
      setArrasto({ de: i, para: i })
    },
    onDragEnd: () => setArrasto(null),
    onKeyDown: (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
      if (!dir) return
      e.preventDefault()
      mover(i, i + dir)
    },
  })

  return (
    <div className="gm musica">
      <div className="musica-listas" role="group" aria-label="Playlists">
        <Pilula nome="Todas" aberta={!playlist} tocando={!parada && !state.playlist_id} onClick={() => abrir(null)} />
        {playlists.map((p) => (
          <Pilula key={p.id} nome={p.name} aberta={p.id === playlist?.id} tocando={!parada && state.playlist_id === p.id} onClick={() => abrir(p.id)} />
        ))}
        {criando ? (
          <NomeForm rotulo="Nome da nova playlist" exemplo="Combate, Taverna…" botao="Criar" onSave={criar} onCancel={() => setCriando(false)} />
        ) : (
          <button className="pilula nova" onClick={() => setCriando(true)}>
            + Nova playlist
          </button>
        )}
      </div>

      <header className="musica-topo">
        {editando && playlist ? (
          <NomeForm
            rotulo="Nome da playlist"
            valor={playlist.name}
            botao="Salvar"
            onSave={(name) => {
              setEditando(false)
              void salvar(supabase.from('playlists').update({ name }).eq('id', playlist.id))
            }}
            onCancel={() => setEditando(false)}
          >
            <button type="button" className="small danger" onClick={() => void apagarPlaylist(playlist)}>
              Apagar playlist
            </button>
          </NomeForm>
        ) : (
          <>
            <div className="grow">
              {escolhendo && <h2>Escolha as músicas de {playlist.name}</h2>}
              <span className="muted">{resumo(lista)}</span>
            </div>
            {escolhendo ? (
              <button className="primary" onClick={() => setMarcando(false)}>
                Pronto
              </button>
            ) : (
              <>
                {playlist && (
                  <button className="ghost" onClick={() => setEditando(true)}>
                    Editar
                  </button>
                )}
                {!tocandoAqui && lista.length > 0 && (
                  <button className="primary" onClick={() => void music.playFrom(playlist?.id ?? null)}>
                    Tocar
                  </button>
                )}
              </>
            )}
          </>
        )}
      </header>

      {comBusca && (
        <input type="search" className="musica-busca" value={busca} placeholder="Buscar música" aria-label="Buscar música" onChange={(e) => setBusca(e.target.value)} />
      )}

      <ul className="musica-lista">
        {mostradas.map((t, i) => {
          const atual = !parada && state.track_id === t.id
          const alvo = arrasto && arrasto.de !== arrasto.para && arrasto.para === i ? (arrasto.para > arrasto.de ? 'solta-depois' : 'solta-antes') : ''
          return (
            <li
              key={t.id}
              className={`${atual ? 'atual' : ''} ${alvo} ${arrasto?.de === i ? 'arrastando' : ''}`}
              onDragOver={(e) => {
                if (!arrasto) return
                e.preventDefault()
                if (arrasto.para !== i) setArrasto({ ...arrasto, para: i })
              }}
              onDrop={(e) => {
                if (!arrasto) return
                e.preventDefault()
                mover(arrasto.de, i)
                setArrasto(null)
              }}
            >
              {escolhendo ? (
                <div className="musica-linha">
                  <Previa music={music} track={t} />
                  <label className="musica-marcar">
                    <input type="checkbox" checked={dentro.has(t.id)} onChange={(e) => marcar(playlist.id, t, e.target.checked)} />
                    <span className="musica-nome">{t.name}</span>
                    <span className="musica-tempo">{formatTime(t.duration)}</span>
                  </label>
                </div>
              ) : (
                <div className="musica-linha">
                  {ordenavel && (
                    <span className="musica-alca" role="button" tabIndex={0} aria-label={`Mudar ${t.name} de lugar com as setas`} title="Arraste para mudar a ordem" {...alca(t, i)}>
                      ⠿
                    </span>
                  )}
                  <Previa music={music} track={t} />
                  <button
                    className="musica-tocar"
                    title={t.name}
                    aria-label={`${atual && state.status === 'playing' ? 'Pausar' : 'Tocar'} ${t.name}`}
                    aria-current={atual || undefined}
                    onClick={() => {
                      stopPreview()
                      void (atual ? music.togglePlay() : music.playFrom(playlist?.id ?? null, t.id))
                    }}
                  >
                    <span className="musica-nome">{t.name}</span>
                    <span className="musica-tempo">{formatTime(t.duration)}</span>
                  </button>
                  {playlist ? (
                    <button className="musica-acao" aria-label={`Tirar ${t.name} da playlist`} title="Tirar da playlist" onClick={() => marcar(playlist.id, t, false)}>
                      ✕
                    </button>
                  ) : (
                    <button
                      className="musica-acao"
                      aria-label={`Opções de ${t.name}`}
                      title="Opções"
                      aria-expanded={detalhe === t.id}
                      onClick={() => setDetalhe(detalhe === t.id ? null : t.id)}
                    >
                      ⋯
                    </button>
                  )}
                </div>
              )}
              {!playlist && detalhe === t.id && (
                <div className="musica-detalhe">
                  <NomeForm
                    key={t.name}
                    rotulo="Nome da música"
                    valor={t.name}
                    botao="Renomear"
                    onSave={(name) => {
                      setDetalhe(null)
                      void renomearMusica(t, name)
                    }}
                    onCancel={() => setDetalhe(null)}
                  />
                  {playlists.length > 0 && (
                    <fieldset>
                      <legend>Nas playlists</legend>
                      {playlists.map((p) => (
                        <label key={p.id} className="check">
                          <input
                            type="checkbox"
                            checked={music.items.some((x) => x.playlist_id === p.id && x.track_id === t.id)}
                            onChange={(e) => marcar(p.id, t, e.target.checked)}
                          />
                          {p.name}
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <button className="small danger" disabled={ocupado} onClick={() => void apagarMusica(t)}>
                    Apagar da mesa ({mb(t.size_bytes)} MB)
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {termo && mostradas.length === 0 && <p className="muted musica-vazio">Nenhuma música com esse nome.</p>}

      <div className="musica-adicionar">
        <input
          ref={fileInput}
          type="file"
          accept="audio/mpeg,audio/ogg,audio/mp4,audio/x-m4a,.mp3,.ogg,.m4a"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? [])
            e.target.value = ''
            if (files.length) void music.upload(files, playlist?.id ?? null)
          }}
        />
        {playlist && !escolhendo ? (
          <button onClick={() => setMarcando(true)}>+ Adicionar músicas</button>
        ) : (
          <button disabled={ocupado} title="MP3, OGG ou M4A" onClick={() => fileInput.current?.click()}>
            + Enviar do computador
          </button>
        )}
        <Andamento music={music} />
      </div>

      <label className="musica-transicao">
        <span>Transição entre músicas</span>
        <input
          type="range"
          min={0}
          max={10}
          step={0.5}
          value={state?.crossfade ?? 3}
          onChange={(e) => void music.setOptions({ crossfade: Number(e.target.value) })}
        />
        <span className="musica-tempo">{(state?.crossfade ?? 3).toLocaleString('pt-BR')} s</span>
      </label>
    </div>
  )
}

/** Ouvir um trecho a partir da metade, só no navegador do mestre. */
function Previa({ music, track }: { music: Music; track: Track }) {
  const ouvindo = music.previewId === track.id
  return (
    <button
      className={`musica-previa ${ouvindo ? 'ouvindo' : ''}`}
      aria-label={`${ouvindo ? 'Parar a prévia de' : 'Ouvir prévia de'} ${track.name}`}
      title={ouvindo ? 'Parar a prévia' : 'Ouvir prévia (só você ouve)'}
      onClick={() => (ouvindo ? music.stopPreview() : void music.startPreview(track))}
    >
      <svg viewBox="0 0 16 16" aria-hidden>
        <path d={ouvindo ? 'M4 4h8v8H4z' : 'M5 3l8 5-8 5z'} />
      </svg>
    </button>
  )
}

function Pilula({ nome, aberta, tocando, onClick }: { nome: string; aberta: boolean; tocando: boolean; onClick: () => void }) {
  return (
    <button className={`pilula ${aberta ? 'aberta' : ''}`} aria-pressed={aberta} title={tocando ? `${nome} (tocando)` : nome} onClick={onClick}>
      {tocando && <span aria-label="Tocando">♪ </span>}
      {nome}
    </button>
  )
}

type NomeFormProps = {
  rotulo: string
  valor?: string
  exemplo?: string
  botao: string
  onSave: (name: string) => void
  onCancel: () => void
  children?: ReactNode
}

/** Campo de nome com botão. Esc cancela. */
function NomeForm({ rotulo, valor = '', exemplo, botao, onSave, onCancel, children }: NomeFormProps) {
  const [nome, setNome] = useState(valor)
  const limpo = nome.trim()
  function enviar(e: FormEvent) {
    e.preventDefault()
    if (limpo && limpo !== valor) onSave(limpo)
    else onCancel()
  }
  return (
    <form className="musica-form" onSubmit={enviar} onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      <input value={nome} maxLength={80} placeholder={exemplo} aria-label={rotulo} autoFocus onChange={(e) => setNome(e.target.value)} />
      <button className="small primary" disabled={!limpo}>
        {botao}
      </button>
      {children}
    </form>
  )
}

/** Uma linha só sobre os arquivos: oferta de comprimir as antigas, envio em andamento ou o resultado. */
function Andamento({ music }: { music: Music }) {
  const { uploading: up, library, state } = music
  const antigas = library.filter((t) => !t.compressed)
  if (!up) {
    if (!antigas.length) return null
    const tocando = state?.status === 'playing'
    return (
      <div className="musica-aviso">
        <span className="grow">
          {quantas(antigas.length)} sem comprimir ({mb(antigas.reduce((n, t) => n + t.size_bytes, 0))} MB)
          {tocando && '. Pause para comprimir.'}
        </span>
        <button className="small" disabled={tocando} onClick={() => void music.compressExisting()}>
          Comprimir
        </button>
      </div>
    )
  }
  if (up.name) {
    return (
      <div className="musica-aviso" role="status">
        <span className="grow">
          {up.phase === 'comprimindo' ? `Comprimindo ${Math.round(up.progress * 100)}%` : 'Enviando'}: {up.name}
          <span className="muted">
            {up.total > 1 && ` ${up.current} de ${up.total}.`} Não feche a página.
          </span>
        </span>
      </div>
    )
  }
  return (
    <div className="musica-aviso" role="status">
      <div className="grow">
        {up.before > 0 ? `Pronto: de ${mb(up.before)} MB para ${mb(up.after)} MB.` : !up.errors.length && 'Pronto.'}
        {up.errors.map((e) => (
          <div key={e} className="music-error">
            {e}
          </div>
        ))}
      </div>
      <button className="musica-acao" aria-label="Fechar aviso" onClick={music.dismissUpload}>
        ✕
      </button>
    </div>
  )
}
