// Compactador de músicas: converte para Opus (em .ogg) no próprio navegador do mestre, antes do envio.
// A biblioteca de áudio só é baixada no primeiro uso.

/** 96 kbps em Opus: metade de um MP3 de 192 kbps, sem diferença que se note numa mesa. */
const BITRATE = 96_000
/** Só vale trocar o arquivo se economizar pelo menos 10%. */
const MIN_GAIN = 0.9

/**
 * Devolve a versão compactada, ou nulo se o arquivo já é pequeno.
 * Dá erro se o navegador não sabe converter este arquivo.
 */
export async function compressMusic(file: File, onProgress: (fraction: number) => void): Promise<File | null> {
  const { BlobSource, BufferTarget, Conversion, Input, MP3, MP4, OGG, OggOutputFormat, Output, canEncodeAudio } = await import('mediabunny')
  if (!(await canEncodeAudio('opus', { numberOfChannels: 2, sampleRate: 48_000, bitrate: BITRATE }))) {
    throw new Error('este navegador não sabe comprimir áudio')
  }
  const input = new Input({ formats: [MP3, OGG, MP4], source: new BlobSource(file) })
  try {
    const target = new BufferTarget()
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new OggOutputFormat(), target }),
      tracks: 'primary',
      video: { discard: true },
      audio: { codec: 'opus', bitrate: BITRATE, sampleRate: 48_000, numberOfChannels: 2, forceTranscode: true },
      tags: {}, // sem a capa do disco, que também pesa
    })
    if (!conversion.isValid) throw new Error('formato de áudio não reconhecido')
    conversion.onProgress = onProgress
    await conversion.execute()
    if (!target.buffer) throw new Error('a conversão não gerou o arquivo')
    if (target.buffer.byteLength > file.size * MIN_GAIN) return null
    return new File([target.buffer], file.name.replace(/\.[^.]+$/, '') + '.ogg', { type: 'audio/ogg' })
  } finally {
    input.dispose()
  }
}
