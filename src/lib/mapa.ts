import type { Scene } from './types'

/** Tamanho, em pixels, do tabuleiro de uma cena sem imagem de mapa. */
export const BLANK_W = 2100
export const BLANK_H = 1400

/** Meio do tabuleiro, em pixels da imagem do mapa. */
export async function centroDoMapa(scene: Scene): Promise<{ x: number; y: number }> {
  if (!scene.map_url) return { x: BLANK_W / 2, y: BLANK_H / 2 }
  const url = scene.map_url
  // A imagem já foi baixada para desenhar o mapa, então vem do cache do navegador.
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('a imagem do mapa não carregou.'))
    el.src = url
  })
  return { x: img.naturalWidth / 2, y: img.naturalHeight / 2 }
}
