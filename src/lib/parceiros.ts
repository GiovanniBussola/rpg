import type { Livro } from './livros'
import { idDe } from './livros'
import { origemDe, temUnico } from './origens'
import { habilidadesDaClasse, poderesTotais, temOrigem, type Escolhas } from './personagem'
import { poderDe, quantasVezes } from './poderes'

/**
 * Parceiros, montarias, familiares e afins. O catálogo fica só no banco (tabela `parceiros`), porque só o mestre pode vê-lo:
 * não ponha os textos dele no código, que vai inteiro para o navegador dos jogadores e para um repositório público.
 */

export const NIVEIS = ['iniciante', 'veterano', 'mestre'] as const
export type NivelParceiro = (typeof NIVEIS)[number]
export type Efeitos = Partial<Record<'sempre' | NivelParceiro, string>>

export const CATEGORIAS = {
  tipo: 'Tipo de parceiro',
  especial: 'Parceiro especial',
  engenhomato: 'Engenhômato',
  montaria: 'Montaria',
  familiar: 'Familiar',
  mascote: 'Mascote',
  capanga: 'Capangas',
  mercenario: 'Mercenário',
} as const
export type Categoria = keyof typeof CATEGORIAS

type Comum = {
  nome: string
  categoria: Categoria
  /** Tipo de parceiro que ele conta como: "guardião", "perseguidor"… */
  tipo: string | null
  tamanho: string | null
  efeitos: Efeitos
  nota: string | null
  livro: Livro
  pagina: number
}

/** Item do catálogo (só o mestre lê). */
export type Parceiro = Comum & {
  id: string
  /** Níveis em que pode ser acoplado; vazio = não tem nível. */
  niveis: NivelParceiro[]
  nota_mestre: string | null
}

/** Parceiro na ficha de um personagem. O banco copia do catálogo os textos até o nível atual. */
export type ParceiroAcoplado = Comum & {
  id: string
  character_id: string
  parceiro_id: string | null
  nivel: NivelParceiro | null
  apelido: string | null
  anotacao: string | null
  motivo: string | null
}

/** Sem efeitos, o item é só para o mestre ler (ex.: um traidor disfarçado). */
export const acoplavel = (p: Parceiro) => Object.keys(p.efeitos).length > 0

/** Só os benefícios até o nível dado (o banco faz o mesmo ao acoplar). */
export function ateONivel(efeitos: Efeitos, nivel: NivelParceiro): Efeitos {
  const ordem = ['sempre', ...NIVEIS] as const
  return Object.fromEntries(ordem.slice(0, ordem.indexOf(nivel) + 1).flatMap((n) => (efeitos[n] ? [[n, efeitos[n]]] : [])))
}

/** "Parceiro especial · guardião", "Montaria · Grande". */
export const resumoParceiro = (p: Comum) => [CATEGORIAS[p.categoria], p.categoria !== 'tipo' && p.tipo, p.tamanho].filter(Boolean).join(' · ')

/** Benefício da criação que dá um parceiro ou uma montaria permanente. */
export type Ganho = {
  /** Identifica a escolha enquanto a janela está aberta. */
  chave: string
  motivo: string
  nivel: NivelParceiro
  /** O site não sabe se vale (ex.: a classe dá uma escolha entre dois caminhos). */
  duvida?: string
  aceita: (p: Parceiro) => boolean
  sugestao?: string
}

const COMPANHEIRO = ['ajudante', 'assassino', 'atirador', 'combatente', 'fortão', 'guardião', 'perseguidor']
const AUTOMATO = ['ajudante', 'assassino', 'atirador', 'combatente', 'guardião', 'vigilante']
/** Não vêm de habilidades: conquistam-se na história, só servem a uma distinção ou a um deus menor. */
const FORA = ['dragao-jovem', 'birrotor-henshin', 'escudeiro', 'pajem', 'amigo-especial', 'acolito-escudeiro', 'paladino-unico']

const um = (...ids: string[]) => (p: Parceiro) => ids.includes(p.id)
const criatura = (p: Parceiro) => !FORA.includes(p.id) && !/^(aspecto|sacerdote)-/.test(p.id)
const montaria = (p: Parceiro) => p.categoria === 'montaria' && criatura(p)
/** O tipo básico ou um parceiro especial que conta como ele. */
const dosTipos = (tipos: string[]) => (p: Parceiro) => (p.categoria === 'tipo' || p.categoria === 'especial') && criatura(p) && tipos.includes(p.tipo ?? '')
const qualquer = (p: Parceiro) => montaria(p) || ((p.categoria === 'tipo' || p.categoria === 'especial') && criatura(p) && p.tipo !== 'aberrante')
const ou = (...f: ((p: Parceiro) => boolean)[]) => (p: Parceiro) => f.some((x) => x(p))

/** O que raça, classe, origem e poderes escolhidos dão. Só entra o que é permanente: ajuda por cena ou aventura o mestre acopla na hora. */
export function ganhosDeParceiro(e: Escolhas): Ganho[] {
  const nivel = e.classe?.nivel ?? 1
  /** Iniciante, veterano no 7º nível e mestre no 15º. */
  const cresce: NivelParceiro = nivel >= 15 ? 'mestre' : nivel >= 7 ? 'veterano' : 'iniciante'
  /** Veterano, e mestre no 11º. */
  const forte: NivelParceiro = nivel >= 11 ? 'mestre' : 'veterano'
  const r: Ganho[] = []
  const fixo = (chave: string, motivo: string, id: string, n: NivelParceiro = 'iniciante') => r.push({ chave, motivo, nivel: n, aceita: um(id), sugestao: id })

  const habilidades = habilidadesDaClasse(e.classe)
  if (habilidades.includes('Montaria')) r.push({ chave: 'montaria', motivo: 'Montaria', nivel: forte, aceita: montaria, sugestao: 'cavalo' })
  if (habilidades.includes('Caminho do Cavaleiro')) r.push({ chave: 'montaria', motivo: 'Montaria', nivel: forte, duvida: 'Só se o caminho escolhido foi Montaria, e não Bastião.', aceita: montaria })
  if (habilidades.includes('Bênção da Justiça')) r.push({ chave: 'montaria-sagrada', motivo: 'Montaria Sagrada', nivel: forte, duvida: 'Só se a bênção escolhida foi Montaria Sagrada, e não Égide Sagrada.', aceita: montaria })
  if (habilidades.includes('Melhor Amigo')) r.push({ chave: 'melhor-amigo', motivo: 'Melhor Amigo', nivel: 'iniciante', aceita: qualquer })
  if (habilidades.includes('Escudeiro')) fixo('escudeiro', 'Escudeiro', 'escudeiro')

  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  if (origem?.id === 'amigo-dos-animais') {
    if (temUnico(origem, e.origem!)) fixo('amigo-especial', 'Amigo Especial', 'amigo-especial')
    r.push({ chave: 'origem', motivo: 'Amigo dos Animais (item)', nivel: 'iniciante', aceita: um('cao-de-caca', 'cavalo', 'ponei', 'trobo', 'tipo-perseguidor') })
  }
  if (origem?.id === 'mercador') fixo('origem', 'Mercador (item)', 'trobo')
  if (origem?.id === 'cocheiro') r.push({ chave: 'origem', motivo: 'Cocheiro (item)', nivel: 'iniciante', aceita: um('cavalo', 'trobo') })
  if (origem?.id === 'mensageiro') fixo('origem', 'Mensageiro (item)', 'cavalo')
  if (origem?.id === 'cacador-de-ratos') fixo('origem', 'Caçador de Ratos (gato)', 'tipo-perseguidor')

  for (const id of poderesTotais(e)) {
    const escolhido = e.poderes.find((p) => p.id === id)
    const nome = poderDe(id)!.nome
    const nota = escolhido?.nota
    const vezes = escolhido ? quantasVezes(escolhido) : 1
    const por = (g: Omit<Ganho, 'chave' | 'motivo'>) => {
      for (let i = 1; i <= vezes; i++) r.push({ chave: `${id}#${i}`, motivo: vezes > 1 ? `${nome} ${i}` : nome, ...g })
    }
    switch (id) {
      case 'arcanista/familiar':
        por({ nivel: 'iniciante', aceita: (p) => p.categoria === 'familiar', sugestao: nota ? `familiar-${idDe(nota)}` : undefined })
        break
      case 'familiar-ofidico':
        fixo(id, nome, 'familiar-cobra')
        break
      case 'familiar-elemental':
        por({ nivel: 'iniciante', aceita: um('tipo-adepto', 'familiar-aquin-ne', 'familiar-t-peel', 'familiar-pakk', 'familiar-terrier') })
        break
      case 'cacador/companheiro-animal':
      case 'druida/companheiro-animal':
        por({ nivel: cresce, aceita: ou(dosTipos(COMPANHEIRO), montaria, (p) => id.startsWith('druida') && p.id === 'bogum') })
        break
      case 'inventor/automato':
        por({ nivel: cresce, aceita: ou(dosTipos(AUTOMATO), montaria, (p) => p.categoria === 'engenhomato') })
        break
      case 'inventor/homunculo':
        por({ nivel: 'iniciante', aceita: um('tipo-ajudante', 'homunculo') })
        break
      case 'cavaleiro/escudeiro':
        fixo(id, nome, 'escudeiro')
        break
      case 'cavaleiro/pajem':
        fixo(id, nome, 'pajem')
        break
      case 'clerigo/acolito-escudeiro':
        fixo(id, nome, 'acolito-escudeiro')
        break
      case 'nobre/agente-de-elite':
        por({ nivel: 'veterano', duvida: 'Só se o agente dá os benefícios de um parceiro, e não um poder.', aceita: (p) => p.categoria === 'tipo' && p.livro === 'Livro base' })
        break
      case 'nobre/guarda-pessoal':
        fixo(id, nome, 'pelotao-de-infantaria', forte)
        break
      case 'treinador/mascote':
        por({ nivel: 'iniciante', aceita: (p) => p.categoria === 'mascote' })
        break
      case 'parceiro':
        por({ nivel: 'iniciante', aceita: qualquer })
        break
      case 'companheiro-celeste':
        fixo(id, nome, 'luminar')
        break
      case 'companheiro-silvestre':
        por({ nivel: 'iniciante', aceita: um('tipo-perseguidor', 'bogum') })
        break
      case 'egide-dos-mares':
        por({ nivel: 'iniciante', aceita: um('tipo-guardiao', 'escudeiro-criatura') })
        break
      case 'ginete-de-javali':
        fixo(id, nome, 'javali-doherita')
        break
    }
  }
  return r
}

/** O que cada benefício deixa escolher, já no nível que ele dá. */
export const opcoesDoGanho = (g: Ganho, catalogo: Parceiro[]) =>
  catalogo.filter((p) => acoplavel(p) && g.aceita(p) && (p.niveis.length === 0 || p.niveis.includes(g.nivel)))

/** Escolhas da janela de criação: id do catálogo por `chave` do ganho. Vazio = escolher depois. */
export type EscolhaParceiros = Record<string, string>

/** Linhas de `personagem_parceiros` do personagem recém-criado (o banco completa o resto). */
export function parceirosEscolhidos(e: Escolhas, escolha: EscolhaParceiros, catalogo: Parceiro[]) {
  return ganhosDeParceiro(e).flatMap((g) => {
    const p = opcoesDoGanho(g, catalogo).find((x) => x.id === (escolha[g.chave] ?? g.sugestao))
    return p ? [{ parceiro_id: p.id, nivel: p.niveis.length > 0 ? g.nivel : null, motivo: g.motivo }] : []
  })
}
