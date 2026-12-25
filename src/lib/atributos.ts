import { rollDie } from './dice'
import { CUSTO, VALORES_DE_KHALMYR, valorDaRolagem, valorDeNimb } from './racas'
import { ATRIBUTOS } from './sheet'

/** Valores dos atributos antes da raça: pontos, rolagem (livro base, p. 17) ou os métodos do Heróis de Arton (p. 280 e 281). */

export type Metodo = 'pontos' | 'rolagem' | 'digitar'
export const METODOS: { id: Metodo; nome: string }[] = [
  { id: 'pontos', nome: 'Pontos' },
  { id: 'rolagem', nome: 'Rolagem' },
  { id: 'digitar', nome: 'Digitar' },
]

export type Regra = 'padrao' | 'classica' | 'epica' | 'valkaria' | 'khalmyr' | 'nimb'
const DE_NOVO = 'Se os seis valores somarem menos de 6, o menor é rolado de novo.'
export const REGRAS: { id: Regra; nome: string; ajuda: string; botao: string }[] = [
  { id: 'padrao', nome: 'Padrão: 4d6 sem o menor', ajuda: `Seis rolagens de 4d6 sem o menor dado. ${DE_NOVO}`, botao: 'Rolar 4d6 seis vezes' },
  { id: 'classica', nome: 'Clássica: 3d6', ajuda: `Seis rolagens de 3d6: heróis mais fracos, para histórias brutais. ${DE_NOVO}`, botao: 'Rolar 3d6 seis vezes' },
  { id: 'epica', nome: 'Épica: 3d6 + 6 sem o menor', ajuda: `Seis rolagens de 3d6, sem o menor dado e com +6: heróis fortes em quase tudo. ${DE_NOVO}`, botao: 'Rolar 3d6 seis vezes' },
  { id: 'valkaria', nome: 'Valkaria: 7d6 distribuídos', ajuda: 'Todo atributo começa em 8. Role 7d6 e some cada dado, inteiro, ao atributo que quiser.', botao: 'Rolar 7d6' },
  { id: 'khalmyr', nome: 'Khalmyr: valores iguais para todos', ajuda: 'Sem rolar: distribua 3, 3, 2, 1, 0 e −1.', botao: '' },
  { id: 'nimb', nome: 'Nimb: 7d20 sem o menor', ajuda: 'Role 7d20 e descarte o menor: cada dado vira um atributo, de −3 a 5.', botao: 'Rolar 7d20' },
]

/** Um valor para pôr em um atributo, com a soma que o gerou (nula nos valores fixos). */
type Rolagem = { soma: number | null; valor: number }

export type Geracao = {
  metodo: Metodo
  /** Pontos para distribuir. */
  limite: number
  pontos: number[]
  regra: Regra
  rolagens: Rolagem[] | null
  /** Qual rolagem está em cada atributo (sempre uma troca de lugares, então nenhuma se repete). */
  ordem: number[]
  /** Dados do método Valkaria, do maior para o menor, e em que atributo está cada um (−1 = nenhum). */
  dados: number[]
  onde: number[]
  digitados: string[]
}

export const NOVA_GERACAO: Geracao = {
  metodo: 'pontos',
  limite: 10,
  pontos: ATRIBUTOS.map(() => 0),
  regra: 'padrao',
  rolagens: null,
  ordem: ATRIBUTOS.map((_, i) => i),
  dados: [],
  onde: [],
  digitados: ATRIBUTOS.map(() => '0'),
}

const dados = (quantos: number, lados: number) => Array.from({ length: quantos }, () => rollDie(lados)).sort((a, b) => b - a)
const somar = (l: number[]) => l.reduce((s, x) => s + x, 0)

const UMA: Partial<Record<Regra, () => number>> = {
  padrao: () => somar(dados(4, 6).slice(0, 3)),
  classica: () => somar(dados(3, 6)),
  epica: () => somar(dados(3, 6).slice(0, 2)) + 6,
}

/** Escolhe a regra: os valores de Khalmyr já vêm prontos, os outros esperam os dados. */
export const comRegra = (g: Geracao, regra: Regra): Geracao => ({
  ...g, regra, dados: [], onde: [], ordem: NOVA_GERACAO.ordem,
  rolagens: regra === 'khalmyr' ? VALORES_DE_KHALMYR.map((valor) => ({ soma: null, valor })) : null,
})

/** Rola os dados da regra escolhida. */
export function rolar(g: Geracao): Geracao {
  if (g.regra === 'valkaria') {
    const d = dados(7, 6)
    return { ...g, dados: d, onde: d.map(() => -1) }
  }
  if (g.regra === 'nimb') return { ...g, rolagens: dados(7, 20).slice(0, 6).map((soma) => ({ soma, valor: valorDeNimb(soma) })) }
  const uma = UMA[g.regra]
  if (!uma) return g
  const nova = (): Rolagem => {
    const soma = uma()
    return { soma, valor: valorDaRolagem(soma) }
  }
  const r = Array.from({ length: 6 }, nova)
  while (somar(r.map((x) => x.valor)) < 6) r[r.reduce((m, x, i) => (x.valor < r[m].valor ? i : m), 0)] = nova()
  return { ...g, rolagens: r }
}

export const sobraDePontos = (g: Geracao) => g.limite - somar(g.pontos.map((v) => CUSTO[v]))

/** Valor de cada atributo antes da raça; nulo = ainda não definido ou inválido. */
export const valoresDe = (g: Geracao): (number | null)[] =>
  ATRIBUTOS.map((_, i) => {
    if (g.metodo === 'pontos') return g.pontos[i]
    if (g.metodo === 'rolagem') {
      if (g.regra === 'valkaria') return g.dados.length > 0 ? valorDaRolagem(8 + somar(g.dados.filter((_, j) => g.onde[j] === i))) : null
      return g.rolagens ? g.rolagens[g.ordem[i]].valor : null
    }
    const n = Number(g.digitados[i])
    return g.digitados[i].trim() !== '' && Number.isInteger(n) && Math.abs(n) <= 99 ? n : null
  })

export function faltaNosAtributos(g: Geracao): string | null {
  const sobra = sobraDePontos(g)
  if (g.metodo === 'pontos' && sobra < 0) return `Os atributos passaram ${-sobra} ${sobra === -1 ? 'ponto' : 'pontos'} do limite.`
  if (g.metodo === 'rolagem' && !(g.regra === 'valkaria' ? g.dados.length > 0 : g.rolagens)) return 'Role os atributos.'
  if (g.metodo === 'rolagem' && g.onde.includes(-1)) return 'Atributos: diga onde vai cada um dos sete dados.'
  return valoresDe(g).some((v) => v === null) ? 'Preencha os seis atributos com números inteiros.' : null
}
