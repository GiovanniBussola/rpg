import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MUSIC_BUCKET, MUSIC_MAX_BYTES, musicContentType, supabase, uploadMusic } from '../lib/supabase'
import type { MusicState, Playlist, PlaylistTrack, RepeatMode, Track } from '../lib/types'
import { downloadTrack, getBlobUrl, listCached, peekBlobUrl, pruneCache, putFile, requestPersist } from '../lib/musicCache'
import { compressMusic } from '../lib/musicCompress'
import { MusicEngine } from '../lib/musicEngine'
import { useTable } from './useTable'

const VOLUME_KEY = 'rpg.volume'

/**
 * checking: ainda vendo o que falta baixar · blocking: tela de carregamento aberta ·
 * open: dentro da mesa, com som · skipped: entrou sem música.
 */
type Gate = 'checking' | 'blocking' | 'open' | 'skipped'

export type Download = { count: number; done: number; loaded: number; total: number; name: string | null }
/** Envio ou compressão em andamento. `name` vazio = terminou e só mostra o resumo. */
export type UploadStatus = {
  phase: 'comprimindo' | 'enviando'
  /** De 0 a 1, na compressão. */
  progress: number
  current: number
  total: number
  name: string
  /** Bytes antes e depois das que foram comprimidas. */
  before: number
  after: number
  errors: string[]
}

function readVolume() {
  const v = Number(localStorage.getItem(VOLUME_KEY))
  return localStorage.getItem(VOLUME_KEY) !== null && v >= 0 && v <= 1 ? v : 0.7
}

/** Primeira faixa ao começar uma playlist. */
function pickFirst(list: Track[], repeat: RepeatMode, shuffle: boolean): Track | undefined {
  return list[shuffle && repeat === 'playlist' ? Math.floor(Math.random() * list.length) : 0]
}

/** Próxima faixa da playlist. `auto` = terminou sozinha; no fim sem repetição, só o automático para. */
function pickNext(list: Track[], currentId: string | null, repeat: RepeatMode, shuffle: boolean, auto: boolean): string | null {
  if (!list.length) return null
  if (auto && repeat === 'faixa' && currentId) return currentId
  const idx = list.findIndex((t) => t.id === currentId)
  if (shuffle && repeat === 'playlist' && list.length > 1) {
    const others = list.filter((t) => t.id !== currentId)
    return others[Math.floor(Math.random() * others.length)].id
  }
  if (idx === -1) return list[0].id
  if (idx + 1 < list.length) return list[idx + 1].id
  return auto && repeat === 'nenhum' ? null : list[0].id
}

/**
 * Música sincronizada: lê a playlist e o estado do player (Realtime), guarda as faixas no navegador,
 * toca a cópia local acompanhando o relógio do servidor e, no navegador do mestre, avança as faixas.
 */
export function useMusic(isGm: boolean) {
  const tracksT = useTable<Track>('tracks', { order: ['sort', true] })
  const stateT = useTable<MusicState>('music_state', { order: ['id', true] })
  const tracks = tracksT.rows
  const state = stateT.rows[0] ?? null
  const playlistsT = useTable<Playlist>('playlists', { order: ['sort', true], enabled: isGm })
  const itemsT = useTable<PlaylistTrack>('playlist_tracks', { order: ['sort', true], enabled: isGm })
  const playlists = playlistsT.rows
  const items = itemsT.rows
  const playlistsReady = !playlistsT.loading && !itemsT.loading

  /** A biblioteca: todas as músicas, por nome. */
  const library = useMemo(() => [...tracks].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true })), [tracks])
  /** Músicas de uma playlist, na ordem dela (nulo = biblioteca inteira). */
  const tracksOf = useCallback(
    (playlistId: string | null) => {
      if (!playlistId) return library
      const byId = new Map(library.map((t) => [t.id, t]))
      return items.flatMap((i) => (i.playlist_id === playlistId ? (byId.get(i.track_id) ?? []) : []))
    },
    [library, items],
  )
  /** De onde saem a próxima e a anterior. */
  const queue = tracksOf(state?.playlist_id ?? null)
  const { setRows: setStateRows, reload: reloadState } = stateT

  const tracksRef = useRef(tracks)
  const stateRef = useRef(state)
  const queueRef = useRef(queue)
  const itemsRef = useRef(items)
  const queueReady = useRef(playlistsReady)
  useEffect(() => {
    tracksRef.current = tracks
    stateRef.current = state
    queueRef.current = queue
    itemsRef.current = items
    queueReady.current = playlistsReady
  })

  // --- Relógio: diferença entre o relógio deste computador e o do servidor ---------------------
  const offsetRef = useRef(0)
  const [clockReady, setClockReady] = useState(false)
  useEffect(() => {
    let dead = false
    async function measure() {
      let best: { rtt: number; off: number } | null = null
      for (let i = 0; i < 5; i++) {
        const t0 = Date.now()
        const { data, error } = await supabase.rpc('server_now')
        const t1 = Date.now()
        if (error || !data) continue
        const rtt = t1 - t0
        if (!best || rtt < best.rtt) best = { rtt, off: Date.parse(data as string) - (t0 + t1) / 2 }
      }
      if (dead) return
      if (best) offsetRef.current = best.off
      setClockReady(true)
    }
    measure()
    const t = window.setInterval(measure, 5 * 60 * 1000)
    return () => {
      dead = true
      window.clearInterval(t)
    }
  }, [])
  const serverNow = useCallback(() => Date.now() + offsetRef.current, [])

  /** Posição esperada agora (segundos), pelo estado e pelo relógio do servidor. */
  const getExpected = useCallback(() => {
    const s = stateRef.current
    if (!s) return 0
    if (s.status === 'playing' && s.started_at) return s.position + (serverNow() - Date.parse(s.started_at)) / 1000
    return s.position
  }, [serverNow])

  // --- Cópia local das faixas ------------------------------------------------------------------
  const [cached, setCached] = useState<Set<string>>(new Set())
  const [cacheChecked, setCacheChecked] = useState(false)
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [gate, setGate] = useState<Gate>('checking')
  const [dl, setDl] = useState<Download | null>(null)
  const cachedRef = useRef(cached)
  const failedRef = useRef(failed)
  const running = useRef(false)
  const alive = useRef(true)
  useEffect(() => {
    cachedRef.current = cached
    failedRef.current = failed
  })

  useEffect(() => {
    listCached().then((s) => {
      setCached(s)
      setCacheChecked(true)
    })
    requestPersist()
  }, [])

  const loaded = !tracksT.loading && !stateT.loading && cacheChecked

  // Primeira checagem: se falta alguma faixa, abre a tela de carregamento.
  useEffect(() => {
    if (gate !== 'checking' || !loaded) return
    setGate(tracks.some((t) => !cached.has(t.url)) ? 'blocking' : 'open')
  }, [gate, loaded, tracks, cached])

  // Faixas que saíram da playlist saem do navegador. Só roda com a leitura do banco confirmada
  // (a linha do player existe), para uma falha de rede não apagar tudo.
  useEffect(() => {
    if (!loaded || !stateT.rows.length) return
    const valid = new Set(tracks.map((t) => t.url))
    pruneCache(valid).then(() => setCached((prev) => (prev.size && [...prev].some((u) => !valid.has(u)) ? new Set([...prev].filter((u) => valid.has(u))) : prev)))
  }, [loaded, tracks, stateT.rows.length])

  // Baixa o que falta, uma faixa por vez (na tela de carregamento ou, depois, em segundo plano).
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if ((gate !== 'blocking' && gate !== 'open') || running.current) return
    // A que está tocando vai primeiro; o resto da biblioteca vem depois.
    const pending = () =>
      tracksRef.current
        .filter((t) => !cachedRef.current.has(t.url) && !failedRef.current.has(t.url))
        .sort((a, b) => Number(b.id === stateRef.current?.track_id) - Number(a.id === stateRef.current?.track_id))
    if (!pending().length) {
      setDl(null)
      return
    }
    running.current = true
    ;(async () => {
      let done = 0
      let doneBytes = 0
      let lastEmit = 0
      for (;;) {
        const pend = pending()
        if (!pend.length || !alive.current) break
        const t = pend[0]
        const total = doneBytes + pend.reduce((n, x) => n + x.size_bytes, 0)
        const base = { count: done + pend.length, done, total, name: t.name }
        setDl({ ...base, loaded: doneBytes })
        try {
          await downloadTrack(t.url, t.size_bytes, (l) => {
            const now = performance.now()
            if (now - lastEmit < 120) return
            lastEmit = now
            setDl({ ...base, loaded: doneBytes + l })
          })
          cachedRef.current = new Set(cachedRef.current).add(t.url)
          setCached(cachedRef.current)
          done++
          doneBytes += t.size_bytes
        } catch (e) {
          console.error('[musica] download', t.name, e)
          failedRef.current = new Set(failedRef.current).add(t.url)
          setFailed(failedRef.current)
        }
      }
      running.current = false
      setDl(null)
    })()
  }, [gate, tracks, cached, failed])

  // --- Player ----------------------------------------------------------------------------------
  const [volume, setVolumeState] = useState(readVolume)
  const [blocked, setBlocked] = useState(false)
  const [blobTick, setBlobTick] = useState(0)
  const engineRef = useRef<MusicEngine | null>(null)

  useEffect(() => {
    const e = new MusicEngine()
    e.onBlocked = setBlocked
    e.setVolume(readVolume())
    engineRef.current = e
    const unlock = () => e.retry()
    window.addEventListener('pointerdown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      e.destroy()
      engineRef.current = null
    }
  }, [])

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    localStorage.setItem(VOLUME_KEY, String(v))
  }, [])

  // Prévia: só neste navegador, a partir da metade da música. A música da mesa fica muda aqui enquanto isso.
  const [previewId, setPreviewId] = useState<string | null>(null)
  const previewAudio = useRef<HTMLAudioElement | null>(null)
  const stopPreview = useCallback(() => {
    const a = previewAudio.current
    previewAudio.current = null
    a?.pause()
    a?.removeAttribute('src')
    setPreviewId(null)
  }, [])
  const startPreview = useCallback(
    async (t: Track) => {
      stopPreview()
      const audio = new Audio()
      previewAudio.current = audio
      setPreviewId(t.id)
      const src = (await getBlobUrl(t.url)) ?? t.url
      if (previewAudio.current !== audio) return // parou ou trocou enquanto abria o arquivo
      const end = () => previewAudio.current === audio && stopPreview()
      audio.onended = end
      audio.onerror = end
      audio.volume = readVolume() ** 2
      audio.src = src
      audio.currentTime = t.duration / 2
      audio.play().catch(end)
    },
    [stopPreview],
  )
  useEffect(() => stopPreview, [stopPreview])
  useEffect(() => {
    engineRef.current?.setVolume(previewId ? 0 : volume)
    if (previewAudio.current) previewAudio.current.volume = volume ** 2
  }, [volume, previewId])

  const track = (state?.track_id && tracks.find((t) => t.id === state.track_id)) || null
  const trackUrl = track?.url ?? null
  const trackCached = trackUrl ? cached.has(trackUrl) : false

  // Cria a Blob URL da faixa atual (lê do cache local) e avisa quando ficar pronta.
  useEffect(() => {
    if (trackUrl && trackCached && !peekBlobUrl(trackUrl)) getBlobUrl(trackUrl).then(() => setBlobTick((n) => n + 1))
  }, [trackUrl, trackCached])

  const enabled = gate === 'open' && clockReady
  useEffect(() => {
    const e = engineRef.current
    if (!e) return
    if (!enabled || !state || !track || state.status === 'stopped') {
      e.stop()
      return
    }
    e.sync({
      trackId: track.id,
      src: trackCached && trackUrl ? peekBlobUrl(trackUrl) : null,
      playing: state.status === 'playing',
      expected: getExpected,
      crossfade: state.crossfade,
      duration: track.duration,
    })
  }, [enabled, state, track, trackCached, trackUrl, blobTick, getExpected])

  // --- Comandos do mestre ----------------------------------------------------------------------
  const write = useCallback(
    async (patch: Partial<MusicState>) => {
      const full = { ...patch, updated_at: new Date(serverNow()).toISOString() }
      setStateRows((rs) => rs.map((r) => ({ ...r, ...full })))
      const { error } = await supabase.from('music_state').update(full).eq('id', 1)
      if (error) {
        alert(`Não foi possível controlar a música: ${error.message}`)
        reloadState()
      }
    },
    [serverNow, setStateRows, reloadState],
  )
  const nowIso = useCallback(() => new Date(serverNow()).toISOString(), [serverNow])

  const playTrack = useCallback(
    (id: string, position = 0) => write({ track_id: id, status: 'playing', position, started_at: nowIso() }),
    [write, nowIso],
  )
  /** Toca a partir de uma playlist (nulo = biblioteca), do começo dela ou da faixa indicada. */
  const playFrom = useCallback(
    (playlistId: string | null, trackId?: string) => {
      const s = stateRef.current
      const id = trackId ?? pickFirst(tracksOf(playlistId), s?.repeat_mode ?? 'playlist', s?.shuffle ?? false)?.id
      if (id) return write({ playlist_id: playlistId, track_id: id, status: 'playing', position: 0, started_at: nowIso() })
    },
    [tracksOf, write, nowIso],
  )
  /** Troca de playlist: se algo está tocando, já passa para ela; senão, fica pronta para o play. */
  const selectPlaylist = useCallback(
    (playlistId: string | null) => {
      const s = stateRef.current
      if (s?.status === 'playing') return playFrom(playlistId)
      const first = pickFirst(tracksOf(playlistId), s?.repeat_mode ?? 'playlist', s?.shuffle ?? false)
      return write({ playlist_id: playlistId, track_id: first?.id ?? null, status: 'stopped', position: 0, started_at: null })
    },
    [playFrom, tracksOf, write],
  )
  const pause = useCallback(() => {
    const s = stateRef.current
    const dur = tracksRef.current.find((t) => t.id === s?.track_id)?.duration ?? 0
    return write({ status: 'paused', position: Math.max(0, Math.min(getExpected(), dur)), started_at: null })
  }, [write, getExpected])
  const resume = useCallback(() => {
    const s = stateRef.current
    if (!s) return
    const dur = tracksRef.current.find((t) => t.id === s.track_id)?.duration ?? 0
    if (s.status === 'paused' && s.track_id && s.position < dur) return write({ status: 'playing', started_at: nowIso() })
    const id = s.track_id ?? queueRef.current[0]?.id
    if (id) return playTrack(id)
  }, [write, nowIso, playTrack])
  const togglePlay = useCallback(() => (stateRef.current?.status === 'playing' ? pause() : resume()), [pause, resume])
  const seek = useCallback(
    (seconds: number) => {
      const s = stateRef.current
      if (!s?.track_id) return
      return write({ position: Math.max(0, seconds), started_at: s.status === 'playing' ? nowIso() : null })
    },
    [write, nowIso],
  )
  const next = useCallback(() => {
    const s = stateRef.current
    if (!s) return
    const id = pickNext(queueRef.current, s.track_id, s.repeat_mode, s.shuffle, false)
    if (id) return playTrack(id)
  }, [playTrack])
  const prev = useCallback(() => {
    const s = stateRef.current
    const list = queueRef.current
    if (!s?.track_id || !list.length) return
    if (getExpected() > 3) return playTrack(s.track_id)
    const idx = list.findIndex((t) => t.id === s.track_id)
    return playTrack(list[idx === -1 ? 0 : (idx - 1 + list.length) % list.length].id)
  }, [playTrack, getExpected])
  const setOptions = useCallback((patch: Partial<Pick<MusicState, 'repeat_mode' | 'shuffle' | 'crossfade'>>) => write(patch), [write])

  // Avanço automático (só no navegador do mestre): começa a próxima faixa `crossfade` segundos antes
  // do fim, para as duas se sobreporem em todos os navegadores.
  const advanced = useRef<string | null>(null)
  const nextPick = useRef<{ key: string; id: string | null } | null>(null)
  useEffect(() => {
    if (!isGm) return
    const timer = window.setInterval(() => {
      const s = stateRef.current
      if (!s || s.status !== 'playing' || !queueReady.current) return
      const stop = () => write({ status: 'stopped', position: 0, started_at: null })
      const list = queueRef.current
      const t = tracksRef.current.find((x) => x.id === s.track_id)
      if (!t) {
        const key = `sem-faixa:${s.updated_at}`
        if (advanced.current !== key) {
          advanced.current = key
          stop() // a faixa tocando foi apagada
        }
        return
      }
      if (!t.duration) return
      const key = `${t.id}:${s.started_at}`
      if (advanced.current === key) return
      // Sorteia uma vez só, e de novo se a playlist ou as opções mudarem no meio da faixa.
      const pickKey = [key, s.playlist_id, s.repeat_mode, s.shuffle, ...list.map((x) => x.id)].join()
      if (nextPick.current?.key !== pickKey) nextPick.current = { key: pickKey, id: pickNext(list, t.id, s.repeat_mode, s.shuffle, true) }
      const nextId = nextPick.current.id
      const remaining = t.duration - getExpected()
      const fade = nextId && nextId !== t.id ? Math.min(s.crossfade, t.duration / 2) : 0
      if (remaining < -2) {
        advanced.current = key
        stop() // o mestre voltou depois do fim da faixa: não começa outra de surpresa
      } else if (remaining <= fade + 0.05) {
        advanced.current = key
        if (nextId) playTrack(nextId)
        else stop()
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [isGm, write, playTrack, getExpected])

  // --- Envio de arquivos (mestre) --------------------------------------------------------------
  const [uploading, setUploading] = useState<UploadStatus | null>(null)
  const { reload: reloadTracks } = tracksT
  const { reload: reloadLists } = playlistsT
  const { reload: reloadItems } = itemsT
  const reloadPlaylists = useCallback(() => Promise.all([reloadLists(), reloadItems()]), [reloadLists, reloadItems])

  /** Faz `work` com cada item, um por vez, mostrando o andamento. Um erro não interrompe os outros. */
  const runBatch = useCallback(
    async <T extends { name: string }>(list: T[], work: (item: T, show: (patch: Partial<UploadStatus>) => void) => Promise<[before: number, after: number]>) => {
      let st: UploadStatus = { phase: 'comprimindo', progress: 0, current: 0, total: list.length, name: '', before: 0, after: 0, errors: [] }
      const show = (patch: Partial<UploadStatus>) => setUploading((st = { ...st, ...patch }))
      for (const [i, item] of list.entries()) {
        show({ phase: 'comprimindo', progress: 0, current: i + 1, name: item.name })
        try {
          const [before, after] = await work(item, show)
          show({ before: st.before + before, after: st.after + after })
        } catch (e) {
          show({ errors: [...st.errors, `${item.name}: ${(e as Error).message}`] })
        }
      }
      show({ name: '' })
      reloadTracks()
      reloadItems()
    },
    [reloadTracks, reloadItems],
  )

  /** O mestre já tem o arquivo. Guarda só depois de gravar no banco, senão a limpeza do cache o apagaria. */
  const keepLocal = useCallback(async (url: string, file: File) => {
    await putFile(url, file, musicContentType(file))
    setCached((prev) => new Set(prev).add(url))
  }, [])

  /** Comprime e envia. Com uma playlist aberta, as músicas novas já entram nela. */
  const upload = useCallback(
    (files: File[], playlistId: string | null) => {
      let sort = Math.max(-1, ...tracksRef.current.map((t) => t.sort)) + 1
      let itemSort = Math.max(-1, ...itemsRef.current.filter((i) => i.playlist_id === playlistId).map((i) => i.sort)) + 1
      return runBatch(files, async (file, show) => {
        let small: File | null = null
        let compressed = true
        try {
          small = await compressMusic(file, (progress) => show({ progress }))
        } catch (e) {
          console.error('[musica] compressão', file.name, e)
          compressed = false // vai o original; dá para comprimir depois
        }
        const final = small ?? file
        if (final.size > MUSIC_MAX_BYTES) throw new Error('maior que 50 MB, mesmo comprimida')
        show({ phase: 'enviando' })
        const { url, path, duration } = await sendFile(final)
        const id = crypto.randomUUID()
        const name = file.name.replace(/\.[^.]+$/, '')
        const { error } = await supabase.from('tracks').insert({ id, name, url, path, duration, size_bytes: final.size, compressed, sort: sort++ })
        if (error) {
          await supabase.storage.from(MUSIC_BUCKET).remove([path])
          throw error
        }
        await keepLocal(url, final)
        if (playlistId) {
          const { error: e } = await supabase.from('playlist_tracks').insert({ playlist_id: playlistId, track_id: id, sort: itemSort++ })
          if (e) throw new Error(`enviada, mas não entrou na playlist (${e.message})`)
        }
        if (!compressed) throw new Error('enviada sem comprimir (este navegador não conseguiu)')
        return small ? [file.size, small.size] : [0, 0]
      })
    },
    [runBatch, keepLocal],
  )

  /** Comprime as músicas enviadas antes do compactador e troca o arquivo de cada uma. O antigo sai do Storage. */
  const compressExisting = useCallback(
    () =>
      runBatch(tracksRef.current.filter((t) => !t.compressed), async (t, show) => {
        const res = await fetch(t.url)
        if (!res.ok) throw new Error(`não foi possível baixar (HTTP ${res.status})`)
        const file = new File([await res.blob()], t.path.split('/').pop() ?? 'musica.mp3')
        const small = await compressMusic(file, (progress) => show({ progress }))
        const patch: Partial<Track> = { compressed: true }
        if (small) {
          show({ phase: 'enviando' })
          const { url, path, duration } = await sendFile(small)
          Object.assign(patch, { url, path, duration, size_bytes: small.size })
        }
        // Sem permissão o banco não altera nada e também não devolve erro: por isso o select.
        const { data, error } = await supabase.from('tracks').update(patch).eq('id', t.id).select('id')
        if (error || !data.length) {
          if (patch.path) await supabase.storage.from(MUSIC_BUCKET).remove([patch.path])
          throw error ?? new Error('o banco não deixou trocar o arquivo')
        }
        if (!small || !patch.url) return [0, 0]
        await keepLocal(patch.url, small)
        // O arquivo antigo só sai depois que a faixa já aponta para o novo.
        await supabase.storage.from(MUSIC_BUCKET).remove([t.path])
        return [file.size, small.size]
      }),
    [runBatch, keepLocal],
  )

  return {
    isGm,
    tracks,
    library,
    playlists,
    items,
    tracksOf,
    queue,
    reloadPlaylists,
    setItems: itemsT.setRows,
    state,
    track,
    volume,
    setVolume,
    previewId,
    startPreview,
    stopPreview,
    /** O navegador bloqueou o som até o usuário clicar. */
    blocked,
    unlock: () => engineRef.current?.retry(),
    getExpected,
    /** Tela de carregamento (só quando o gate está em blocking). */
    loader: {
      open: gate === 'blocking',
      skipped: gate === 'skipped',
      dl,
      missing: tracks.filter((t) => !cached.has(t.url)).length,
      failed: tracks.filter((t) => failed.has(t.url) && !cached.has(t.url)).length,
      enter: () => setGate('open'),
      skip: () => setGate('skipped'),
      enable: () => setGate('open'),
      retry: () => setFailed(new Set()),
    },
    cached,
    uploading,
    dismissUpload: () => setUploading(null),
    upload,
    compressExisting,
    playFrom,
    selectPlaylist,
    togglePlay,
    seek,
    next,
    prev,
    setOptions,
  }
}

export type Music = ReturnType<typeof useMusic>

async function sendFile(file: File) {
  const duration = await measureDuration(file)
  return { ...(await uploadMusic(file)), duration }
}

/** Descobre a duração (segundos) lendo só os metadados do arquivo. */
function measureDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const audio = new Audio()
    const done = () => URL.revokeObjectURL(url)
    audio.preload = 'metadata'
    audio.onloadedmetadata = () => {
      const d = audio.duration
      done()
      if (Number.isFinite(d) && d > 0) resolve(d)
      else reject(new Error('não foi possível ler a duração'))
    }
    audio.onerror = () => {
      done()
      reject(new Error('arquivo de áudio inválido'))
    }
    audio.src = url
  })
}
