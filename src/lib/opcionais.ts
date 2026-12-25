import type { Fonte } from './livros'
import type { AtributoId, PericiaId } from './sheet'

/**
 * Complicações e idades (Heróis de Arton, p. 282 a 291): regras opcionais, só com a aprovação do mestre.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto do livro.
 * As fichas guardam os `id`: mudar um deles perde a escolha de quem já a fez.
 */

/** O que muda na ficha sempre, igual em qualquer situação. */
export type Efeito = {
  pericias?: Partial<Record<PericiaId, number>>
  pv?: number
  pm?: number
  /** Por nível de personagem. */
  pvNivel?: number
  pmNivel?: number
}

export type Complicacao = Fonte & {
  id: string
  nome: string
  texto: string
  tipo: 'geral' | 'classe' | 'idade'
  /** Id da classe básica. */
  classe?: string
  /** Opção da classe que ela exige. */
  opcao?: string
  /** Quem a desrespeita fica sem PM até o dia seguinte. */
  conduta?: true
  /** Escolha que ela pede. */
  pede?: string
  efeito?: Efeito
}

/** O que a ficha guarda de uma complicação ou distinção. */
export type Marcada = { id: string; nota?: string }

const menos = (n: number, ...ids: PericiaId[]): Efeito => ({ pericias: Object.fromEntries(ids.map((p) => [p, -n])) })
const DE_CARISMA: PericiaId[] = ['adestramento', 'atuacao', 'diplomacia', 'enganacao', 'intimidacao', 'jogatina']

type Linha = [id: string, nome: string, pagina: number, texto: string, efeito?: Efeito, extra?: Pick<Complicacao, 'classe' | 'opcao' | 'conduta' | 'pede'>]
const lista = (tipo: Complicacao['tipo'], linhas: Linha[]): Complicacao[] =>
  linhas.map(([id, nome, pagina, texto, efeito, extra]) => ({ id, nome, tipo, livro: 'Heróis de Arton', pagina, texto, efeito, ...extra }))

const DESCANSO = 'uma categoria pior (se já era ruim, recupera só 1 PV e 1 PM)'

const GERAIS = lista('geral', [
  ['amaldicoado', 'Amaldiçoado', 283, 'Em cada cena de perigo, role 1d6: com 1, não pode gastar PM nela.'],
  ['apetitoso', 'Apetitoso', 283, 'Animais e monstros têm +5 no ataque e no dano contra você.'],
  ['assombrado', 'Assombrado', 283, 'Um espírito inconveniente ocupa uma vaga dos seus parceiros sem ajudar em nada. Em cada cena de perigo, um dado ímpar deixa você alquebrado.'],
  ['cabeca-quente', 'Cabeça Quente', 283, 'Quem fere você precisa ser atacado no seu próximo turno. Se não der, perde a ação de movimento xingando o vento.'],
  ['caolho', 'Caolho', 283, '−2 em Iniciativa, Percepção, Pontaria e Reflexos. Dois inimigos corpo a corpo sempre flanqueiam você.', menos(2, 'iniciativa', 'percepcao', 'pontaria', 'reflexos')],
  ['chato', 'Chato', 283, '−5 em Diplomacia, e todo mundo começa com uma atitude pior com você.', menos(5, 'diplomacia')],
  ['combalido', 'Combalido', 283, '−5 em Fortitude e −1 PV por nível.', { ...menos(5, 'fortitude'), pvNivel: -1 }],
  ['covarde', 'Covarde', 283, '−5 contra medo. Em cada cena de perigo, um dado ímpar deixa você abalado, mesmo que seja imune.'],
  ['cria-de-nimb', 'Cria de Nimb', 283, '−5 em perícias de Carisma. Em cada cena de ação, role 1d6: com 1, fica confuso. Não serve a devotos de Nimb.', menos(5, ...DE_CARISMA)],
  ['criado-na-cidade', 'Criado na Cidade', 283, `−5 em Sobrevivência. Fora das cidades, o seu descanso é ${DESCANSO}.`, menos(5, 'sobrevivencia')],
  ['crise-de-fe', 'Crise de Fé', 283, '−2 em Vontade. Segue as obrigações de um deus, mas não recebe poder dele, não conta como devoto e não pode servir a outro.', menos(2, 'vontade'), { conduta: true, pede: 'Qual deus?' }],
  ['desprotegido', 'Desprotegido', 283, '−2 na Defesa e nas resistências.', menos(2, 'fortitude', 'reflexos', 'vontade')],
  ['distraido', 'Distraído', 283, '−5 em Iniciativa e Percepção.', menos(5, 'iniciativa', 'percepcao')],
  ['emotivo', 'Emotivo', 284, 'Bônus numéricos que venham de habilidades de outros personagens não funcionam em você.'],
  ['expurgo-de-wynna', 'Expurgo de Wynna', 284, '−5 nas resistências contra magia.'],
  ['fracote', 'Fracote', 284, 'Está sempre fraco, mesmo que seja imune.'],
  ['hedonista', 'Hedonista', 284, 'Só descansa bem no luxo: recupera o seu nível em PV e PM no luxuoso, metade no confortável e 1 de cada nos outros.'],
  ['impio', 'Ímpio', 284, 'Odeia os deuses, e é recíproco: −5 nas resistências contra magias divinas, e as que ajudariam você não fazem efeito.'],
  ['impulsivo', 'Impulsivo', 284, '−5 em Furtividade e Investigação, e nunca atrasa nem prepara ações.', menos(5, 'furtividade', 'investigacao')],
  ['inculto', 'Inculto', 284, 'Não sabe ler e escolhe duas perícias treinadas a menos. As fixas da classe não mudam.'],
  ['indolente', 'Indolente', 284, '−5 em Reflexos e −3 m de deslocamento.', menos(5, 'reflexos')],
  ['ingenuo', 'Ingênuo', 284, '−5 em Enganação, Intuição, Investigação e Ladinagem.', menos(5, 'enganacao', 'intuicao', 'investigacao', 'ladinagem')],
  ['maneta', 'Maneta', 284, 'Falta uma das mãos: empunha um item só, e nenhuma arma de duas mãos.'],
  ['marcado-pelo-passado', 'Marcado pelo Passado', 284, '−5 em Diplomacia e −1 PM por nível.', { ...menos(5, 'diplomacia'), pmNivel: -1 }],
  ['matugo', 'Matugo', 284, `Fica alquebrado em cidades, e nelas o seu descanso é ${DESCANSO}.`],
  ['miope', 'Míope', 284, '−5 em Percepção e Pontaria. Contra o que vem de além do alcance curto, fica desprevenido.', menos(5, 'percepcao', 'pontaria')],
  ['mouco', 'Mouco', 284, '−2 em Iniciativa, Intuição, Percepção e Reflexos.', menos(2, 'iniciativa', 'intuicao', 'percepcao', 'reflexos')],
  ['paladar-infantil', 'Paladar Infantil', 284, 'Comidas e poções não lhe fazem efeito, e tem −2 em perícias de Carisma à mesa.'],
  ['paranoico', 'Paranoico', 284, 'Para aceitar ajuda, até uma cura, precisa passar em Vontade (CD 20 + nível). Ajudado à força, fica alquebrado. O descanso é uma categoria pior.'],
  ['temeroso', 'Temeroso', 284, '−5 em Luta, e fica abalado ao lado de um inimigo.', menos(5, 'luta')],
  ['tolo', 'Tolo', 284, '−5 em Intuição e Vontade.', menos(5, 'intuicao', 'vontade')],
  ['vagaroso', 'Vagaroso', 285, 'Está sempre lento: metade do deslocamento, sem correr nem investir.'],
])

const DE_CLASSE = lista('classe', [
  ['arcanista-de-rotina', 'Arcanista de Rotina', 285, 'Uma ameaça em alcance curto já conta como condição ruim para lançar magias. Se a condição já era ruim, +2 na CD.', undefined, { classe: 'arcanista' }],
  ['foco-exigente', 'Foco Exigente', 285, 'Cada criatura que resiste a uma magia sua tira de você 1 PV por PM gasto nela.', undefined, { classe: 'arcanista', opcao: 'Bruxo' }],
  ['linhagem-prepotente', 'Linhagem Prepotente', 285, 'Não pode usar catalisadores nem esotéricos comuns, só os mágicos.', undefined, { classe: 'arcanista', opcao: 'Feiticeiro' }],
  ['mente-cansada', 'Mente Cansada', 285, 'Memoriza uma magia a menos para cada círculo que já lança.', undefined, { classe: 'arcanista', opcao: 'Mago' }],
  ['de-peito-aberto', 'De Peito Aberto', 285, 'Não veste armadura, e usa dois itens vestidos a menos.', undefined, { classe: 'barbaro', conduta: true }],
  ['totem-gigante', 'Totem Gigante', 285, 'Nunca larga uma coluna de madeira que pesa 10 espaços e dá −5 de penalidade de armadura.', undefined, { classe: 'barbaro', conduta: true }],
  ['estrelismo', 'Estrelismo', 286, '−5 em Diplomacia e Intuição. Falhar em Atuação deixa você alquebrado pela cena.', menos(5, 'diplomacia', 'intuicao'), { classe: 'bardo' }],
  ['falastrao', 'Falastrão', 286, '−5 em Furtividade e Nobreza, e precisa ser o primeiro a falar.', menos(5, 'furtividade', 'nobreza'), { classe: 'bardo' }],
  ['coragem-liquida', 'Coragem Líquida', 286, 'Em cenas de perigo, role 1d4 no começo do turno: com 1, gasta a ação de movimento em um gole ou fica pasmo.', undefined, { classe: 'bucaneiro' }],
  ['esbanjador', 'Esbanjador', 286, 'Só sobe de nível depois de gastar em festas 20% da diferença entre o dinheiro inicial dos dois níveis.', undefined, { classe: 'bucaneiro' }],
  ['limitado-a-criatura', 'Limitado a (Criatura)', 286, 'Escolha um tipo de criatura. Contra os outros, a Marca da Presa custa 3 PM no básico.', undefined, { classe: 'cacador', pede: 'Qual criatura?' }],
  ['superprotetor', 'Superprotetor', 286, 'No perigo, termina todo turno ao lado de um aliado, ou fica alquebrado e com −2 nos testes por uma rodada.', undefined, { classe: 'cavaleiro' }],
  ['divindade-exigente', 'Divindade Exigente', 286, 'A cada magia divina, role 1d6: com 1, fica frustrado, e isso acumula.', undefined, { classe: 'clerigo' }],
  ['preparacao-liturgica', 'Preparação Litúrgica', 286, 'Só lança as magias que preparou em uma hora de ritual por dia: metade das que conhece.', undefined, { classe: 'clerigo' }],
  ['tosco', 'Tosco', 287, 'Não usa itens superiores.', undefined, { classe: 'druida', conduta: true }],
  ['precavido', 'Precavido', 287, '−2 nos ataques e resistências em cada combate. Da segunda rodada em diante, ação de movimento e Guerra (CD 15 + maior ND) acabam com isso.', undefined, { classe: 'guerreiro' }],
  ['trabalhador-ocupado', 'Trabalhador Ocupado', 287, 'Não recebe Protótipo, nem o item gratuito de Fabricar Item Superior.', undefined, { classe: 'inventor' }],
  ['honra-de-ladrao', 'Honra de Ladrão', 287, 'Cumpre o que promete e não rouba nem explora quem tem menos que o grupo.', undefined, { classe: 'ladino', conduta: true }],
  ['firula', 'Firula', 287, 'Gasta uma ação padrão se exibindo na primeira rodada de todo combate.', undefined, { classe: 'lutador', conduta: true }],
  ['filantropo', 'Filantropo', 287, 'Não recebe Espólio, e Riqueza rende só metade.', undefined, { classe: 'nobre' }],
  ['mimado', 'Mimado', 287, 'A primeira perícia que falha em cada cena tira 1 PM por patamar. Sem PM, fica frustrado por uma rodada.', undefined, { classe: 'nobre' }],
  ['certinho', 'Certinho', 287, 'O que um aliado faz contra o Código do Herói conta como se fosse você, a menos que ele consiga esconder.', undefined, { classe: 'paladino' }],
])

const DE_IDADE = lista('idade', [
  ['abatido', 'Abatido', 290, '−2 PV por nível.', { pvNivel: -2 }],
  ['catarata', 'Catarata', 290, '−5 em Percepção e Pontaria.', menos(5, 'percepcao', 'pontaria')],
  ['dedos-tremulos', 'Dedos Trêmulos', 290, '−2 em Luta e Pontaria. Ao usar um item empunhado, role 1d4: com 1, ele cai.', menos(2, 'luta', 'pontaria')],
  ['definhamento', 'Definhamento', 290, '−5 em Fortitude e em manobras.', menos(5, 'fortitude')],
  ['desatento', 'Desatento', 290, 'Na primeira rodada de cada cena de ação, um dado ímpar deixa você surpreendido.'],
  ['devagar-jovem', '“Devagar, Jovem!”', 290, '−3 m de deslocamento, sem correr nem investir.'],
  ['gota', 'Gota', 290, 'Cada teste de Destreza ou de perícia dela custa 1d6 PV, que só voltam com descanso.'],
  ['juntas-duras', 'Juntas Duras', 290, '−5 em Acrobacia e Reflexos.', menos(5, 'acrobacia', 'reflexos')],
  ['melancolico', 'Melancólico', 290, '−1 PM por nível.', { pmNivel: -1 }],
  ['memorias-tristes', 'Memórias Tristes', 291, 'Um 1 natural deixa você pasmo por uma rodada e frustrado pelo resto do dia, e isso acumula.'],
  ['no-meu-tempo', '“No Meu Tempo…”', 291, '−5 em Intuição e Vontade.', menos(5, 'intuicao', 'vontade')],
  ['pulmao-ruim', 'Pulmão Ruim', 291, 'Correr ou prender a respiração pede Fortitude já na primeira rodada, e uma investida deixa você fatigado pela cena.'],
  ['rabugento', 'Rabugento', 291, '−5 em Carisma e nas perícias dele, menos Intimidação.', menos(5, ...DE_CARISMA.filter((p) => p !== 'intimidacao'))],
  ['recurvado', 'Recurvado', 291, 'Conta como um tamanho menor em alcance, manobras e armas que pode usar.'],
  ['sono-ruim', 'Sono Ruim', 291, 'O seu descanso é sempre uma categoria pior. No mínimo, pode não recuperar nada.'],
  ['teimoso', 'Teimoso', 291, 'Falhou em um teste que dá para repetir? É obrigado a tentar de novo, mesmo que piore as coisas.'],
  ['tosse', 'Tosse', 291, 'Role 1d6 por rodada em combate, e a cada perícia de Carisma fora dele: com 1, fica atordoado ou sofre −5.'],
  ['turrao', 'Turrão', 291, 'Não soma metade do nível nas perícias em que não é treinado.'],
  ['velha-ferida', 'Velha Ferida', 291, 'Críticos contra você têm +1 no multiplicador e deixam você fraco, e isso acumula.'],
])

export const COMPLICACOES: Complicacao[] = [...GERAIS, ...DE_CLASSE, ...DE_IDADE]
export const complicacaoDe = (id: string | undefined): Complicacao | undefined => COMPLICACOES.find((c) => c.id === id)

// Idades ----------------------------------------------------------------------------------------------------------

export type Idade = {
  id: string
  nome: string
  /** Página do Heróis de Arton. */
  pagina: number
  anos: [de: number, ate?: number]
  texto: string
  mods?: Partial<Record<AtributoId, number>>
  efeito?: Efeito
  /** Complicações de idade que pede; o adulto pode ficar sem. */
  complicacoes: number
  /** Níveis a mais que os do grupo ao começar. */
  niveis?: number
}

const FISICOS_PRESOS = 'Não pode usar Aumento de Atributo em Força, Destreza nem Constituição.'

export const IDADES: Idade[] = [
  {
    id: 'crianca', nome: 'Criança', pagina: 288, anos: [9, 12], mods: { for: -2, con: -1, sab: -1 }, complicacoes: 0,
    efeito: { pericias: { fortitude: 5, reflexos: 5, vontade: 5 } },
    texto: 'Um tamanho menor que o da raça, +2 na Defesa e +5 nas resistências. Ainda não tem origem.',
  },
  { id: 'adolescente', nome: 'Adolescente', pagina: 289, anos: [13, 17], mods: { sab: -1 }, efeito: { pm: 3 }, complicacoes: 0, texto: '+3 PM, e só um benefício de origem. Se a origem já dá um só, uma perícia a menos na classe.' },
  { id: '', nome: 'Jovem', pagina: 289, anos: [18, 24], complicacoes: 0, texto: 'A idade padrão: nada muda.' },
  { id: 'adulto', nome: 'Adulto', pagina: 289, anos: [25, 39], complicacoes: 1, texto: 'Pode ganhar um poder geral a mais em troca de uma complicação de idade.' },
  { id: 'maduro', nome: 'Maduro', pagina: 289, anos: [40, 59], complicacoes: 2, niveis: 1, texto: 'Começa um nível acima do grupo, com duas complicações de idade.' },
  { id: 'velho', nome: 'Velho', pagina: 290, anos: [60, 79], mods: { for: -1, des: -1, con: -1 }, complicacoes: 3, niveis: 2, texto: `Começa dois níveis acima do grupo, com três complicações de idade. ${FISICOS_PRESOS}` },
  { id: 'anciao', nome: 'Ancião', pagina: 290, anos: [80], mods: { for: -2, des: -2, con: -2 }, complicacoes: 4, niveis: 3, texto: `Começa três níveis acima do grupo, com quatro complicações de idade. ${FISICOS_PRESOS}` },
]
/** Vazio = jovem. */
export const idadeDe = (id: string | undefined): Idade => IDADES.find((i) => i.id === (id ?? '')) ?? IDADES[2]

/** Raças que envelhecem em outro ritmo: as lentas, só a partir de adulto (Heróis de Arton, p. 289). */
const RITMO: Record<string, number> = {
  anao: 2, 'meio-elfo': 2, qareen: 2,
  dahllan: 5, duende: 5, eiradaan: 5, elfo: 5, golem: 5, 'golem-desperto': 5, osteon: 5, satiro: 5, silfide: 5,
  goblin: 0.7, trog: 0.7,
}

/** "25 a 39 anos", no ritmo da raça. */
export function faixaDeAnos(i: Idade, raca: string | undefined): string {
  const ritmo = RITMO[raca ?? ''] ?? 1
  const em = (anos: number) => Math.round(anos * (ritmo > 1 && anos < 25 ? 1 : ritmo))
  // O último ano de uma faixa é o anterior ao começo da próxima.
  return i.anos[1] ? `${em(i.anos[0])} a ${em(i.anos[1] + 1) - 1} anos` : `${em(i.anos[0])} anos ou mais`
}
