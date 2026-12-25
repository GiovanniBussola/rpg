import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase, uploadImage } from '../lib/supabase'
import { NOVA_GERACAO, faltaNosAtributos, valoresDe } from '../lib/atributos'
import { faltaNaRaca, modificadores, racaDe, type RacaEscolhida } from '../lib/racas'
import { classeDe, classesDe, classesTexto, gruposDaClasse, nivelDe, type ClasseEscolhida } from '../lib/classes'
import { concedidosDe, devocaoDe, quantosConcedidos, sempreDevota } from '../lib/deuses'
import { distincaoDe } from '../lib/distincoes'
import { paraFicha } from '../lib/evolucao'
import { gastosDaFicha, paraHabilidade } from '../lib/gastos'
import { origemDe, treinosDaOrigem, type OrigemEscolhida } from '../lib/origens'
import { SEM_PERICIAS, beneficiosPorEscolher, calcular, classeBasica, faltaNosOpcionais, nomeTreino, oficiosPedidos, outrosAtributos, temOrigem, treinamento, type EscolhaPericias, type Escolhas as Dados } from '../lib/personagem'
import { idadeDe, type Marcada } from '../lib/opcionais'
import { ehAumento, poderDe, quantasVezes, type PoderEscolhido } from '../lib/poderes'
import { ATRIBUTOS, type Sheet } from '../lib/sheet'
import { parceirosEscolhidos, type EscolhaParceiros } from '../lib/parceiros'
import { useCatalogoParceiros } from '../hooks/useCatalogoParceiros'
import type { Character } from '../lib/types'
import { Avatar } from './Avatar'
import { EscolherAtributos, semZero } from './EscolherAtributos'
import { EscolherClasse } from './EscolherClasse'
import { EscolherDistincoes } from './EscolherDistincoes'
import { EscolherDivindade } from './EscolherDivindade'
import { EscolherOpcionais } from './EscolherOpcionais'
import { EscolherOrigem } from './EscolherOrigem'
import { EscolherParceiros } from './EscolherParceiros'
import { EscolherPericias } from './EscolherPericias'
import { EscolherPoderes } from './EscolherPoderes'
import { EscolherRaca } from './EscolherRaca'
import { Multiclasse } from './Multiclasse'

const CORES = ['#e5484d', '#3e63dd', '#30a46c', '#f76b15', '#8e4ec6', '#12a594']

/** PV ou PM digitado: vazio = nulo (preenche depois); indefinido = inválido. */
function parseMax(text: string): number | null | undefined {
  if (text.trim() === '') return null
  const n = Number(text)
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : undefined
}

/** Texto livre: some da ficha se ficou vazio. */
function semNotaVazia<T extends { notas?: string }>({ notas, ...resto }: T) {
  return notas?.trim() ? { ...resto, notas: notas.trim() } : resto
}

/** Na ordem do livro base (p. 16), com as regras opcionais e as distinções antes do que depende delas. Equipamento fica na ficha física e as magias entram pela biblioteca. */
const ETAPAS = [
  { id: 'atributos', nome: 'Atributos' },
  { id: 'raca', nome: 'Raça' },
  { id: 'classe', nome: 'Classe' },
  { id: 'origem', nome: 'Origem' },
  { id: 'divindade', nome: 'Divindade' },
  { id: 'opcionais', nome: 'Idade e complicações' },
  { id: 'pericias', nome: 'Perícias' },
  { id: 'distincoes', nome: 'Distinções' },
  { id: 'poderes', nome: 'Poderes' },
  { id: 'final', nome: 'Toques finais' },
] as const
type Etapa = (typeof ETAPAS)[number]['id']

type Props = {
  characters: Character[]
  onClose: () => void
  onCreated: (c: Character) => void
}

/** Janela de criar personagem (só o mestre), uma etapa por vez, em qualquer ordem. Nada é gravado antes do botão Criar. */
export function CreateCharacter({ characters, onClose, onCreated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const corpoRef = useRef<HTMLDivElement>(null)
  const [etapa, setEtapa] = useState<Etapa>('atributos')
  // Etapa opcional só conta como pronta depois de aberta.
  const [vistas, setVistas] = useState<Etapa[]>(['atributos'])
  const [name, setName] = useState('')
  const [color, setColor] = useState(CORES[characters.length % CORES.length])
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  // Nulo = usa o valor calculado.
  const [pvDigitado, setPv] = useState<string | null>(null)
  const [pmDigitado, setPm] = useState<string | null>(null)
  const [geracao, setGeracao] = useState(NOVA_GERACAO)
  const [escolha, setEscolha] = useState<RacaEscolhida | null>(null)
  const [classe, setClasse] = useState<ClasseEscolhida | null>(null)
  const [multiclasse, setMulticlasse] = useState<ClasseEscolhida[]>([])
  const [origem, setOrigem] = useState<OrigemEscolhida | null>(null)
  const [divindade, setDivindade] = useState('')
  const [fundamentalista, setFundamentalista] = useState(false)
  const [pericias, setPericias] = useState<EscolhaPericias>(SEM_PERICIAS)
  const [poderes, setPoderes] = useState<PoderEscolhido[]>([])
  const [distincoes, setDistincoes] = useState<Marcada[]>([])
  const [idade, setIdade] = useState('')
  const [complicacoes, setComplicacoes] = useState<Marcada[]>([])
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
  const base = valoresDe(geracao)

  const semOutros: Dados = {
    atributos: Object.fromEntries(ATRIBUTOS.map((a, i) => [a.id, (base[i] ?? 0) + (mods[a.id] ?? 0)])),
    raca: escolha,
    classe,
    origem,
    divindade,
    fundamentalista,
    pericias,
    poderes,
    multiclasse,
    distincoes,
    idade,
    complicacoes,
  }
  const ganhos = outrosAtributos(semOutros)
  const dados: Dados = { ...semOutros, atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a.id, semOutros.atributos[a.id]! + (ganhos[a.id] ?? 0)])) }
  const calculo = calcular(dados)
  const pv = pvDigitado ?? (calculo ? String(calculo.pv) : '')
  const pm = pmDigitado ?? (calculo ? String(calculo.pm) : '')
  const daClasseOuRaca = treinamento(dados)

  function marcarClasse(nova: ClasseEscolhida) {
    // Os poderes da classe antiga saem; uma variante usa os mesmos da básica.
    if (classe && classeBasica(classe.id) !== classeBasica(nova.id)) setPoderes((l) => l.filter((p) => poderDe(p.id)?.classe !== classeBasica(classe.id)))
    setClasse(nova)
  }

  /** Classe a mais: ao sair, leva junto os poderes dela. */
  function marcarOutras(novas: ClasseEscolhida[]) {
    const saiu = multiclasse.filter((c) => !novas.some((n) => n.id === c.id)).map((c) => classeBasica(c.id))
    if (saiu.length > 0) setPoderes((l) => l.filter((p) => !poderDe(p.id)?.classe || !saiu.includes(poderDe(p.id)?.classe)))
    setMulticlasse(novas)
  }

  const mexeu =
    Boolean(name.trim() || file || pvDigitado || pmDigitado || escolha || classe || origem || divindade || poderes.length || idade || complicacoes.length || distincoes.length) || geracao !== NOVA_GERACAO

  function fechar() {
    if (busy || (mexeu && !confirm('Fechar sem criar o personagem?'))) return
    onClose()
  }

  function ir(para: Etapa) {
    setEtapa(para)
    setVistas((v) => (v.includes(para) ? v : [...v, para]))
    corpoRef.current?.scrollTo(0, 0)
  }

  /** O que falta em cada etapa. */
  const faltas: Record<Etapa, string | null> = {
    atributos: faltaNosAtributos(geracao),
    raca: raca && escolha ? faltaNaRaca(raca, escolha) : 'Escolha uma raça.',
    classe: faltaNaClasse(),
    origem: faltaNaOrigem(),
    divindade: faltaNaDivindade(),
    opcionais: faltaNosOpcionais(dados),
    pericias: faltaNasPericias(),
    distincoes: null,
    poderes: poderes.some((x) => ehAumento(x.id) && quantasVezes(x) === 0) ? 'Aumento de Atributo: escolha o atributo.' : null,
    final: !name.trim() ? 'Dê um nome ao personagem.' : parseMax(pv) === undefined || parseMax(pm) === undefined ? 'PV e PM precisam ser números inteiros de 0 a 9999.' : null,
  }
  const pendente = ETAPAS.find((x) => faltas[x.id])

  function faltaNaClasse(): string | null {
    if (!classe) return 'Escolha uma classe.'
    if (nivelDe(dados) > 20) return 'Os níveis das classes passam de 20 no total.'
    for (const x of classesDe(dados)) {
      const c = classeDe(x.id)!
      const grupo = gruposDaClasse(c, x).find((g) => !g.opcoes.some((o) => o.id === x.opcoes?.[g.id]))
      if (grupo) return `${c.nome}: escolha uma opção em ${grupo.nome}.`
    }
    return null
  }

  function faltaNaOrigem(): string | null {
    if (temOrigem(dados)) {
      const o = origemDe(origem?.id)
      if (!o) return 'Escolha uma origem.'
      const quantos = beneficiosPorEscolher(o, idade)
      if ((origem?.beneficios?.length ?? 0) !== quantos) return `${o.nome}: escolha ${quantos === 1 ? 'um benefício' : `${quantos} benefícios`}.`
      if (o.atributoLivre && !origem?.atributo) return `${o.nome}: escolha o atributo.`
      const repetida = o.quantos > 0 && treinosDaOrigem(o, origem!).find((t) => t !== 'oficio' && !treinamento(dados).origem.includes(t))
      if (repetida) return `${o.nome}: você já é treinado em ${nomeTreino(repetida)}. Troque esse benefício.`
    }
    return null
  }

  function faltaNaDivindade(): string | null {
    const d = devocaoDe(divindade)
    const devota = sempreDevota(classesDe(dados))
    if (!d) return devota ? `${devota.nome} é sempre devoto: escolha a divindade.` : null
    const quantos = quantosConcedidos(d, classesDe(dados), fundamentalista)
    const marcados = concedidosDe(d).filter((p) => poderes.some((x) => x.id === p.id)).length
    return marcados < quantos ? `Divindade: escolha ${quantos} ${quantos === 1 ? 'poder concedido' : 'poderes concedidos'} (${marcados} até agora).` : null
  }

  function faltaNasPericias(): string | null {
    const c = classeDe(classe?.id)
    // A falta da classe já aparece na etapa dela.
    if (!c) return null
    if (c.fixas.some((f, i) => Array.isArray(f) && !f.includes(pericias.alternativas[i]))) return 'Perícias: falta escolher uma das duas da classe.'
    const t = treinamento(dados)
    if (t.classe.length < t.quantasClasse) return `Perícias: escolha ${t.quantasClasse} da lista de ${c.nome.toLowerCase()} (${t.classe.length} até agora).`
    if (t.inteligencia.length < t.quantasInteligencia) return `Perícias: escolha ${t.quantasInteligencia} por Inteligência (${t.inteligencia.length} até agora).`
    if (oficiosPedidos(t).some((f) => !pericias.oficios[f]?.trim())) return 'Perícias: diga qual é o Ofício.'
    return null
  }

  /** A ficha que será gravada. Incompleta, serve para mostrar o que vai para a aba Habilidades. */
  function montarFicha(): Sheet {
    /** Só as opções dos grupos que valem: trocar de caminho deixa para trás a linhagem. */
    const limpa = (x: ClasseEscolhida) => semNotaVazia({ ...x, opcoes: Object.fromEntries(gruposDaClasse(classeDe(x.id)!, x).flatMap((g) => (x.opcoes?.[g.id] ? [[g.id, x.opcoes[g.id]]] : []))) })
    const semVazia = ({ id, nota }: Marcada): Marcada => ({ id, ...(nota?.trim() ? { nota: nota.trim() } : {}) })
    return {
      atributos: dados.atributos,
      pericias: calculo?.pericias,
      oficios: calculo?.oficios,
      ...paraFicha({
        ...dados,
        raca: escolha && semNotaVazia(escolha),
        classe: classe && limpa(classe),
        multiclasse: multiclasse.map(limpa),
        origem: origem && temOrigem(dados) ? semNotaVazia(origem) : null,
        distincoes: distincoes.map(semVazia),
        complicacoes: complicacoes.map(semVazia),
        poderes: poderes.map(({ id, nota, vezes, atributos }) => ({
          id,
          ...(nota?.trim() ? { nota: nota.trim() } : {}),
          ...(vezes && vezes > 1 ? { vezes } : {}),
          ...(atributos ? { atributos } : {}),
        })),
      }),
      treinadas: calculo?.treinadas,
    }
  }

  async function criar(e: FormEvent) {
    e.preventDefault()
    // Enter num campo avança; só a última etapa cria.
    if (etapa !== 'final') return ir(ETAPAS[posicao + 1].id)
    setTentou(true)
    setFalha('')
    if (pendente) return ir(pendente.id)
    if (!calculo) return
    setBusy(true)
    try {
      const sheet = montarFicha()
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
      const gastam = gastosDaFicha(sheet)
      if (gastam.length > 0) {
        const { error: erro } = await supabase.from('habilidades').insert(gastam.map((g, sort) => ({ ...paraHabilidade(g), character_id: data.id, sort })))
        if (erro) alert(`${name.trim()} foi criado, mas sem as habilidades que gastam PM: ${erro.message}. Adicione pela aba Habilidades.`)
      }
      onCreated(data as Character)
    } catch (err) {
      setFalha(`Não foi possível criar: ${(err as Error).message}`)
      setBusy(false)
    }
  }

  const posicao = ETAPAS.findIndex((x) => x.id === etapa)
  const error = (tentou && (faltas[etapa] ?? (pendente ? faltas[pendente.id] : null))) || falha
  const devocao = devocaoDe(divindade)
  const resumos: Record<Etapa, string> = {
    atributos: base.some((v) => v === null) ? '' : ATRIBUTOS.filter((a) => dados.atributos[a.id]).map((a) => `${a.sigla} ${semZero(dados.atributos[a.id]!)}`).join(', '),
    raca: raca?.nome ?? '',
    classe: classesTexto(dados),
    origem: temOrigem(dados) ? (origemDe(origem?.id)?.nome ?? '') : 'Não tem',
    divindade: devocao?.nome ?? (sempreDevota(classesDe(dados)) ? '' : vistas.includes('divindade') ? 'Sem devoção' : 'Opcional'),
    opcionais: idade || complicacoes.length > 0 ? [idadeDe(idade).nome, complicacoes.length > 0 && `${complicacoes.length} ${complicacoes.length === 1 ? 'complicação' : 'complicações'}`].filter(Boolean).join(', ') : 'Opcional',
    distincoes: distincoes.map((d) => distincaoDe(d.id)!.nome).join(', ') || 'Opcional',
    pericias: calculo ? `${calculo.treinadas.length} treinadas` : '',
    poderes: poderes.length > 0 ? `${poderes.length} ${poderes.length === 1 ? 'escolhido' : 'escolhidos'}` : '',
    final: calculo ? `PV ${pv || '?'} · PM ${pm || '?'}` : '',
  }
  const gastam = etapa === 'final' ? gastosDaFicha(montarFicha()) : []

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

        <div className="criar-etapas">
          <nav aria-label="Etapas da criação">
            <ol>
              {ETAPAS.map((x, i) => (
                <li key={x.id}>
                  <button type="button" className={x.id === etapa ? 'active' : ''} aria-current={x.id === etapa ? 'step' : undefined} onClick={() => ir(x.id)}>
                    <span className={faltas[x.id] || !vistas.includes(x.id) ? 'criar-numero' : 'criar-numero pronta'}>{i + 1}</span>
                    <span className="criar-etapa-nome">
                      {x.nome}
                      <span className="muted">{(tentou && faltas[x.id] && 'Falta escolher') || resumos[x.id] || 'A escolher'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="hab-modal-corpo" ref={corpoRef}>
            <h3>
              {ETAPAS[posicao].nome} <span className="muted small-text">etapa {posicao + 1} de {ETAPAS.length}</span>
            </h3>
            {etapa === 'atributos' && <EscolherAtributos geracao={geracao} raca={mods} outros={ganhos} onChange={setGeracao} />}
            {etapa === 'raca' && <EscolherRaca escolha={escolha} onChange={setEscolha} />}
            {etapa === 'classe' && (
              <>
                <EscolherClasse escolha={classe} outrosNiveis={nivelDe({ multiclasse })} onChange={marcarClasse} />
                <Multiclasse dados={dados} onChange={marcarOutras} />
              </>
            )}
            {etapa === 'origem' &&
              (temOrigem(dados) ? (
                <EscolherOrigem escolha={origem} idade={idade} jaTreinadas={[...daClasseOuRaca.fixas, ...daClasseOuRaca.raca]} onChange={setOrigem} />
              ) : (
                <p className="muted">{idade === 'crianca' ? 'Criança ainda não tem origem.' : `${raca?.nome} não tem origem: recebe um poder geral, que você marca em Poderes.`}</p>
              ))}
            {etapa === 'divindade' && (
              <EscolherDivindade
                dados={dados}
                onChange={(e) => {
                  setDivindade(e.divindade)
                  setFundamentalista(e.fundamentalista)
                  setPoderes(e.poderes)
                }}
              />
            )}
            {etapa === 'opcionais' && (
              <EscolherOpcionais
                dados={dados}
                mestre
                onChange={(e) => {
                  setIdade(e.idade)
                  setComplicacoes(e.complicacoes)
                }}
              />
            )}
            {etapa === 'distincoes' && <EscolherDistincoes marcadas={distincoes} nivel={nivelDe(dados)} mestre onChange={setDistincoes} />}
            {etapa === 'pericias' && <EscolherPericias dados={dados} onChange={setPericias} />}
            {etapa === 'poderes' && (
              <>
                <EscolherPoderes dados={dados} mestre onChange={setPoderes} />
                <EscolherParceiros dados={dados} escolha={parceiros} onChange={setParceiros} catalogo={catalogo} estado={estado} />
              </>
            )}
            {etapa === 'final' && (
              <>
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
                <h4 className="criar-gastam-titulo">Vão para a aba Habilidades</h4>
                {gastam.length > 0 ? (
                  <ul className="criar-gastam">
                    {gastam.map((g) => (
                      <li key={g.id}>
                        <strong>{g.nome}</strong> <span className="muted">{g.custo} PM · {g.de}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Nada do que foi escolhido gasta PM.</p>
                )}
                <p className="muted small-text">As magias você adiciona pela Biblioteca de magias, no Grimório. O equipamento fica na ficha física.</p>
              </>
            )}
          </div>
        </div>

        <footer className="hab-modal-pe">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" disabled={busy || posicao === 0} onClick={() => ir(ETAPAS[posicao - 1].id)}>
            Voltar
          </button>
          <button className="primary" disabled={busy}>
            {etapa !== 'final' ? 'Próximo' : busy ? 'Criando…' : 'Criar personagem'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
