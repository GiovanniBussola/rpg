import { useEffect, useState } from 'react'
import { configured } from './lib/supabase'
import type { Me } from './lib/types'
import { useSession } from './hooks/useSession'
import { Home } from './components/Home'
import { Table } from './components/Table'

const STORAGE_KEY = 'rpg.me'

function loadMe(): Me | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Me) : null
  } catch {
    return null
  }
}

export default function App() {
  const [me, setMe] = useState<Me | null>(loadMe)
  const { session, ready } = useSession()

  useEffect(() => {
    if (me) localStorage.setItem(STORAGE_KEY, JSON.stringify(me))
    else localStorage.removeItem(STORAGE_KEY)
  }, [me])

  if (!configured) return <SetupNeeded />
  if (!ready) return <div className="center muted">Carregando…</div>

  // Quem escolheu "mestre" mas perdeu a sessão volta para a tela inicial.
  const effective = me?.role === 'gm' && !session ? null : me

  if (!effective) return <Home hasGmSession={Boolean(session)} onChoose={setMe} />
  return <Table me={effective} onLeave={() => setMe(null)} />
}

function SetupNeeded() {
  return (
    <div className="center">
      <div className="card narrow">
        <h1>Configuração pendente</h1>
        <p>
          Crie o arquivo <code>.env.local</code> na raiz do projeto com as chaves do Supabase (veja{' '}
          <code>.env.example</code>) e reinicie o <code>npm run dev</code>.
        </p>
      </div>
    </div>
  )
}
