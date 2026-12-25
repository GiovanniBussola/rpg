import { CLASSES, classeDe, classesDe, opcoesDaClasse, type ClasseEscolhida } from './classes'
import { DISTINCOES, distincaoDe, type Distincao } from './distincoes'
import { EMPTY_HABILIDADE, type HabilidadeDraft, type Melhoria } from './habilidades'
import { fonteTexto, idDe, type Fonte } from './livros'
import { ORIGENS, poderesDaOrigem, temUnico, type Origem } from './origens'
import { classeBasica, origemEmVigor } from './personagem'
import { PODERES, poderDe, type Poder, type TipoPoder } from './poderes'
import { RACAS, beneficiosDe, racaDe, type Raca } from './racas'
import type { Sheet } from './sheet'
import { chave } from './texto'

/**
 * Habilidades e poderes que gastam PM, prontos para a aba Habilidades. O custo é lido do próprio resumo
 * ("2 PM: …", "+1 PM por …"), para não haver dois lugares dizendo a mesma coisa. Magias ficam de fora: vão no grimório.
 */

export type ComPM = Fonte & {
  id: string
  nome: string
  texto: string
  /** De onde vem: nome da classe, da raça, da origem, da distinção ou tipo do poder geral. */
  de: string
  /** Classe básica, para filtrar. */
  classe?: string
  /** O que não é de classe, para o filtro da janela. */
  grupo?: 'raca' | 'origem' | 'distincao' | 'geral'
  custo: number
  melhorias: Melhoria[]
}

type Custo = Pick<ComPM, 'custo' | 'melhorias'>

/** Falam de PM, mas não gastam, ou só mudam o gasto de outra habilidade. */
const NAO_GASTAM = new Set([
  'codigo-de-honra', 'codigo-do-heroi', 'poder-monetario', 'arcanista/escriba-arcano', 'arcanista/transliteracao-impossivel', 'cacador/espreitar',
  'cacador/tocaia-habilidosa', 'druida/oraculo-da-natureza', 'celebrar-ritual', 'arma-natural-habil', 'familiar-de-elemento', 'familiar-de-luz',
  'familiar-de-trevas', 'sangue-magico', 'suserano', 'provocacao-ousada', 'expurgar-a-derrota',
  'bruxo-da-tormenta', 'cavaleiro-feerico', 'magia-instintiva', 'colecionador-monstruoso/vigor-monstruoso', 'pregador/vender-indulgencias',
])

const NOME_MAX = 60
const extra = (nome: string, custo: number, repetivel: boolean): Melhoria => ({
  nome: nome.length > NOME_MAX ? `${nome.slice(0, NOME_MAX - 1).replace(/[\s,;:(]+\S*$/, '')}…` : nome,
  custo,
  dados: '',
  repetivel,
})
const MAIS_UM = extra('Mais 1 PM', 1, true)

/** Custos que o resumo não deixa claros. */
const CERTOS: Record<string, Custo> = {
  baluarte: { custo: 1, melhorias: [extra('Mais +2', 1, true), extra('Aliados adjacentes (7º nível)', 2, false), extra('Aliados em alcance curto (15º nível)', 5, false)] },
  'animar-cadaver': { custo: 3, melhorias: [extra('Veterano (7º nível)', 3, false), extra('Mestre (11º nível)', 6, false)] },
  'dadiva-da-fe': { custo: 1, melhorias: [MAIS_UM] },
  'guerreiro/golpe-pessoal': { custo: 1, melhorias: [MAIS_UM] },
  'inventor/explicacao-cientifica': { custo: 1, melhorias: [MAIS_UM] },
  'lutador/trocacao': { custo: 1, melhorias: [MAIS_UM] },
  'inventor/automato-engenhocado': { custo: 2, melhorias: [] },
  'ladino/mestre-assassino': { custo: 2, melhorias: [extra('Outra melhoria', 2, true)] },
  'ladino/mestre-envenenador': { custo: 2, melhorias: [extra('Outra melhoria', 2, true)] },
  'treinador/lider-da-matilha': { custo: 1, melhorias: [extra('Mais um amigo', 1, true)] },
  'nobre/linhagem-distinta': { custo: 5, melhorias: [] },
  'gigante-furioso/furia-dos-gigantes': { custo: 2, melhorias: [extra('Mais uma categoria', 2, true)] },
  'sombra-de-tenebra/clone-sombrio': { custo: 3, melhorias: [extra('Mais um clone', 3, true)] },
  'forjador-liturgico/armamento-trabalhado': { custo: 2, melhorias: [extra('Mais uma melhoria', 2, true)] },
  'crescimento-feerico': { custo: 1, melhorias: [extra('Duas categorias e +2 (5º nível)', 2, false)] },
}

/**
 * Poderes com custo comum ao grupo: brados (Heróis de Arton, p. 57), músicas, armadilhas e posturas (livro base, p. 45, 51 e 54)
 * e sacrários (Deuses de Arton, p. 39).
 */
const GRUPOS: [comeco: RegExp, custo: number, regra: string][] = [
  [/^Brado (?!Vitorioso)/, 1, 'Soltar um brado gasta uma ação de movimento e 1 PM.'],
  [/^Música: /, 1, 'Tocar uma música gasta uma ação padrão e 1 PM, com um instrumento na mão.'],
  [/^Armadilha: /, 3, 'Montar uma armadilha gasta uma ação completa e 3 PM.'],
  [/^Postura de Combate: /, 2, 'Assumir uma postura gasta uma ação de movimento e 2 PM. Dura a cena, uma por vez.'],
  [/^Sacrário /, 3, 'Criar um sacrário gasta uma ação padrão e 3 PM: 3 m de raio em alcance curto, pela cena.'],
]

/** Custo em PM escrito no resumo; nulo quando a habilidade não gasta. */
function custoDoTexto(texto: string): Custo | null {
  // Custos a mais: "+1 PM por mais 1d8", "+2 PM também remove". O que cresce com o nível pode repetir.
  const aMais: Melhoria[] = []
  for (const m of texto.matchAll(/\+(\d+) PM (?!a cada|por (?:nível|patamar|poder)|e |ao todo|temporári)([^.;]+)/g)) {
    const antes = texto.slice(0, m.index).split(/[.;]/).at(-1)!
    aMais.push(extra(m[2].replace(/^(?:por|para) /, '').replace(/^./, (c) => c.toUpperCase()), Number(m[1]), /A cada/.test(antes)))
  }
  for (const m of texto.matchAll(/(^|[^+−\dd])(\d+) PM(?! temporári| d[ao] )/g)) {
    const antes = texto.slice(0, m.index + m[1].length)
    const depois = texto.slice(m.index + m[0].length)
    if (Number(m[2]) === 0 || /(?:\bd[áã]o?|ganham?|recuper\w+|devolvem?|rendem|tira do alvo) $/i.test(antes)) continue
    // "recupera 10 PV e 2 PM" é ganho; "Ação padrão e 2 PM:" e "e 1 PM para refazer" são gasto.
    if (/PV e $/.test(antes) && !/^(?:[:,]| para )/.test(depois)) continue
    return { custo: Number(m[2]), melhorias: aMais }
  }
  // Quantidade à escolha: "gasta PM até o Carisma", "cada PM cura 2d8".
  if (/[Gg]asta PM|[Cc]ada PM|por PM|(?:movimento|padrão|completa) e PM/.test(texto)) return { custo: 1, melhorias: [MAIS_UM] }
  // Só o acréscimo no custo de outra habilidade: "+2 PM: Balada Fascinante atinge todos".
  const m = texto.match(/\+(\d+) PM(?=[:)]| ao | em | no | na | para | por mais )(?! ao todo)/)
  return m ? { custo: Number(m[1]), melhorias: [] } : null
}

/** Custo de uma habilidade ou poder pelo id (ou o id do nome) e o resumo. */
export function custoDe(id: string, nome: string, texto: string): Custo | null {
  if (NAO_GASTAM.has(id)) return null
  const grupo = GRUPOS.find(([comeco]) => comeco.test(nome))
  if (grupo) {
    // Alguns ainda gastam mais PM para um efeito maior.
    return { custo: grupo[1], melhorias: /PM extra|[Cc]ada PM/.test(texto) ? [grupo[1] > 1 ? extra('Mais 2 PM', 2, true) : MAIS_UM] : [] }
  }
  return CERTOS[id] ?? custoDoTexto(texto)
}

// De onde vêm -----------------------------------------------------------------------------------------------------

const montar = (id: string, nome: string, texto: string, de: string, fonte: Fonte, classe?: string, grupo?: ComPM['grupo']): ComPM[] => {
  const custo = custoDe(id, nome, texto)
  const regra = GRUPOS.find(([comeco]) => comeco.test(nome))?.[2]
  return custo ? [{ id, nome, texto: regra && !texto.startsWith('Ação') ? `${regra} ${texto}` : texto, de, livro: fonte.livro, pagina: fonte.pagina, classe, grupo, ...custo }] : []
}

const NOME_DO_TIPO: Record<TipoPoder, string> = {
  classe: 'Poder de classe', combate: 'Poder de combate', destino: 'Poder de destino', magia: 'Poder de magia',
  concedido: 'Poder concedido', tormenta: 'Poder da Tormenta', raca: 'Poder de raça', grupo: 'Poder de grupo', distincao: 'Poder de distinção',
}
/** "Guerreiro", "Poder de combate"… */
export const tipoDe = (p: Poder) => (p.classe ? classeDe(p.classe)!.nome : (distincaoDe(p.distincao)?.nome ?? NOME_DO_TIPO[p.tipo]))
const doPoder = (p: Poder | undefined) => (p ? montar(p.id, p.nome, p.texto, tipoDe(p), p, p.classe, p.classe ? undefined : p.tipo === 'raca' || p.tipo === 'distincao' ? p.tipo : 'geral') : [])
const daMarca = (d: Distincao) => montar(d.id, d.marca[0], d.marca[1], d.nome, { livro: d.livro, pagina: d.paginaMarca }, undefined, 'distincao')
const daOrigem = (o: Origem) => montar(`origem/${o.id}`, o.unico.nome === 'Benefício' ? `Benefício de ${o.nome}` : o.unico.nome, o.unico.texto, o.nome, o, undefined, 'origem')
const daRaca = (r: Raca, beneficios: [string, string][]) => beneficios.flatMap(([nome, texto]) => montar(idDe(nome), nome, texto, r.nome, r, undefined, 'raca'))

function daClasse(e: ClasseEscolhida): ComPM[] {
  const c = classeDe(e.id)
  if (!c) return []
  const basica = classeBasica(c.id)
  const titulos = e.id !== 'vassalo' ? [] : [
    ...(e.nivel >= 8 ? [...doPoder(poderDe('cavaleiro/escudeiro')), ...TODOS.filter((x) => x.id === 'golpe-divino')] : []),
    ...(e.nivel >= 9 ? doPoder(poderDe('nobre/autoridade-feudal')) : []),
  ]
  return [
    ...c.habilidades.filter((h) => h.nivel <= e.nivel).flatMap((h) => montar(idDe(h.nome), h.nome, h.texto, c.nome, h, basica)),
    ...opcoesDaClasse(c, e).flatMap((o) => montar(idDe(o.nome), o.nome, o.texto, c.nome, o, basica)),
    ...titulos,
  ]
}

const semRepetir = (l: ComPM[]) => l.filter((x, i) => l.findIndex((y) => chave(y.nome) === chave(x.nome)) === i)

/** Tudo que gasta PM nos livros, para adicionar à mão. O mesmo nome pode aparecer em classes ou raças diferentes. */
export const TODOS: ComPM[] = [
  ...CLASSES.flatMap((c) => [
    // A variante só acrescenta o que não herdou da básica.
    ...c.habilidades
      .filter((h) => !c.varianteDe || !classeDe(c.varianteDe)!.habilidades.some((b) => b.nome === h.nome))
      .flatMap((h) => montar(idDe(h.nome), h.nome, h.texto, c.nome, h, classeBasica(c.id))),
    ...(c.varianteDe ? [] : (c.grupos ?? []).flatMap((g) => g.opcoes.flatMap((o) => montar(idDe(o.nome), o.nome, o.texto, c.nome, o, c.id)))),
  ]),
  ...RACAS.flatMap((r) => semRepetir([...daRaca(r, r.beneficios), ...(r.grupos ?? []).flatMap((g) => g.opcoes.flatMap((o) => daRaca(r, o.beneficios ?? [])))])),
  ...ORIGENS.flatMap(daOrigem),
  ...PODERES.flatMap(doPoder),
  ...DISTINCOES.flatMap(daMarca),
]

/** O que o personagem criado no site tem e gasta PM: classes até o nível, raça, origem, distinções e poderes. */
export function gastosDaFicha(s: Sheet | null | undefined): ComPM[] {
  if (!s) return []
  const raca = racaDe(s.raca?.id)
  const origem = origemEmVigor({ raca: s.raca ?? null, idade: s.idade ?? '', origem: s.origem ?? null })
  return semRepetir([
    ...classesDe(s).flatMap(daClasse),
    ...(raca ? daRaca(raca, beneficiosDe(raca, s.raca!)) : []),
    ...(origem && temUnico(origem, s.origem!) ? daOrigem(origem) : []),
    ...(origem ? poderesDaOrigem(origem, s.origem!).flatMap((id) => doPoder(poderDe(id))) : []),
    ...(s.poderes ?? []).flatMap((p) => doPoder(poderDe(p.id))),
    ...(s.distincoes ?? []).flatMap((d) => (distincaoDe(d.id) ? daMarca(distincaoDe(d.id)!) : [])),
  ])
}

/** Como a habilidade entra na lista Outras. */
export const paraHabilidade = (g: ComPM): HabilidadeDraft => ({
  ...EMPTY_HABILIDADE,
  name: g.nome,
  description: `${g.texto}\n\n${g.de}. ${fonteTexto(g)}.`,
  mp_cost: g.custo,
  melhorias: g.melhorias,
})
