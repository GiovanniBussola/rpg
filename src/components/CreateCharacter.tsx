import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import { rollDie } from '../lib/dice'
import {
  CUSTO,
  PONTOS,
  RACAS,
  faltaNaRaca,
  livresDe,
  modificadores,
  racaDe,
  resumoMods,
  valorDaRolagem,
  type Grupo,
  type RacaEscolhida,
} from '../lib/racas'
import { classeDe, gruposDaClasse, type ClasseEscolhida } from '../lib/classes'
import { origemDe, treinosDaOrigem, type OrigemEscolhida } from '../lib/origens'
import { SEM_PERICIAS, atributosDosPoderes, calcular, classeBasica, nomeTreino, oficiosPedidos, temOrigem, treinamento, type EscolhaPericias, type Escolhas as Dados } from '../lib/personagem'
import { DEUSES, ehAumento, poderDe, quantasVezes, type PoderEscolhido } from '../lib/poderes'
import { ATRIBUTOS, type AtributoId, type Sheet } from '../lib/sheet'
import { parceirosEscolhidos, type EscolhaParceiros } from '../lib/parceiros'
import { useCatalogoParceiros } from '../hooks/useCatalogoParceiros'
import type { Character } from '../lib/types'
import { Avatar } from './Avatar'
import { Escolhas, Fonte, ListaDetalhe, Opcao } from './CriarPartes'
import { EscolherClasse } from './EscolherClasse'
import { EscolherOrigem } from './EscolherOrigem'
import { EscolherParceiros } from './EscolherParceiros'
import { EscolherPericias } from './EscolherPericias'
import { EscolherPoderes } from './EscolherPoderes'
import { Beneficios } from './RacaResumo'

const CORES = ['#e5484d', '#3e63dd', '#30a46c', '#f76b15', '#8e4ec6', '#12a594']

type Metodo = 'pontos' | 'rolagem' | 'digitar'
const METODOS: { id: Metodo; nome: string; ajuda: string }[] = [
  { id: 'pontos', nome: 'Pontos', ajuda: `${PONTOS} pontos para distribuir. Baixar um atributo para −1 devolve 1 ponto.` },
  { id: 'rolagem', nome: 'Rolagem', ajuda: 'Seis rolagens de 4d6 sem o menor dado. Se a soma dos atributos for menor que 6, o menor valor é rolado de novo.' },
  { id: 'digitar', nome: 'Digitar', ajuda: 'Valores já prontos, antes dos modificadores da raça.' },
]

type Rolagem = { dados: number[]; valor: number }

function rolar(): Rolagem {
  const dados = Array.from({ length: 4 }, () => rollDie(6)).sort((a, b) => b - a)
  return { dados, valor: valorDaRolagem(dados[0] + dados[1] + dados[2]) }
}

/** Livro base, p. 17: rola os seis e, enquanto somarem menos de 6, rola de novo o menor. */
function rolarSeis(): Rolagem[] {
  const r = Array.from({ length: 6 }, rolar)
  while (r.reduce((s, x) => s + x.valor, 0) < 6) {
    const menor = r.reduce((m, x, i) => (x.valor < r[m].valor ? i : m), 0)
    r[menor] = rolar()
  }
  return r
}

/** PV ou PM digitado: vazio = nulo (preenche depois); indefinido = inválido. */
function parseMax(text: string): number | null | undefined {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : undefined
}

const comSinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')
/** Texto livre: some da ficha se ficou vazio. */
function semNotaVazia<T extends { notas?: string }>({ notas, ...resto }: T) {
  return notas?.trim() ? { ...resto, notas: notas.trim() } : resto
}
const semZero = (n: number) => (n < 0 ? `−${-n}` : `${n}`)

type Props = {
  characters: Character[]
  onClose: () => void
  onCreated: (c: Character) => void
}

/** Janela de criar personagem (só o mestre): atributos, raça, classe, origem, perícias e poderes. Nada é gravado antes do botão Criar. */
export function CreateCharacter({ characters, onClose, onCreated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState(CORES[characters.length % CORES.length])
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  // Nulo = usa o valor calculado.
  const [pvDigitado, setPv] = useState<string | null>(null)
  const [pmDigitado, setPm] = useState<string | null>(null)
  const [metodo, setMetodo] = useState<Metodo>('pontos')
  const [pontos, setPontos] = useState<number[]>(() => ATRIBUTOS.map(() => 0))
  const [rolagens, setRolagens] = useState<Rolagem[] | null>(null)
  // Qual rolagem está em cada atributo (sempre uma troca de lugares, então nenhuma se repete).
  const [ordem, setOrdem] = useState<number[]>(() => ATRIBUTOS.map((_, i) => i))
  const [digitados, setDigitados] = useState<string[]>(() => ATRIBUTOS.map(() => '0'))
  const [escolha, setEscolha] = useState<RacaEscolhida | null>(null)
  const [classe, setClasse] = useState<ClasseEscolhida | null>(null)
  const [origem, setOrigem] = useState<OrigemEscolhida | null>(null)
  const [divindade, setDivindade] = useState('')
  const [pericias, setPericias] = useState<EscolhaPericias>(SEM_PERICIAS)
  const [poderes, setPoderes] = useState<PoderEscolhido[]>([])
  const [parceiros, setParceiros] = useState<EscolhaParceiros>({})
  const { catalogo, estado } = useCatalogoParceiros()
  const [busy, setBusy] = useState(false)
  // Depois da primeira tentativa, o que falta aparece no rodapé e some assim que é resolvido.
  const [tentou, setTentou] = useState(false)
  const [falha, setFalha] = useState('')

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  const raca = racaDe(escolha?.id)
  const mods = raca && escolha ? modificadores(raca, escolha) : {}
  const gasto = pontos.reduce((s, v) => s + CUSTO[v], 0)
  const sobra = PONTOS - gasto
  /** Valor antes da raça; nulo = ainda não definido ou inválido. */
  const base = ATRIBUTOS.map((_, i): number | null => {
    if (metodo === 'pontos') return pontos[i]
    if (metodo === 'rolagem') return rolagens ? rolagens[ordem[i]].valor : null
    const n = Number(digitados[i])
    return digitados[i].trim() !== '' && Number.isInteger(n) && Math.abs(n) <= 99 ? n : null
  })

  const semPoderes: Dados = {
    atributos: Object.fromEntries(ATRIBUTOS.map((a, i) => [a.id, (base[i] ?? 0) + (mods[a.id] ?? 0)])),
    raca: escolha,
    classe,
    origem,
    divindade,
    pericias,
    poderes,
  }
  const ganhos = atributosDosPoderes(semPoderes)
  const dados: Dados = { ...semPoderes, atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a.id, semPoderes.atributos[a.id]! + (ganhos[a.id] ?? 0)])) }
  const calculo = calcular(dados)
  const pv = pvDigitado ?? (calculo ? String(calculo.pv) : '')
  const pm = pmDigitado ?? (calculo ? String(calculo.pm) : '')
  const daClasseOuRaca = treinamento(dados)

  function marcarClasse(nova: ClasseEscolhida) {
    // Os poderes da classe antiga saem; uma variante usa os mesmos da básica.
    if (classe && classeBasica(classe.id) !== classeBasica(nova.id)) setPoderes((l) => l.filter((p) => poderDe(p.id)?.classe !== classeBasica(classe.id)))
    setClasse(nova)
  }

  function trocar(i: number, rolagem: number) {
    setOrdem((o) => o.map((r, j) => (j === i ? rolagem : r === rolagem ? o[i] : r)))
  }

  const mexeu =
    Boolean(name.trim() || file || pvDigitado || pmDigitado || escolha || classe || origem || divindade || poderes.length || rolagens) || pontos.some((v) => v !== 0) || digitados.some((v) => v !== '0')

  function fechar() {
    if (busy || (mexeu && !confirm('Fechar sem criar o personagem?'))) return
    onClose()
  }

  function problema(): string | null {
    if (!name.trim()) return 'Dê um nome ao personagem.'
    if (metodo === 'pontos' && sobra < 0) return `Os atributos passaram ${-sobra} ${sobra === -1 ? 'ponto' : 'pontos'} do limite.`
    if (metodo === 'rolagem' && !rolagens) return 'Role os atributos.'
    if (base.some((v) => v === null)) return 'Preencha os seis atributos com números inteiros.'
    if (!raca || !escolha) return 'Escolha uma raça.'
    if (parseMax(pv) === undefined || parseMax(pm) === undefined) return 'PV e PM precisam ser números inteiros de 0 a 9999.'
    return faltaNaRaca(raca, escolha) ?? faltaNoResto()
  }

  function faltaNoResto(): string | null {
    const c = classeDe(classe?.id)
    if (!c || !classe) return 'Escolha uma classe.'
    const grupo = gruposDaClasse(c, classe).find((g) => !g.opcoes.some((o) => o.id === classe.opcoes?.[g.id]))
    if (grupo) return `${c.nome}: escolha uma opção em ${grupo.nome}.`
    if (temOrigem(escolha)) {
      const o = origemDe(origem?.id)
      if (!o) return 'Escolha uma origem.'
      if ((origem?.beneficios?.length ?? 0) < o.quantos) return `${o.nome}: escolha ${o.quantos} benefícios.`
      const repetida = o.quantos > 0 && treinosDaOrigem(o, origem!).find((t) => t !== 'oficio' && !treinamento(dados).origem.includes(t))
      if (repetida) return `${o.nome}: você já é treinado em ${nomeTreino(repetida)}. Troque esse benefício.`
    }
    if (c.fixas.some((f, i) => Array.isArray(f) && !f.includes(pericias.alternativas[i]))) return 'Perícias: falta escolher uma das duas da classe.'
    const t = treinamento(dados)
    if (t.classe.length < t.quantasClasse) return `Perícias: escolha ${t.quantasClasse} da lista de ${c.nome.toLowerCase()} (${t.classe.length} até agora).`
    if (t.inteligencia.length < t.quantasInteligencia) return `Perícias: escolha ${t.quantasInteligencia} por Inteligência (${t.inteligencia.length} até agora).`
    if (oficiosPedidos(t).some((f) => !pericias.oficios[f]?.trim())) return 'Perícias: diga qual é o Ofício.'
    if (poderes.some((x) => ehAumento(x.id) && quantasVezes(x) === 0)) return 'Aumento de Atributo: escolha o atributo.'
    return null
  }

  async function criar(e: FormEvent) {
    e.preventDefault()
    const p = problema()
    setTentou(true)
    setFalha('')
    if (p || !escolha || !classe || !calculo) return
    setBusy(true)
    try {
      const c = classeDe(classe.id)!
      const validos = gruposDaClasse(c, classe).map((g) => [g.id, classe.opcoes![g.id]])
      const sheet: Sheet = {
        atributos: dados.atributos,
        pericias: calculo.pericias,
        oficios: calculo.oficios,
        raca: semNotaVazia(escolha),
        classe: semNotaVazia({ ...classe, opcoes: Object.fromEntries(validos) }),
        ...(origem && temOrigem(escolha) ? { origem: semNotaVazia(origem) } : {}),
        ...(divindade ? { divindade } : {}),
        poderes: poderes.map(({ id, nota, vezes, atributos }) => ({
          id,
          ...(nota?.trim() ? { nota: nota.trim() } : {}),
          ...(vezes && vezes > 1 ? { vezes } : {}),
          ...(atributos ? { atributos } : {}),
        })),
        treinadas: calculo.treinadas,
      }
      const hp_max = parseMax(pv) as number | null
      const mp_max = parseMax(pm) as number | null
      const { data, error } = await supabase
        .from('characters')
        .insert({
          name: name.trim(),
          color,
          image_url: file ? await uploadImage(file, 'tokens') : null,
          sort: Math.max(-1, ...characters.map((c) => c.sort)) + 1,
          sheet,
          hp_max,
          mp_max,
          // Começa cheio.
          hp: hp_max,
          mp: mp_max,
        })
        .select()
        .single()
      if (error) throw error
      const acoplar = parceirosEscolhidos(dados, parceiros, catalogo).map((p) => ({ ...p, character_id: data.id }))
      if (acoplar.length > 0) {
        const { error: erro } = await supabase.from('personagem_parceiros').insert(acoplar)
        // O personagem já existe: fechar a janela evita criá-lo de novo.
        if (erro) alert(`${name.trim()} foi criado, mas sem os parceiros e montarias: ${erro.message}. Acople pela ficha.`)
      }
      onCreated(data as Character)
    } catch (err) {
      setFalha(`Não foi possível criar: ${(err as Error).message}`)
      setBusy(false)
    }
  }

  const error = (tentou && problema()) || falha
  const ajuda = METODOS.find((m) => m.id === metodo)!.ajuda

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal criar-personagem"
      aria-labelledby="criar-personagem-titulo"
      onCancel={(e) => {
        // Esc. Fechar a janela de escolher arquivo dispara o mesmo evento, vindo do campo: esse não conta.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        fechar()
      }}
    >
      <form className="hab-form" onSubmit={criar} noValidate>
        <header className="hab-modal-topo">
          <h2 id="criar-personagem-titulo">Criar personagem</h2>
          <button type="button" className="small" onClick={fechar} aria-label="Fechar">
            ✕
          </button>
        </header>

        <div className="hab-modal-corpo">
          <div className="criar-identidade">
            <Avatar character={{ name: name || '?', color, image_url: preview }} size={56} />
            <label className="field grow">
              <span>Nome</span>
              <input value={name} maxLength={60} autoFocus onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="small file-btn">
              {file ? 'Trocar imagem' : 'Escolher imagem'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  setFile(f)
                  setPreview(URL.createObjectURL(f))
                }}
              />
            </label>
            <label className="check">
              Cor
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
          </div>

          <h3>Atributos</h3>
          <div className="criar-metodos" role="group" aria-label="Como definir os atributos">
            {METODOS.map((m) => (
              <button key={m.id} type="button" className={`small ${metodo === m.id ? 'active' : ''}`} aria-pressed={metodo === m.id} onClick={() => setMetodo(m.id)}>
                {m.nome}
              </button>
            ))}
            {metodo === 'pontos' && (
              <strong className={sobra < 0 ? 'error' : ''} role="status">
                {sobra < 0 ? `${-sobra} acima do limite` : `${sobra} de ${PONTOS} pontos livres`}
              </strong>
            )}
            {metodo === 'rolagem' && (
              <button type="button" className="rolar" onClick={() => setRolagens(rolarSeis())}>
                {rolagens ? 'Rolar de novo' : 'Rolar 4d6 seis vezes'}
              </button>
            )}
          </div>
          <p className="muted small-text">{ajuda}</p>
          <div className="criar-atributos">
            {ATRIBUTOS.map((a, i) => {
              const mod = mods[a.id] ?? 0
              const ganho = ganhos[a.id] ?? 0
              return (
                <div key={a.id} className="criar-atributo">
                  <span className="criar-atributo-nome">{a.nome}</span>
                  {metodo === 'pontos' && (
                    <span className="criar-passo">
                      <button type="button" className="small" aria-label={`Diminuir ${a.nome}`} disabled={pontos[i] <= -1} onClick={() => setPontos((p) => p.map((v, j) => (j === i ? v - 1 : v)))}>
                        −
                      </button>
                      <span>{semZero(pontos[i])}</span>
                      <button
                        type="button"
                        className="small"
                        aria-label={`Aumentar ${a.nome}`}
                        disabled={pontos[i] >= 4 || CUSTO[pontos[i] + 1] - CUSTO[pontos[i]] > sobra}
                        onClick={() => setPontos((p) => p.map((v, j) => (j === i ? v + 1 : v)))}
                      >
                        +
                      </button>
                    </span>
                  )}
                  {metodo === 'rolagem' &&
                    (rolagens ? (
                      <select value={ordem[i]} aria-label={`Rolagem de ${a.nome}`} onChange={(e) => trocar(i, Number(e.target.value))}>
                        {rolagens.map((r, j) => (
                          <option key={j} value={j}>
                            {semZero(r.valor)} (soma {r.dados[0] + r.dados[1] + r.dados[2]})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="muted">a rolar</span>
                    ))}
                  {metodo === 'digitar' && (
                    <input type="number" step={1} value={digitados[i]} aria-label={a.nome} onChange={(e) => setDigitados((d) => d.map((v, j) => (j === i ? e.target.value : v)))} />
                  )}
                  <span className="muted">
                    raça {comSinal(mod)}
                    {ganho !== 0 && `, poderes ${comSinal(ganho)}`}
                  </span>
                  <strong title={`${a.nome} final`}>{base[i] === null ? '?' : semZero(base[i]! + mod + ganho)}</strong>
                </div>
              )
            })}
          </div>

          <h3>Raça</h3>
          <EscolherRaca escolha={escolha} onChange={setEscolha} />

          <h3>Classe</h3>
          <EscolherClasse escolha={classe} onChange={marcarClasse} />

          <h3>Origem</h3>
          {temOrigem(escolha) ? (
            <EscolherOrigem escolha={origem} jaTreinadas={[...daClasseOuRaca.fixas, ...daClasseOuRaca.raca]} onChange={setOrigem} />
          ) : (
            <p className="muted">{raca?.nome} não tem origem: recebe um poder geral, que você marca em Poderes.</p>
          )}

          <h3>Perícias</h3>
          <EscolherPericias dados={dados} onChange={setPericias} />

          <h3>Poderes</h3>
          <label className="field criar-divindade">
            <span>Divindade (opcional)</span>
            <select value={divindade} onChange={(e) => setDivindade(e.target.value)}>
              <option value="">Não é devoto</option>
              {DEUSES.map((d) => (
                <option key={d}>{d}</option>
              ))}
              <option>Panteão</option>
            </select>
          </label>
          <EscolherPoderes dados={dados} onChange={setPoderes} />

          <EscolherParceiros dados={dados} escolha={parceiros} onChange={setParceiros} catalogo={catalogo} estado={estado} />

          <h3>PV e PM</h3>
          <div className="row">
            <label className="field">
              <span>PV máximo</span>
              <input type="number" min={0} max={9999} step={1} value={pv} onChange={(e) => setPv(e.target.value)} />
            </label>
            <label className="field">
              <span>PM máximo</span>
              <input type="number" min={0} max={9999} step={1} value={pm} onChange={(e) => setPm(e.target.value)} />
            </label>
            {pvDigitado !== null || pmDigitado !== null ? (
              <button type="button" className="small" onClick={() => (setPv(null), setPm(null))}>
                Voltar ao calculado
              </button>
            ) : (
              <p className="muted small-text grow">Calculados pela classe, nível, atributos e bônus fixos. Dá para trocar aqui ou depois, na ficha.</p>
            )}
          </div>
        </div>

        <footer className="hab-modal-pe">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" disabled={busy} onClick={fechar}>
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            {busy ? 'Criando…' : 'Criar personagem'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

/** Lista de raças à esquerda; à direita, os benefícios e as escolhas da raça marcada. */
function EscolherRaca({ escolha, onChange }: { escolha: RacaEscolhida | null; onChange: (e: RacaEscolhida) => void }) {
  const raca = racaDe(escolha?.id)
  const livres = raca && escolha ? livresDe(raca, escolha) : undefined

  function marcarOpcao(g: Grupo, id: string) {
    if (!raca || !escolha) return
    const atuais = escolha.opcoes?.[g.id] ?? []
    // Grupo de uma opção só troca; nos outros, marca e desmarca até o limite.
    const novas = g.quantos === 1 ? [id] : atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id].slice(0, g.quantos)
    const opcoes = { ...escolha.opcoes, [g.id]: novas }
    // Uma opção pode impedir outras (ex.: golem de gelo não usa fogo): as impedidas saem.
    const impedidas = (raca.grupos ?? []).flatMap((x) => x.opcoes.filter((o) => opcoes[x.id]?.includes(o.id)).flatMap((o) => o.exclui ?? []))
    for (const x of raca.grupos ?? []) if (x.id !== g.id) opcoes[x.id] = (opcoes[x.id] ?? []).filter((o) => !impedidas.includes(o))
    const seguinte: RacaEscolhida = { ...escolha, opcoes }
    const antes = livresDe(raca, escolha)
    const depois = livresDe(raca, seguinte)
    // Mudou a regra dos bônus à escolha (ex.: +2 em um ou +1 em dois): começa de novo.
    if (antes?.quantos !== depois?.quantos || antes?.valor !== depois?.valor) seguinte.livres = []
    onChange(seguinte)
  }

  function marcarLivre(id: AtributoId) {
    if (!escolha || !livres) return
    const atuais = escolha.livres ?? []
    onChange({ ...escolha, livres: atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id].slice(0, livres.quantos) })
  }

  const impedidas = raca && escolha ? (raca.grupos ?? []).flatMap((g) => g.opcoes.filter((o) => escolha.opcoes?.[g.id]?.includes(o.id)).flatMap((o) => o.exclui ?? [])) : []

  return (
    <ListaDetalhe itens={RACAS} marcado={escolha?.id} tipo="raça" resumo={resumoMods} onMarcar={(r) => onChange({ id: r.id, ...(escolha?.notas ? { notas: escolha.notas } : {}) })}>
      {!raca || !escolha ? (
        <p className="muted">Clique numa raça para ver os modificadores e os benefícios.</p>
      ) : (
        <>
          <div>
            <h4 className="criar-raca-nome">{raca.nome}</h4>
            <span className="muted small-text">
              {resumoMods(raca)} · <Fonte de={raca} />
            </span>
          </div>
          {(raca.grupos ?? []).map((g) => {
            const marcadas = escolha.opcoes?.[g.id] ?? []
            return (
              <Escolhas key={g.id} titulo={g.nome} marcadas={marcadas.length} quantos={g.quantos}>
                {g.opcoes.map((o) => {
                  const on = marcadas.includes(o.id)
                  return (
                    <Opcao
                      key={o.id}
                      on={on}
                      disabled={impedidas.includes(o.id) || (!on && g.quantos > 1 && marcadas.length >= g.quantos)}
                      onClick={() => marcarOpcao(g, o.id)}
                    >
                      {o.nome}
                    </Opcao>
                  )
                })}
              </Escolhas>
            )
          })}
          {livres && (
            <Escolhas titulo={`+${livres.valor} em`} marcadas={escolha.livres?.length ?? 0} quantos={livres.quantos}>
              {ATRIBUTOS.filter((a) => !livres.exceto?.includes(a.id)).map((a) => {
                const on = escolha.livres?.includes(a.id) ?? false
                return (
                  <Opcao key={a.id} on={on} disabled={!on && (escolha.livres?.length ?? 0) >= livres.quantos} onClick={() => marcarLivre(a.id)}>
                    {a.nome}
                  </Opcao>
                )
              })}
            </Escolhas>
          )}
          <Beneficios raca={raca} escolha={escolha} />
          <label className="field">
            <span>Outras escolhas da raça (perícias, poder, magia…)</span>
            <textarea rows={2} maxLength={500} value={escolha.notas ?? ''} onChange={(e) => onChange({ ...escolha, notas: e.target.value })} />
          </label>
        </>
      )}
    </ListaDetalhe>
  )
}
