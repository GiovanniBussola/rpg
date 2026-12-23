// Motor de reprodução: toca a cópia local com HTMLAudioElement e faz os fades.
// Mantém no máximo uma faixa "principal" e as que estão saindo (crossfade). Cada canal tem um ganho
// de 0 a 1 que sobe/desce linearmente; o volume do elemento é ganho × volume do usuário.

export type Desired = {
  trackId: string
  /** Blob URL da cópia local; nulo enquanto ainda está sendo carregada (a faixa antiga já sai). */
  src: string | null
  playing: boolean
  /** Posição esperada agora, em segundos (calculada com o relógio do servidor). */
  expected: () => number
  crossfade: number
  duration: number
}

type Channel = {
  audio: HTMLAudioElement
  trackId: string
  src: string
  main: boolean
  gain: number
  target: number
  /** Ganho por segundo. */
  rate: number
  /** O que fazer ao chegar em zero. */
  onZero: 'pause' | 'remove'
}

const QUICK_FADE = 0.3
const DRIFT_LIMIT = 0.3
const DRIFT_CHECK_MS = 2500
const TICK_MS = 50

export class MusicEngine {
  /** Avisa quando o navegador bloqueia o som até o usuário clicar. */
  onBlocked: (blocked: boolean) => void = () => {}

  private channels: Channel[] = []
  private master = 1
  private desired: Desired | null = null
  private timer: number
  private last = performance.now()
  private sinceCheck = 0

  constructor() {
    this.timer = window.setInterval(() => this.tick(), TICK_MS)
  }

  setVolume(v: number) {
    this.master = v
    for (const c of this.channels) this.applyGain(c)
  }

  destroy() {
    window.clearInterval(this.timer)
    for (const c of this.channels) this.dispose(c)
    this.channels = []
  }

  /** Tenta tocar de novo (depois de um clique do usuário). */
  retry() {
    const main = this.main()
    if (main && this.desired?.playing && main.audio.paused && !main.audio.ended) this.play(main)
  }

  /** Para tudo (sem faixa, desligado ou parado). */
  stop() {
    this.desired = null
    for (const c of this.channels) this.ramp(c, 0, QUICK_FADE, 'remove')
  }

  sync(d: Desired) {
    this.desired = d
    let main = this.main()
    if (main && (main.trackId !== d.trackId || (d.src && main.src !== d.src))) {
      // Troca de faixa (ou de arquivo da mesma faixa, que foi comprimida): a atual sai pelo tempo do crossfade.
      main.main = false
      this.ramp(main, 0, d.crossfade > 0 ? d.crossfade : 0.05, 'remove')
      main = undefined
    }
    const hadPrev = this.channels.some((c) => !c.main && c.target === 0 && c.gain > 0)
    if (!d.src) return

    if (!d.playing) {
      if (main) this.ramp(main, 0, QUICK_FADE, 'pause')
      return
    }
    if (d.expected() >= d.duration) return // acabou
    if (!main) {
      const audio = new Audio(d.src)
      audio.preload = 'auto'
      main = { audio, trackId: d.trackId, src: d.src, main: true, gain: 0, target: 0, rate: 1, onZero: 'pause' }
      this.channels.push(main)
      this.seek(main, d.expected())
      this.ramp(main, 1, hadPrev && d.crossfade > 0 ? d.crossfade : QUICK_FADE, 'pause')
      this.play(main)
      return
    }
    if (main.audio.paused) {
      this.seek(main, d.expected())
      this.play(main)
    }
    this.ramp(main, 1, QUICK_FADE, 'pause')
  }

  private main() {
    return this.channels.find((c) => c.main)
  }

  private ramp(c: Channel, target: number, seconds: number, onZero: Channel['onZero']) {
    if (c.target === target && c.onZero === onZero) return
    c.target = target
    c.onZero = onZero
    // Ritmo para percorrer a distância que falta no tempo pedido.
    c.rate = Math.max(Math.abs(target - c.gain), 0.01) / Math.max(seconds, 0.02)
    if (c.gain === target) this.finishRamp(c)
  }

  private seek(c: Channel, seconds: number) {
    try {
      c.audio.currentTime = Math.max(0, seconds)
    } catch {
      /* ainda sem metadados: o navegador aplica depois */
    }
  }

  private play(c: Channel) {
    this.applyGain(c)
    c.audio.play().then(
      () => this.onBlocked(false),
      (e: unknown) => {
        if ((e as Error).name === 'NotAllowedError') this.onBlocked(true)
      },
    )
  }

  private applyGain(c: Channel) {
    // Curva quadrática: o controle fica mais fino nos volumes baixos.
    c.audio.volume = Math.min(1, Math.max(0, c.gain * this.master * this.master))
  }

  private dispose(c: Channel) {
    c.audio.pause()
    c.audio.removeAttribute('src')
    c.audio.load()
  }

  private finishRamp(c: Channel) {
    if (c.target !== 0) return
    if (c.onZero === 'remove') {
      this.dispose(c)
      this.channels = this.channels.filter((x) => x !== c)
    } else {
      c.audio.pause()
      // Pausado: já deixa a posição certa para quando voltar.
      if (c.main && this.desired && !this.desired.playing) this.seek(c, this.desired.expected())
    }
  }

  private tick() {
    const now = performance.now()
    const dt = (now - this.last) / 1000
    this.last = now
    for (const c of [...this.channels]) {
      if (c.gain === c.target) continue
      const step = c.rate * dt
      c.gain = c.gain < c.target ? Math.min(c.target, c.gain + step) : Math.max(c.target, c.gain - step)
      this.applyGain(c)
      if (c.gain === c.target) this.finishRamp(c)
    }

    this.sinceCheck += dt * 1000
    if (this.sinceCheck < DRIFT_CHECK_MS) return
    this.sinceCheck = 0
    const d = this.desired
    const main = this.main()
    if (!d || !main || !d.playing || main.target === 0) return
    const exp = d.expected()
    if (exp >= d.duration - 0.2) return
    if (main.audio.paused) {
      this.retry()
    } else if (main.audio.readyState >= 1 && Math.abs(main.audio.currentTime - exp) > DRIFT_LIMIT) {
      this.seek(main, exp)
    }
  }
}
