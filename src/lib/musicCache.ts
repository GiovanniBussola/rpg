// Cópia local das músicas. Cada navegador guarda os arquivos no Cache Storage (chave = URL da faixa),
// então só baixa de novo o que for novo. Sem Cache Storage (site em http puro), guarda só na memória.

const CACHE_NAME = 'rpg-musicas'
const hasCache = typeof caches !== 'undefined'

/** Alternativa em memória quando não há Cache Storage. */
const memory = new Map<string, Blob>()
/** Blob URLs já criadas (uma por faixa), usadas pelo player. */
const blobUrls = new Map<string, string>()

/** Pede ao navegador para não apagar os arquivos sozinho quando faltar espaço. */
export async function requestPersist() {
  try {
    await navigator.storage?.persist?.()
  } catch {
    /* sem suporte: tudo bem */
  }
}

export async function listCached(): Promise<Set<string>> {
  if (!hasCache) return new Set(memory.keys())
  try {
    const cache = await caches.open(CACHE_NAME)
    return new Set((await cache.keys()).map((r) => r.url))
  } catch {
    return new Set(memory.keys())
  }
}

async function store(url: string, blob: Blob) {
  if (hasCache) {
    try {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(url, new Response(blob, { headers: { 'Content-Type': blob.type, 'Content-Length': String(blob.size) } }))
      return
    } catch {
      /* cota cheia ou bloqueado: cai para a memória */
    }
  }
  memory.set(url, blob)
}

/** Baixa a faixa e guarda localmente, avisando o progresso em bytes. */
export async function downloadTrack(url: string, expectedBytes: number, onProgress: (loadedBytes: number) => void) {
  const res = await fetch(url)
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
  const total = Number(res.headers.get('content-length')) || expectedBytes
  const reader = res.body.getReader()
  const chunks: BlobPart[] = []
  let loaded = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value as BlobPart)
    loaded += value.byteLength
    onProgress(total ? Math.min(loaded, total) : loaded)
  }
  await store(url, new Blob(chunks, { type: res.headers.get('content-type') || 'audio/mpeg' }))
}

/** O mestre já tem o arquivo que acabou de enviar: guarda direto, sem baixar de novo. */
export async function putFile(url: string, file: File, type: string) {
  await store(url, new Blob([file], { type }))
}

/** Blob URL da cópia local (cria na primeira vez). Nulo se a faixa não está guardada. */
export async function getBlobUrl(url: string): Promise<string | null> {
  const known = blobUrls.get(url)
  if (known) return known
  let blob: Blob | undefined = memory.get(url)
  if (!blob && hasCache) {
    try {
      const cache = await caches.open(CACHE_NAME)
      blob = await (await cache.match(url))?.blob()
    } catch {
      /* ignora */
    }
  }
  if (!blob) return null
  const made = blobUrls.get(url) ?? URL.createObjectURL(blob)
  blobUrls.set(url, made)
  return made
}

/** Versão síncrona: só devolve se a Blob URL já foi criada por getBlobUrl. */
export function peekBlobUrl(url: string): string | null {
  return blobUrls.get(url) ?? null
}

/** Apaga o que não está mais na playlist. */
export async function pruneCache(valid: Set<string>) {
  for (const [url, blobUrl] of blobUrls) {
    if (!valid.has(url)) {
      URL.revokeObjectURL(blobUrl)
      blobUrls.delete(url)
    }
  }
  for (const url of [...memory.keys()]) if (!valid.has(url)) memory.delete(url)
  if (!hasCache) return
  try {
    const cache = await caches.open(CACHE_NAME)
    for (const req of await cache.keys()) if (!valid.has(req.url)) await cache.delete(req)
  } catch {
    /* ignora */
  }
}
