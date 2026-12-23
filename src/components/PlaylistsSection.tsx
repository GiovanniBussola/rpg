import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { chave } from '../lib/texto'
import type { Playlist, Track } from '../lib/types'
import type { Music } from '../hooks/useMusic'
import { formatTime } from './MusicPlayer'
import { Section } from './Section'

const resumo = (list: Track[]) =>
  list.length ? `${list.length} ${list.length === 1 ? 'música' : 'músicas'} · ${formatTime(list.reduce((n, t) => n + t.duration, 0))}` : 'vazia'

/** Playlists do mestre: criar, tocar, renomear, ordenar as músicas e apagar. Clicar no nome abre a playlist. */
export function PlaylistsSection({ music }: { music: Music }) {
  const { playlists, state } = music
  const [aberta, setAberta] = useState<string | null>(null)
  const [nome, setNome] = useState('')
  const [escolhendo, setEscolhendo] = useState<Playlist | null>(null)

  async function salvar(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p
    if (error) alert(`Não foi possível salvar a playlist: ${error.message}`)
    await music.reloadPlaylists()
    return !error
  }

  async function criar(e: FormEvent) {
    e.preventDefault()
    const name = nome.trim()
    if (!name) return
    const nova = { id: crypto.randomUUID(), name, sort: Math.max(-1, ...playlists.map((p) => p.sort)) + 1 }
    if (!(await salvar(supabase.from('playlists').insert(nova)))) return
    setNome('')
    setAberta(nova.id)
    setEscolhendo({ ...nova, created_at: '' })
  }

  function renomear(p: Playlist, name: string) {
    const clean = name.trim()
    if (clean && clean !== p.name) void salvar(supabase.from('playlists').update({ name: clean }).eq('id', p.id))
  }

  function apagar(p: Playlist) {
    if (confirm(`Apagar a playlist "${p.name}"? As músicas continuam na biblioteca.`)) void salvar(supabase.from('playlists').delete().eq('id', p.id))
  }

  function mover(p: Playlist, index: number, dir: -1 | 1) {
    const order = music.tracksOf(p.id)
    const to = index + dir
    ;[order[index], order[to]] = [order[to], order[index]]
    void salvar(supabase.from('playlist_tracks').upsert(order.map((t, sort) => ({ playlist_id: p.id, track_id: t.id, sort }))))
  }

  function tirar(p: Playlist, t: Track) {
    void salvar(supabase.from('playlist_tracks').delete().eq('playlist_id', p.id).eq('track_id', t.id))
  }

  function incluir(p: Playlist, t: Track) {
    const sort = Math.max(-1, ...music.items.filter((i) => i.playlist_id === p.id).map((i) => i.sort)) + 1
    void salvar(supabase.from('playlist_tracks').insert({ playlist_id: p.id, track_id: t.id, sort }))
  }

  return (
    <Section id="musica-playlists" title="Playlists">
      <form className="row music-nova" onSubmit={criar}>
        <input value={nome} maxLength={80} placeholder="Combate, Taverna…" aria-label="Nome da nova playlist" onChange={(e) => setNome(e.target.value)} />
        <button className="primary" disabled={!nome.trim()}>
          Criar playlist
        </button>
      </form>
      {playlists.length === 0 && <p className="muted">Nenhuma playlist ainda. Sem playlist, toca a biblioteca inteira.</p>}
      <ul className="list music-playlists">
        {playlists.map((p) => {
          const list = music.tracksOf(p.id)
          const atual = state?.playlist_id === p.id
          const open = aberta === p.id
          return (
            <li key={p.id} className={atual ? 'active' : ''}>
              <div className="music-linha">
                <button className="small" disabled={!list.length} onClick={() => music.playFrom(p.id)} aria-label={`Tocar a playlist ${p.name}`} title="Tocar">
                  ▶
                </button>
                <button className="music-abrir" onClick={() => setAberta(open ? null : p.id)} aria-expanded={open}>
                  <strong>{p.name}</strong>
                  <span className="muted">{resumo(list)}</span>
                </button>
                <span aria-hidden className="muted">
                  {open ? '▾' : '▸'}
                </span>
              </div>
              {open && (
                <div className="music-aberta">
                  <ol className="list">
                    {list.map((t, i) => (
                      <li key={t.id} className={atual && state?.track_id === t.id && state.status !== 'stopped' ? 'active' : ''}>
                        <button className="small" onClick={() => music.playFrom(p.id, t.id)} aria-label={`Tocar ${t.name}`} title="Tocar">
                          ▶
                        </button>
                        <span className="grow music-nome" title={t.name}>
                          {t.name}
                        </span>
                        <span className="muted music-meta">{formatTime(t.duration)}</span>
                        <button className="small" onClick={() => mover(p, i, -1)} disabled={i === 0} aria-label={`Subir ${t.name}`} title="Subir">
                          ▲
                        </button>
                        <button className="small" onClick={() => mover(p, i, 1)} disabled={i === list.length - 1} aria-label={`Descer ${t.name}`} title="Descer">
                          ▼
                        </button>
                        <button className="small danger" onClick={() => tirar(p, t)} aria-label={`Tirar ${t.name} da playlist`} title="Tirar da playlist">
                          ✕
                        </button>
                      </li>
                    ))}
                  </ol>
                  <div className="row">
                    <button className="small primary" onClick={() => setEscolhendo(p)}>
                      Escolher músicas
                    </button>
                    <input
                      key={p.name}
                      className="grow"
                      defaultValue={p.name}
                      maxLength={80}
                      onBlur={(e) => renomear(p, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                      aria-label="Nome da playlist"
                    />
                    <button className="small danger" onClick={() => apagar(p)}>
                      Apagar
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {escolhendo && (
        <EscolherMusicas
          playlist={escolhendo}
          music={music}
          onToggle={(t, dentro) => (dentro ? tirar(escolhendo, t) : incluir(escolhendo, t))}
          onClose={() => setEscolhendo(null)}
        />
      )}
    </Section>
  )
}

/** Janela com a biblioteca: marcar põe a música no fim da playlist, desmarcar tira. Grava na hora. */
function EscolherMusicas({ playlist, music, onToggle, onClose }: { playlist: Playlist; music: Music; onToggle: (t: Track, dentro: boolean) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [busca, setBusca] = useState('')
  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const dentro = new Set(music.tracksOf(playlist.id).map((t) => t.id))
  const termo = chave(busca.trim())
  const achadas = music.library.filter((t) => chave(t.name).includes(termo))

  return (
    <dialog ref={dialogRef} className="hab-modal npc-biblioteca" aria-labelledby="escolher-musicas" onClose={onClose}>
      <header className="hab-modal-topo">
        <h2 id="escolher-musicas">Músicas de {playlist.name}</h2>
        <button className="small" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="npc-busca">
        <input type="search" value={busca} placeholder="Buscar música" aria-label="Buscar música" autoFocus onChange={(e) => setBusca(e.target.value)} />
      </div>
      <ul className="npc-lista">
        {achadas.map((t) => (
          <li key={t.id}>
            <label className="music-marcar">
              <input type="checkbox" checked={dentro.has(t.id)} onChange={() => onToggle(t, dentro.has(t.id))} />
              <span className="grow">{t.name}</span>
              <span className="muted music-meta">{formatTime(t.duration)}</span>
            </label>
          </li>
        ))}
        {achadas.length === 0 && <li className="muted">{music.library.length ? 'Nenhuma música com esse nome.' : 'A biblioteca está vazia. Adicione músicas primeiro.'}</li>}
      </ul>
      <footer className="hab-modal-pe">
        <span className="muted grow">{resumo(music.tracksOf(playlist.id))}</span>
        <button className="primary" onClick={onClose}>
          Pronto
        </button>
      </footer>
    </dialog>
  )
}
