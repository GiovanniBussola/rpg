import { useEffect, useRef, useState, type FormEvent } from 'react'
import { classeDe, classesDe, gruposDaClasse, nivelDe, type ClasseEscolhida } from '../lib/classes'
import { quantosConcedidos, sempreDevota, devocaoDe } from '../lib/deuses'
import { NIVEL_MAX, comAtributos, daFicha, evoluir, novidadesDoNivel, treinadasPelosNumeros, type Mudanca } from '../lib/evolucao'
import { gastosDaFicha, paraHabilidade } from '../lib/gastos'
import { ganhosDeParceiro } from '../lib/parceiros'
import { classeBasica, faltaNosOpcionais, poderesDasClasses, poderesGastos, type Escolhas as Dados } from '../lib/personagem'
import { ehAumento, poderDe, quantasVezes } from '../lib/poderes'
import { PERICIAS, type Sheet } from '../lib/sheet'
import { supabase } from '../lib/supabase'
import { chave } from '../lib/texto'
import type { Character } from '../lib/types'
import { Escolhas, Fonte, Opcao } from './CriarPartes'
import { EscolherClasse } from './EscolherClasse'
import { EscolherDistincoes } from './EscolherDistincoes'
import { EscolherDivindade } from './EscolherDivindade'
import { EscolherOpcionais } from './EscolherOpcionais'
import { EscolherOrigem } from './EscolherOrigem'
import { EscolherPoderes } from './EscolherPoderes'
import { EscolherRaca } from './EscolherRaca'
import { Multiclasse, NovaClasse, OpcoesDaClasse } from './Multiclasse'

type Props = {
  character: Character
  mestre: boolean
  /** Subir um nível ou mudar as escolhas (classe, nível, raça, poderes…). */
  modo: 'subir' | 'editar'
  onSave: (p: Partial<Character> & { sheet: Sheet }) => void
  onClose: () => void
}

const PARTES = [
  { id: 'classe', nome: 'Classe e nível' },
  { id: 'raca', nome: 'Raça' },
  { id: 'origem', nome: 'Origem' },
  { id: 'divindade', nome: 'Divindade' },
  { id: 'opcionais', nome: 'Idade e complicações' },
  { id: 'pericias', nome: 'Perícias treinadas' },
  { id: 'distincoes', nome: 'Distinções' },
  { id: 'poderes', nome: 'Poderes' },
] as const
type Parte = (typeof PARTES)[number]['id']

/** As escolhas com um nível a mais na classe dada, que pode ser nova. */
function comNivel(e: Dados, id: string): Dados {
  const mais = (c: ClasseEscolhida) => (c.id === id ? { ...c, nivel: c.nivel + 1 } : c)
  if (classesDe(e).some((c) => c.id === id)) return { ...e, classe: e.classe && mais(e.classe), multiclasse: e.multiclasse.map(mais) }
  return { ...e, multiclasse: [...e.multiclasse, { id, nivel: 1 }] }
}

/** Janela da ficha para subir de nível ou trocar as escolhas. Nada é gravado antes do botão do rodapé. */
export function EvoluirPersonagem({ character: c, mestre, modo, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const corpoRef = useRef<HTMLDivElement>(null)
  const [antes] = useState(() => daFicha(c.sheet ?? {}))
  /** Ao subir: a classe que ganha o nível. */
  const [sobe, setSobe] = useState(antes.classe?.id ?? '')
  const [inicio] = useState<Dados>(() => (modo === 'subir' ? comNivel(antes, sobe) : antes))
  const [escolhas, setEscolhas] = useState(inicio)
  const [parte, setParte] = useState<Parte>('classe')
  // Quem não foi criado pelo site já tem os números prontos: marcar a classe só registra.
  const registrado = Boolean(antes.classe)
  const [ajustar, setAjustar] = useState(registrado)
  const [levarPm, setLevarPm] = useState(registrado)
  const [busy, setBusy] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  const dados = ajustar ? comAtributos(antes, escolhas) : escolhas
  const { patch, mudancas, pericias } = evoluir(c, dados, ajustar)
  const mudar = (m: Partial<Dados>) => {
    setErro('')
    setEscolhas((e) => ({ ...e, ...m }))
  }
  const nivel = nivelDe(dados)
  const classes = classesDe(dados)
  const subida = classes.find((c) => c.id === sobe)
  const novidades = novidadesDoNivel(subida)
  const quantos = poderesDasClasses(dados) - poderesDasClasses(antes)
  const concedidos = (e: Dados) => quantosConcedidos(devocaoDe(e.divindade), classesDe(e), e.fundamentalista)
  const novaClasse = modo === 'subir' && !classesDe(antes).some((c) => c.id === sobe)
  /** Classe nova que obriga à devoção ou dá mais um poder concedido. */
  const mudaDevocao = novaClasse && Boolean(subida && sempreDevota([subida])) && (!antes.divindade || concedidos({ ...dados, divindade: antes.divindade, fundamentalista: antes.fundamentalista }) > concedidos(antes))
  const pegos = poderesGastos(dados) - poderesGastos(antes)

  const tinhaPm = new Set(gastosDaFicha(c.sheet).map((g) => chave(g.nome)))
  const novosPm = gastosDaFicha(patch.sheet).filter((g) => !tinhaPm.has(chave(g.nome)))
  const parceirosAntes = ganhosDeParceiro(antes)
  const parceiros = ganhosDeParceiro(dados).filter((g) => !parceirosAntes.some((a) => a.chave === g.chave && a.nivel === g.nivel))
  const mais = Math.max(0, dados.atributos.int ?? 0) - Math.max(0, antes.atributos.int ?? 0)
  const treinosNovos = (dados.prontas ?? []).filter((t) => !antes.prontas!.includes(t)).length

  function subirEm(id: string) {
    setErro('')
    setSobe(id)
    // O que foi escolhido aqui e depende de classe sai junto com ela.
    setEscolhas((e) => ({ ...comNivel(antes, id), poderes: e.poderes.filter((p) => !poderDe(p.id)?.classe || antes.poderes.some((a) => a.id === p.id)), prontas: e.prontas }))
  }

  const mexeu = JSON.stringify(escolhas) !== JSON.stringify(inicio)
  function fechar() {
    if (busy || (mexeu && !confirm('Fechar sem salvar as escolhas?'))) return
    onClose()
  }

  function problema(): string | null {
    if (!dados.classe) return 'Escolha a classe.'
    if (nivel > NIVEL_MAX) return 'Os níveis das classes passam de 20 no total.'
    for (const c of registrado ? classes : dados.multiclasse) {
      const classe = classeDe(c.id)!
      const grupo = gruposDaClasse(classe, c).find((g) => !g.opcoes.some((o) => o.id === c.opcoes?.[g.id]))
      if (grupo) return `${classe.nome}: escolha uma opção em ${grupo.nome}.`
    }
    const devota = sempreDevota(classes)
    if (novaClasse && devota && !dados.divindade) return `${devota.nome} é sempre devoto: escolha a divindade.`
    if (modo === 'editar' && mestre) {
      const falta = faltaNosOpcionais(dados)
      if (falta) return falta
    }
    if (dados.poderes.some((p) => ehAumento(p.id) && quantasVezes(p) === 0)) return 'Aumento de Atributo: escolha o atributo.'
    return null
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    const p = problema()
    setErro(p ?? '')
    if (p || busy) return
    if (modo === 'subir' && pegos < quantos && !confirm('Falta escolher o poder deste nível. Subir assim mesmo? Dá para escolher depois em Editar escolhas.')) return
    setBusy(true)
    onSave(patch)
    if (levarPm && novosPm.length > 0) {
      const { data, error } = await supabase.from('habilidades').select('name, sort').eq('character_id', c.id)
      const ja = new Set((data ?? []).map((h) => chave(h.name as string)))
      const sort = Math.max(-1, ...(data ?? []).map((h) => h.sort as number)) + 1
      const levar = novosPm.filter((g) => !ja.has(chave(g.nome)))
      const falha = error ?? (levar.length > 0 ? (await supabase.from('habilidades').insert(levar.map((g, i) => ({ ...paraHabilidade(g), character_id: c.id, sort: sort + i })))).error : null)
      if (falha) alert(`A ficha foi salva, mas as habilidades que gastam PM não entraram: ${falha.message}. Adicione pela aba Habilidades.`)
    }
    onClose()
  }

  const escolherPoderes = (
    <EscolherPoderes dados={dados} mestre={mestre} subindo={modo === 'subir' ? { antes: antes.poderes, quantos } : undefined} onChange={(poderes) => mudar({ poderes })} />
  )
  const treinos = <Treinadas lista={dados.prontas ?? []} onChange={(prontas) => mudar({ prontas })} />

  const resumo = (
    <section className="evoluir-resumo" aria-label="O que muda na ficha">
      {mudancas.length > 0 && <Mudancas lista={mudancas} />}
      {pericias.length > 0 && (
        <details>
          <summary>{pericias.length === 1 ? '1 perícia muda' : `${pericias.length} perícias mudam`}</summary>
          <Mudancas lista={pericias} />
        </details>
      )}
      {ajustar && mudancas.length + pericias.length === 0 && <p className="muted">Nenhum número muda.</p>}
      {novosPm.length > 0 && (
        <label className="check">
          <input type="checkbox" checked={levarPm} onChange={(e) => setLevarPm(e.target.checked)} />
          <span>
            Pôr na aba Habilidades: {novosPm.map((g) => `${g.nome} (${g.custo} PM)`).join(', ')}
          </span>
        </label>
      )}
      {parceiros.length > 0 && (
        <p className="muted small-text">
          Parceiros e montarias: {parceiros.map((g) => `${g.motivo} (${g.nivel})`).join(', ')}. {mestre ? 'Ajuste na ficha.' : 'O mestre ajusta na ficha.'}
        </p>
      )}
    </section>
  )

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal criar-personagem"
      aria-labelledby="evoluir-titulo"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        fechar()
      }}
    >
      <form className="hab-form" onSubmit={salvar} noValidate>
        <header className="hab-modal-topo">
          <h2 id="evoluir-titulo">{modo === 'subir' ? `${c.name}: do ${nivel - 1}º para o ${nivel}º nível` : `Escolhas de ${c.name}`}</h2>
          <button type="button" className="small" onClick={fechar} aria-label="Fechar">
            ✕
          </button>
        </header>

        {modo === 'subir' ? (
          <div className="hab-modal-corpo evoluir-corpo">
            <div className="criar-escolhas" role="group" aria-label="Classe do novo nível">
              <strong>O nível vai para</strong>
              <div>
                {classesDe(antes).map((c) => (
                  <Opcao key={c.id} on={c.id === sobe} onClick={() => c.id !== sobe && subirEm(c.id)}>
                    {classeDe(c.id)!.nome} {c.nivel + 1}
                  </Opcao>
                ))}
                <NovaClasse dados={antes} rotulo="Outra classe…" valor={novaClasse ? sobe : ''} onChange={subirEm} />
              </div>
            </div>
            {novaClasse && subida && (
              <>
                <p className="muted">
                  Classe nova: dá os PV de um nível seguinte e os PM, mas não perícias nem proficiências. <span className="fonte">Livro base, p. 35</span>
                </p>
                <OpcoesDaClasse escolha={subida} onChange={(c) => mudar({ multiclasse: dados.multiclasse.map((x) => (x.id === c.id ? c : x)) })} />
              </>
            )}
            <h3>O que muda</h3>
            {resumo}
            {(novidades.habilidades.length > 0 || novidades.titulos.length > 0 || novidades.circulo > 0) && (
              <>
                <h3>Habilidades do {subida!.nivel}º nível{classes.length > 1 && ` de ${classeDe(sobe)!.nome.toLowerCase()}`}</h3>
                <ul className="raca-beneficios">
                  {novidades.habilidades.map((h) => (
                    <li key={h.nome}>
                      <strong>{h.nome}.</strong> {h.texto} <Fonte de={h} />
                    </li>
                  ))}
                  {novidades.titulos.length > 0 && <li>Pelos títulos: {novidades.titulos.join(', ')}.</li>}
                  {novidades.circulo > 0 && <li>Passa a lançar magias de {novidades.circulo}º círculo. Adicione pela Biblioteca de magias.</li>}
                </ul>
              </>
            )}
            {mudaDevocao && (
              <>
                <h3>Divindade</h3>
                <EscolherDivindade dados={dados} onChange={mudar} />
              </>
            )}
            <h3>{quantos > 1 ? 'Poderes' : 'Poder'}</h3>
            {escolherPoderes}
            <details open={mais > 0 || undefined}>
              <summary>
                Nova perícia treinada{' '}
                <span className={mais > treinosNovos ? 'criar-falta' : 'muted'}>{mais > 0 ? `a Inteligência subiu: ${treinosNovos} de ${mais}` : 'só se um poder ou habilidade der'}</span>
              </summary>
              {treinos}
            </details>
          </div>
        ) : (
          <div className="criar-etapas so-texto">
            <nav aria-label="Partes da ficha">
              <ol>
                {PARTES.map((x) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      className={x.id === parte ? 'active' : ''}
                      aria-current={x.id === parte ? 'step' : undefined}
                      onClick={() => {
                        setParte(x.id)
                        corpoRef.current?.scrollTo(0, 0)
                      }}
                    >
                      {x.nome}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="hab-modal-corpo evoluir-corpo" ref={corpoRef}>
              {!registrado && (
                <p className="muted">
                  Esta ficha não foi criada pelo site. Marque a classe e o nível atuais e, se quiser, o resto: os números da ficha não mudam. Depois disso, dá para subir de nível.
                </p>
              )}
              {parte === 'classe' && (
                <EscolherClasse
                  escolha={dados.classe}
                  outrosNiveis={nivelDe({ multiclasse: dados.multiclasse })}
                  onChange={(classe) => {
                    const trocou = classeBasica(classe.id) !== classeBasica(dados.classe?.id)
                    // Os poderes da classe antiga saem; ficha sem classe ganha um palpite das treinadas.
                    const poderes = trocou && dados.classe ? dados.poderes.filter((p) => poderDe(p.id)?.classe !== classeBasica(dados.classe!.id)) : dados.poderes
                    const prontas = registrado || !c.sheet ? dados.prontas : treinadasPelosNumeros(c.sheet, { ...dados, classe })
                    mudar({ classe, poderes, prontas })
                  }}
                />
              )}
              {parte === 'classe' && (
                <Multiclasse
                  dados={dados}
                  onChange={(multiclasse) => {
                    const saiu = dados.multiclasse.filter((c) => !multiclasse.some((n) => n.id === c.id)).map((c) => classeBasica(c.id))
                    mudar({ multiclasse, poderes: dados.poderes.filter((p) => !saiu.includes(poderDe(p.id)?.classe) || !poderDe(p.id)?.classe) })
                  }}
                />
              )}
              {parte === 'raca' && <EscolherRaca escolha={dados.raca} onChange={(raca) => mudar({ raca })} />}
              {parte === 'origem' && <EscolherOrigem escolha={dados.origem} idade={dados.idade} jaTreinadas={[]} onChange={(origem) => mudar({ origem })} />}
              {parte === 'divindade' && <EscolherDivindade dados={dados} onChange={mudar} />}
              {parte === 'opcionais' && <EscolherOpcionais dados={dados} mestre={mestre} onChange={mudar} />}
              {parte === 'pericias' && treinos}
              {parte === 'distincoes' && <EscolherDistincoes marcadas={dados.distincoes} nivel={nivel} mestre={mestre} onChange={(distincoes) => mudar({ distincoes })} />}
              {parte === 'poderes' && escolherPoderes}
              {mexeu && (registrado || novosPm.length > 0) && (
                <>
                  <h3>{registrado ? 'O que muda na ficha' : 'Habilidades que gastam PM'}</h3>
                  {registrado && (
                    <label className="check">
                      <input type="checkbox" checked={ajustar} onChange={(e) => setAjustar(e.target.checked)} />
                      <span>Ajustar atributos, PV, PM e perícias pela diferença</span>
                    </label>
                  )}
                  {resumo}
                </>
              )}
            </div>
          </div>
        )}

        <footer className="hab-modal-pe">
          {erro && (
            <p className="error" role="alert">
              {erro}
            </p>
          )}
          <button type="button" disabled={busy} onClick={fechar}>
            Cancelar
          </button>
          <button className="primary" disabled={busy || (modo === 'editar' && !mexeu)}>
            {busy ? 'Salvando…' : modo === 'subir' ? `Subir para o ${nivel}º nível` : 'Salvar escolhas'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

const sinal = (n: number | null) => (n === null ? 'vazio' : n < 0 ? `−${-n}` : `${n}`)

function Mudancas({ lista }: { lista: Mudanca[] }) {
  return (
    <ul className="evoluir-mudancas">
      {lista.map((m) => (
        <li key={m.nome}>
          <span className="muted">{m.nome}</span> {sinal(m.antes)} → <strong>{sinal(m.depois)}</strong>
        </li>
      ))}
    </ul>
  )
}

/** Perícias treinadas de um personagem pronto, sem limite: quem confere é a mesa. */
function Treinadas({ lista, onChange }: { lista: string[]; onChange: (l: string[]) => void }) {
  const oficios = lista.filter((t) => t.startsWith('oficio:'))
  const [texto, setTexto] = useState(() => oficios.map((o) => o.slice(7)).join(', '))
  const pericias = lista.filter((t) => !t.startsWith('oficio:'))
  return (
    <div className="criar-pericias">
      <Escolhas titulo="Perícias treinadas">
        {PERICIAS.map((p) => {
          const on = pericias.includes(p.id)
          return (
            <Opcao key={p.id} on={on} onClick={() => onChange(on ? lista.filter((x) => x !== p.id) : [...lista, p.id])}>
              {p.nome}
            </Opcao>
          )
        })}
      </Escolhas>
      <label className="field">
        <span>Ofícios (separados por vírgula)</span>
        <input
          value={texto}
          maxLength={120}
          placeholder="alquimista, armeiro, cozinheiro…"
          onChange={(e) => {
            setTexto(e.target.value)
            onChange([...pericias, ...new Set(e.target.value.split(',').map((n) => n.trim()).filter(Boolean).map((n) => `oficio:${n}`))])
          }}
        />
      </label>
    </div>
  )
}

/** Botões da ficha, com a janela que cada um abre. */
export function BotoesDeEvolucao({ character: c, mestre, travado, onSave }: { character: Character; mestre: boolean; /** Há números digitados sem salvar. */ travado: boolean; onSave: Props['onSave'] }) {
  const [modo, setModo] = useState<Props['modo'] | null>(null)
  const classe = c.sheet?.classe
  const noMaximo = nivelDe(c.sheet ?? {}) >= NIVEL_MAX
  const aviso = travado ? 'Salve ou descarte antes os números que mudou na ficha' : undefined
  return (
    <>
      <div className="row">
        {/* Sem a classe na ficha, o primeiro passo é dizer qual é. */}
        <button type="button" className="primary small" disabled={travado || noMaximo} title={noMaximo ? 'Já está no 20º nível' : aviso} onClick={() => setModo(classe ? 'subir' : 'editar')}>
          Subir de nível
        </button>
        <button type="button" className="small" disabled={travado} title={aviso} onClick={() => setModo('editar')}>
          Editar escolhas
        </button>
      </div>
      {modo && <EvoluirPersonagem character={c} mestre={mestre} modo={modo} onSave={onSave} onClose={() => setModo(null)} />}
    </>
  )
}
