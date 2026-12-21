import type { Music } from '../hooks/useMusic'

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)

/** Tela cheia mostrada ao entrar quando faltam músicas neste navegador. O clique em Entrar também libera o som. */
export function MusicLoader({ music }: { music: Music }) {
  const { open, dl, missing, failed, enter, skip, retry } = music.loader
  if (!open) return null

  const downloading = dl !== null
  const stuck = !downloading && missing > 0 // o que falta falhou
  const pct = dl && dl.total > 0 ? Math.min(100, (dl.loaded / dl.total) * 100) : 0

  return (
    <div className="music-loader" role="dialog" aria-modal="true" aria-label="Baixando músicas">
      <div className="card music-loader-card">
        <h2>{downloading ? 'Baixando músicas novas' : stuck ? 'Não foi possível baixar tudo' : 'Músicas prontas'}</h2>
        {dl && (
          <>
            <p className="muted">
              {Math.min(dl.done + 1, dl.count)} de {dl.count} ({mb(dl.loaded)} de {mb(dl.total)} MB)
              {dl.name ? ` · ${dl.name}` : ''}
            </p>
            <div className="bar">
              <div className="fill" style={{ width: `${pct}%`, background: 'var(--accent-2)' }} />
            </div>
          </>
        )}
        {stuck && <p className="muted">{failed} faixa(s) falharam. Verifique a conexão e tente de novo.</p>}
        {!downloading && !stuck && <p className="muted">Tudo guardado neste navegador. A música toca em sincronia com a mesa.</p>}
        <div className="row">
          {!downloading && !stuck && (
            <button className="primary" onClick={enter}>
              Entrar
            </button>
          )}
          {stuck && (
            <button className="primary" onClick={retry}>
              Tentar de novo
            </button>
          )}
          <button onClick={skip}>Entrar sem música</button>
        </div>
      </div>
    </div>
  )
}
