import type { Slide } from '../lib/types'

/**
 * Desenha um slide em 16:9, do maior tamanho que couber no espaço disponível.
 * Os textos usam unidades do próprio slide (cqw), então ficam proporcionais em qualquer tamanho,
 * da miniatura à tela cheia dos jogadores.
 */
export function SlideView({ slide, empty = 'Aguardando o mestre…' }: { slide: Slide | null; empty?: string }) {
  return (
    <div className="slide-fit">
      {slide ? (
        <SlideBody slide={slide} />
      ) : (
        <div className="slide slide-empty">
          <span>{empty}</span>
        </div>
      )}
    </div>
  )
}

function SlideBody({ slide }: { slide: Slide }) {
  const { title, body, image_url: img, bg_color: bg } = slide
  const hasText = Boolean(title.trim() || body.trim())
  const layout = !img ? 'texto' : slide.layout === 'cheio' && !hasText ? 'imagem' : slide.layout

  const text = hasText && (
    <div className="slide-text">
      {title.trim() && <h2 className="slide-title">{title}</h2>}
      {body.trim() && <p className="slide-body-text">{body}</p>}
    </div>
  )

  return (
    <div className={`slide layout-${layout}`} style={{ background: bg }}>
      {layout === 'imagem' && <img className="slide-img contain" src={img!} alt="" draggable={false} />}
      {layout === 'cheio' && (
        <>
          <img className="slide-img cover" src={img!} alt="" draggable={false} />
          <div className="slide-shade" />
          {text}
        </>
      )}
      {layout === 'lado' && (
        <>
          <div className="slide-side-img">
            <img className="slide-img contain" src={img!} alt="" draggable={false} />
          </div>
          {text}
        </>
      )}
      {layout === 'texto' && text}
    </div>
  )
}
