import { useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Character, Me } from '../lib/types'
import { useTable } from '../hooks/useTable'
import { Avatar } from './Avatar'
import { CreateCharacter } from './CreateCharacter'

type Props = {
  hasGmSession: boolean
  onChoose: (me: Me) => void
}

export function Home({ hasGmSession, onChoose }: Props) {
  const { rows: characters, loading, reload } = useTable<Character>('characters', { order: ['sort', true] })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // Só o mestre cria personagens (o banco não deixa jogadores): sem login, o botão pede para entrar antes.
  const [criar, setCriar] = useState(false)
  const [criado, setCriado] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)

  function novoPersonagem() {
    setCriado('')
    setCriar(true)
    if (!hasGmSession) emailRef.current?.focus()
  }

  async function login(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setError('E-mail ou senha incorretos')
    // Quem entrou para criar um personagem fica aqui, e a janela de criar abre.
    else if (!criar) onChoose({ role: 'gm' })
  }

  return (
    <div className="center">
      <div className="home">
        <h1 className="title">Mesa de Tormenta20</h1>

        <section className="card">
          <h2>Escolha seu personagem</h2>
          {loading && <p className="muted">Carregando…</p>}
          {!loading && characters.length === 0 && (
            <p className="muted">O mestre ainda não cadastrou personagens.</p>
          )}
          <div className="char-grid">
            {characters.map((c) => (
              <button key={c.id} className="char-pick" onClick={() => onChoose({ role: 'player', characterId: c.id })}>
                <Avatar character={c} size={56} />
                <span>{c.name}</span>
              </button>
            ))}
            <button className="char-pick char-novo" disabled={loading} onClick={novoPersonagem}>
              <span className="char-novo-mais" aria-hidden="true">
                +
              </span>
              <span>Criar personagem</span>
            </button>
          </div>
          {criado && (
            <p className="home-aviso" role="status">
              {criado} foi criado. As perícias, o PV e o PM você completa na ficha.
            </p>
          )}
        </section>

        <section className="card">
          <h2>Mestre</h2>
          {hasGmSession ? (
            <button className="primary" onClick={() => onChoose({ role: 'gm' })}>
              Entrar como mestre
            </button>
          ) : (
            <form className="stack" onSubmit={login}>
              {criar && (
                <p className="home-aviso" role="status">
                  Só o mestre cria personagens. Entre aqui e a criação abre em seguida.
                </p>
              )}
              <input ref={emailRef} type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input
                type="password"
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {error && <p className="error">{error}</p>}
              <button className="primary" disabled={busy}>
                {busy ? 'Entrando…' : 'Entrar'}
              </button>
            </form>
          )}
        </section>
      </div>
      {criar && hasGmSession && (
        <CreateCharacter
          characters={characters}
          onClose={() => setCriar(false)}
          onCreated={(c) => {
            setCriar(false)
            setCriado(c.name)
            void reload()
          }}
        />
      )}
    </div>
  )
}
