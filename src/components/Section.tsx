import { useState, type ReactNode } from 'react'

const KEY = 'rpg.sections'

function readState(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

/** Seção do painel lateral que pode ser recolhida; o estado fica salvo no navegador. */
export function Section({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(() => readState()[id] ?? true)

  function toggle() {
    const next = !open
    setOpen(next)
    localStorage.setItem(KEY, JSON.stringify({ ...readState(), [id]: next }))
  }

  return (
    <section className={`panel ${open ? 'open' : 'collapsed'} ${className}`}>
      <button className="section-head" onClick={toggle} aria-expanded={open}>
        <span className="chevron">{open ? '▾' : '▸'}</span>
        <h3>{title}</h3>
      </button>
      {open && <div className="section-body">{children}</div>}
    </section>
  )
}
