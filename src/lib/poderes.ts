import { DISTINCOES } from './distincoes'
import { idDe, type Livro } from './livros'
import { PODERES_CLASSE } from './poderesClasse'
import type { AtributoId } from './sheet'

/**
 * Poderes gerais de Tormenta20 para a criação de personagem. Os de classe (`poderesClasse.ts`) e os de distinção (`distincoes.ts`)
 * entram aqui em `PODERES`.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam os `id`, que saem do nome: mudar o nome de um poder perde a escolha de quem já foi criado.
 */

export const TIPOS = [
  { id: 'classe', nome: 'Classe' },
  { id: 'combate', nome: 'Combate' },
  { id: 'destino', nome: 'Destino' },
  { id: 'magia', nome: 'Magia' },
  { id: 'concedido', nome: 'Concedidos' },
  { id: 'tormenta', nome: 'Tormenta' },
  { id: 'raca', nome: 'Raça' },
  { id: 'grupo', nome: 'Grupo' },
  { id: 'distincao', nome: 'Distinção' },
] as const
export type TipoPoder = (typeof TIPOS)[number]['id']

export type Poder = {
  id: string
  nome: string
  tipo: TipoPoder
  livro: Livro
  pagina: number
  texto: string
  /** Pré-requisitos, um por item, no formato lido por `faltaNoPoder` (`personagem.ts`): "For 1", "Treinado em Luta"… */
  pre: string[]
  /** Concedidos: serve a devotos de qualquer um destes deuses. */
  deuses?: string[]
  /** De raça: "raca" ou "raca/opcao", com os ids de `racas.ts`. */
  racas?: string[]
  /** Pergunta da escolha que o poder pede. */
  pede?: string
  /** Respostas possíveis de `pede`; sem elas, o texto é livre. */
  opcoes?: string[]
  /** De classe: id da classe básica. */
  classe?: string
  /** De classe: só para a variante com este id. */
  so?: string
  /** De distinção: id dela. */
  distincao?: string
  /** Conta como poder da Tormenta, mesmo sendo de outro tipo. */
  tormenta?: boolean
  /** Pode ser escolhido mais de uma vez. */
  varias?: boolean
}

type Extra = Partial<Pick<Poder, 'pre' | 'deuses' | 'racas' | 'pede'>>
type Linha = [nome: string, pagina: number, texto: string, extra?: Extra]

const pre = (...p: string[]): Extra => ({ pre: p })
const lista = (tipo: TipoPoder, livro: Livro, linhas: Linha[]): Poder[] =>
  linhas.map(([nome, pagina, texto, extra]) => ({ id: idDe(nome), nome, tipo, livro, pagina, texto, pre: [], ...extra }))

const VARIAS = 'Escolhido mais de uma vez, separe por vírgula.'
const REPETIDA = 'Se aprender de novo, ela custa −1 PM.'
const magia = (nome: string) => `Aprende e pode lançar ${nome}. ${REPETIDA}`

// Combate ------------------------------------------------------------------------------------------------------

const COMBATE_BASE: Linha[] = [
  ['Acuidade com Arma', 124, 'Usa Destreza no lugar de Força, no ataque e no dano, com armas corpo a corpo leves e de arremesso.', pre('Des 1')],
  ['Arma Secundária Grande', 124, 'Usa Estilo de Duas Armas com duas armas de uma mão.', pre('Estilo de Duas Armas')],
  ['Arremesso Múltiplo', 124, 'Uma vez por rodada, 1 PM: arremessa outra arma no mesmo alvo.', pre('Des 1', 'Estilo de Arremesso')],
  ['Arremesso Potente', 124, 'Usa Força no lugar de Destreza no ataque com armas de arremesso. Ataque Poderoso vale com elas.', pre('For 1', 'Estilo de Arremesso')],
  ['Ataque com Escudo', 124, 'Uma vez por rodada, ao agredir de escudo, 1 PM por um ataque a mais com ele, sem perder a Defesa.', pre('Estilo de Arma e Escudo')],
  ['Ataque Pesado', 124, 'Com arma de duas mãos, 1 PM: se acertar, também tenta derrubar ou empurrar com o mesmo resultado.', pre('Estilo de Duas Mãos')],
  ['Ataque Poderoso', 124, 'Em ataques corpo a corpo, troca −2 no ataque por +5 no dano.', pre('For 1')],
  ['Ataque Preciso', 124, 'Com uma arma em uma mão e a outra vazia, +2 na margem de ameaça e +1 no multiplicador de crítico.', pre('Estilo de Uma Arma')],
  ['Bloqueio com Escudo', 124, 'Ao sofrer dano, 1 PM por redução de dano igual ao bônus do escudo na Defesa.', pre('Estilo de Arma e Escudo')],
  ['Carga de Cavalaria', 124, 'Investida montada causa +2d8 de dano e deixa continuar o movimento em linha reta.', pre('Ginete')],
  ['Combate Defensivo', 125, 'Ao agredir, troca −2 nos ataques por +5 na Defesa até o próximo turno.', pre('Int 1')],
  ['Derrubar Aprimorado', 125, '+2 para derrubar. Derrubou: 1 PM por um ataque a mais contra o alvo.', pre('Combate Defensivo')],
  ['Desarmar Aprimorado', 125, '+2 para desarmar. Desarmou: 1 PM para jogar a arma longe.', pre('Combate Defensivo')],
  ['Disparo Preciso', 125, 'Atira em quem está em combate corpo a corpo sem a penalidade de −5.', pre('Estilo de Disparo ou Estilo de Arremesso')],
  ['Disparo Rápido', 125, 'Ação completa: um disparo a mais, com −2 em todos os ataques até o próximo turno. A recarga da arma precisa ser ação livre.', pre('Des 1', 'Estilo de Disparo')],
  ['Empunhadura Poderosa', 125, 'Usar arma de uma categoria de tamanho maior dá só −2 no ataque.', pre('For 3')],
  ['Encouraçado', 125, 'De armadura pesada, +2 na Defesa, e mais 2 por poder que exija Encouraçado.', pre('Proficiência com armaduras pesadas')],
  ['Esquiva', 125, '+2 na Defesa e em Reflexos.', pre('Des 1')],
  ['Estilo de Arma e Escudo', 125, 'O bônus do seu escudo na Defesa aumenta em 2.', pre('Treinado em Luta', 'Proficiência com escudos')],
  ['Estilo de Arma Longa', 125, '+2 no ataque com armas alongadas, que passam a atingir também alvos adjacentes.', pre('For 1', 'Treinado em Luta')],
  ['Estilo de Arremesso', 125, 'Saca armas de arremesso como ação livre e causa +2 de dano com elas. Com Saque Rápido, também +2 no ataque.', pre('Treinado em Pontaria')],
  ['Estilo de Disparo', 125, 'Soma a Destreza no dano com armas de disparo.', pre('Treinado em Pontaria')],
  ['Estilo de Duas Armas', 125, 'Com duas armas, uma delas leve, ataca com as duas, com −2 em todos os ataques até o próximo turno.', pre('Des 2', 'Treinado em Luta')],
  ['Estilo de Duas Mãos', 128, '+5 no dano com arma corpo a corpo usada com as duas mãos (menos as leves).', pre('For 2', 'Treinado em Luta')],
  ['Estilo de Uma Arma', 128, 'Com uma arma em uma mão e a outra vazia, +2 na Defesa e no ataque com ela.', pre('Treinado em Luta')],
  ['Estilo Desarmado', 128, 'Ataque desarmado causa 1d6, letal ou não.', pre('Treinado em Luta')],
  ['Fanático', 128, 'Armadura pesada não reduz o deslocamento.', pre('12º nível', 'Encouraçado')],
  ['Finta Aprimorada', 128, '+2 para fintar, e finta com ação de movimento.', pre('Treinado em Enganação')],
  ['Foco em Arma', 128, `+2 no ataque com uma arma. ${VARIAS}`, { pre: ['Proficiência com a arma'], pede: 'Qual arma?' }],
  ['Ginete', 128, 'Dano não o derruba da montaria. Atira e lança magias montado sem penalidade.', pre('Treinado em Cavalgar')],
  ['Inexpugnável', 128, 'De armadura pesada, +2 em todas as resistências.', pre('Encouraçado', '6º nível')],
  ['Mira Apurada', 128, 'Ao mirar, +2 no ataque e na margem de ameaça à distância até o fim do turno.', pre('Sab 1', 'Disparo Preciso')],
  ['Piqueiro', 128, 'Uma vez por rodada, 1 PM para atacar com arma alongada quem entra no seu alcance. Contra investida, dois dados de dano a mais.', pre('Estilo de Arma Longa')],
  ['Presença Aterradora', 128, 'Ação padrão e 1 PM: assusta as criaturas que quiser em alcance curto.', pre('Treinado em Intimidação')],
  ['Proficiência', 129, `Armas marciais, armas de fogo, armaduras pesadas ou escudos. Quem já tem as marciais pode escolher as exóticas. ${VARIAS}`, { pede: 'Qual proficiência?' }],
  ['Quebrar Aprimorado', 129, '+2 para quebrar. Ao destruir uma arma, 1 PM por um ataque a mais contra o dono.', pre('Ataque Poderoso')],
  ['Reflexos de Combate', 129, 'Uma ação de movimento a mais no primeiro turno de cada combate.', pre('Des 1')],
  ['Saque Rápido', 129, '+2 em Iniciativa. Saca e guarda itens como ação livre, e recarrega armas de disparo uma categoria mais rápido.', pre('Treinado em Iniciativa')],
  ['Trespassar', 129, 'Ao derrubar um alvo a 0 PV no corpo a corpo, 1 PM por um ataque em outra criatura ao alcance.', pre('Ataque Poderoso')],
  ['Vitalidade', 129, '+1 PV por nível e +2 em Fortitude.', pre('Con 1')],
]

const COMBATE_HEROIS: Linha[] = [
  ['Arremesso Devastador', 78, 'Com arma de arremesso, 1 PM: se acertar, também tenta derrubar ou empurrar com o mesmo resultado.', pre('Arremesso Potente')],
  ['Ataque com o Cabo', 78, 'Uma vez por rodada, ao agredir com arma alongada, 1 PM por um ataque a mais com o cabo (1d6, impacto, x2).', pre('Estilo de Arma Longa')],
  ['Ataque em Arco', 78, '2 PM: o ataque corpo a corpo atinge até três criaturas adjacentes entre si. Contra um bando, 50% a mais de dano.', pre('Treinado em Luta', '4º nível')],
  ['Bravura Indômita', 78, 'Com dois ou mais inimigos adjacentes, +2 no ataque e na margem de ameaça.', pre('Treinado em Vontade')],
  ['Briga de Rua', 78, 'Uma vez por rodada, ao fintar, 1 PM: se vencer, faz um ataque desarmado com +2d6 de dano.', pre('Briga ou Estilo Desarmado')],
  ['Catafractário', 78, 'Montado e de armadura pesada, +1 na Defesa por nível de parceiro da montaria.', pre('Encouraçado', 'Ginete')],
  ['Chuva de Golpes', 78, 'Ao usar Estilo de Duas Armas, um ataque desarmado a mais.', pre('Briga ou Estilo Desarmado', 'Estilo de Duas Armas')],
  ['Contra-Ataque', 78, 'Uma vez por rodada, 2 PM para atacar no corpo a corpo quem errou um ataque em você.', pre('Combate Defensivo')],
  ['Coragem Aguerrida', 78, 'Com metade dos PV ou menos, +2 em perícias e na Defesa.', pre('Treinado em Vontade')],
  ['Corte Lacerante', 78, 'Com arma de corte, 2 PM: se acertar, +1d10 de dano e o alvo sangra.', pre('Treinado em Luta')],
  ['Defesa Armada', 78, 'Com arma corpo a corpo de duas mãos, +2 na Defesa e em Fortitude.', pre('Estilo de Duas Mãos')],
  ['Encastelado', 78, 'De armadura pesada, redução de dano 2, e mais 1 por outro poder que exija Encouraçado.', pre('Encouraçado', '5º nível')],
  ['Escudo Heroico', 79, 'Arremessa o escudo em alcance curto. Com 1 PM, ele volta para a mão ou ricocheteia em outro alvo, com −5 a cada novo ataque.', pre('Ataque com Escudo')],
  ['Estocada Pungente', 79, 'Com arma de perfuração, 2 PM: se acertar, o alvo tem −5 no dano por uma rodada.', pre('Treinado em Luta')],
  ['Estudar o Adversário', 79, 'O primeiro ataque que você erra na rodada dá +2 cumulativo contra aquele alvo até o fim da cena.', pre('Int 1')],
  ['Firula Inspiradora', 79, 'Ação de movimento e 1 PM: Atuação (CD 10) por +1 em perícias e na Defesa até o próximo turno, e mais 1 a cada 10 pontos acima.'],
  ['Matador de Monstros', 79, '+1d10 de dano em criaturas Grandes ou maiores, que perdem o bônus de tamanho nas manobras contra você.', pre('5º nível')],
  ['Mobilidade', 79, 'Ao andar 6 m ou mais, +2 no ataque e na Defesa até o próximo turno.', pre('Esquiva')],
  ['Na Mosca', 79, 'Em ataque à distância, 1 PM: se acertar, um dado de dano a mais.', pre('Estilo de Arremesso ou Estilo de Disparo')],
  ['Pancada Estonteante', 79, 'Com arma de impacto, 2 PM: se acertar, o alvo fica desprevenido por uma rodada.', pre('Treinado em Luta')],
  ['Precisão Letal', 79, '+1 na margem de ameaça dos seus ataques.', pre('11º nível')],
  ['Sanguinário', 79, 'Cada vez que causa 10 ou mais de dano, +1 cumulativo no dano até o fim da cena, no máximo a sua Força.'],
  ['Sentinela Implacável', 79, 'Uma vez por rodada, 2 PM para atirar em um inimigo que se move no alcance da sua arma carregada.', pre('Sab 1', 'Treinado em Iniciativa', 'Treinado em Percepção', 'Estilo de Disparo')],
  ['Sequência de Golpes', 79, 'Cada acerto corpo a corpo dá +1 cumulativo em ataque e dano contra o mesmo alvo no turno, no máximo a sua Força.'],
  ['Truque da Mão Lesta', 79, 'Uma vez por inimigo na cena: trocando a arma de mão, ele fica desprevenido no seu turno, e o dano sobe dois passos.', pre('Estilo de Uma Arma')],
]

// Destino ------------------------------------------------------------------------------------------------------

const DESTINO_BASE: Linha[] = [
  ['Acrobático', 129, 'Usa Destreza em Atletismo. Terreno difícil não o atrasa nem impede investidas.', pre('Des 2')],
  ['Ao Sabor do Destino', 129, 'Abre mão de itens mágicos (menos poções) e recebe bônus que crescem com o nível: perícia, Defesa, dano e atributo.', pre('6º nível')],
  ['Aparência Inofensiva', 130, 'Uma vez por cena, a primeira criatura inteligente que o atacar precisa passar em Vontade (CD Car) ou perde a ação.', pre('Car 1')],
  ['Atlético', 130, '+2 em Atletismo e +3 m de deslocamento.', pre('For 2')],
  ['Atraente', 130, '+2 em perícias de Carisma com quem possa se sentir atraído por você.', pre('Car 1')],
  ['Comandar', 130, 'Ação de movimento e 1 PM: aliados em alcance médio têm +1 em perícias até o fim da cena.', pre('Car 1')],
  ['Costas Largas', 130, '+5 espaços de carga e um item vestido a mais.', pre('Con 1', 'For 1')],
  ['Foco em Perícia', 130, `1 PM: rola dois dados e fica com o melhor em uma perícia (menos Luta e Pontaria). ${VARIAS}`, { pre: ['Treinado na perícia escolhida'], pede: 'Qual perícia?' }],
  ['Inventário Organizado', 130, 'Soma a Inteligência no limite de espaços. Itens de meio espaço ocupam 1/4.', pre('Int 1')],
  ['Investigador', 130, '+2 em Investigação e soma a Inteligência em Intuição.', pre('Int 1')],
  ['Lobo Solitário', 130, 'Sem aliado em alcance curto, +1 em perícias e na Defesa. Usa Cura em si mesmo sem penalidade.'],
  ['Medicina', 130, 'Ação completa e Cura (CD 15): recupera 1d6 PV, e mais 1d6 a cada 5 pontos acima. Uma vez por dia por criatura.', pre('Sab 1', 'Treinado em Cura')],
  ['Parceiro', 130, 'Um parceiro iniciante, animal ou humanoide, o acompanha. Se o perder, recebe outro na próxima aventura.', { pre: ['Treinado em Adestramento ou Diplomacia', '5º nível'], pede: 'Que parceiro?' }],
  ['Sentidos Aguçados', 130, '+2 em Percepção. Quem você não percebe não o deixa desprevenido, e rola de novo a chance de falha por camuflagem.', pre('Sab 1', 'Treinado em Percepção')],
  ['Sortudo', 131, '3 PM: rola um teste de novo.'],
  ['Surto Heroico', 131, 'Uma vez por rodada, 5 PM por uma ação padrão ou de movimento a mais.'],
  ['Torcida', 131, 'Com criaturas inteligentes torcendo por você em alcance médio, +2 em perícias e na Defesa.', pre('Car 1')],
  ['Treinamento em Perícia', 131, `Treinado em uma perícia: marque-a em Outras perícias. ${VARIAS}`, { pede: 'Qual perícia?' }],
  ['Venefício', 131, 'Usa venenos sem risco de se envenenar, com +2 na CD.', pre('Treinado em Ofício (alquimista)')],
  ['Vontade de Ferro', 131, '+1 PM a cada dois níveis e +2 em Vontade.', pre('Sab 1')],
]

const DESTINO_HEROIS: Linha[] = [
  ['Alma Livre', 80, 'Escolha uma classe: pode pegar um poder dela, como se tivesse o seu nível −4. O poder em si vem depois.', { pede: 'Qual classe?' }],
  ['Andarilho Urbano', 80, 'Em cidades, +2 na Defesa, em Enganação e em Investigação.'],
  ['Carícias Revigorantes', 80, '1 minuto e 2 PM: outra criatura recupera 2d4 PM. Uma vez por dia por criatura.', pre('Car 2', 'Sedução Lasciva')],
  ['Diligente', 80, 'Ação de movimento: +2 em um teste de perícia (menos ataque) até o fim do próximo turno.'],
  ['Foco em Habilidade', 80, `+2 na CD de uma habilidade (menos magias). ${VARIAS}`, { pede: 'Qual habilidade?' }],
  ['Grandão', 80, 'Conta como uma categoria de tamanho maior em Furtividade, manobras, espaço e alcance. +5 espaços de carga.', pre('Con 2')],
  ['Herói dos Sete Instrumentos', 80, '+1 nas perícias em que não é treinado. +2 no 7º nível e +3 no 15º.'],
  ['Impostor', 80, 'Uma vez por cena, 2 PM para usar Enganação no lugar de outra perícia.', pre('Car 3', 'Foco em Perícia (Enganação)')],
  ['Liderança Inspiradora', 80, 'Posiciona os capangas com ação padrão e, uma vez por rodada, os comanda como ação livre.', pre('Car 1')],
  ['Meditação Autoafirmativa', 80, 'Um dia de meditação e um teste de Carisma dão um benefício por uma semana (ataque, Defesa, resistências, perícia ou poder).', pre('Sab 1', 'Car 1', '5º nível')],
  ['Pose Assustadora', 80, '+2 em Intimidação. 1 PM para assustar com ação de movimento.', pre('Car 1', 'Treinado em Intimidação')],
  ['Sedução Lasciva', 82, 'Alguns minutos e 3 PM: Enganação contra a Vontade do alvo, que fica enfeitiçado por um dia.', pre('Car 1', 'Treinado em Enganação')],
  ['Ventriloquismo', 82, '1 PM: a sua voz parece vir de outro lugar por uma rodada.', pre('Treinado em Atuação', 'Treinado em Enganação')],
]

// Magia --------------------------------------------------------------------------------------------------------

const MAGIA_BASE: Linha[] = [
  ['Celebrar Ritual', 131, 'Lança magias como rituais: o dobro do limite de PM, em uma hora e com T$ 10 por PM.', pre('Magias', 'Treinado em Misticismo ou Religião', '8º nível')],
  ['Escrever Pergaminho', 131, 'Fabrica pergaminhos das magias que conhece com Ofício (escriba).', pre('Habilidade Magias', 'Treinado em Ofício (escriba)')],
  ['Foco em Magia', 131, `Uma magia custa −1 PM. ${VARIAS}`, { pre: ['Magias'], pede: 'Qual magia?' }],
  ['Magia Acelerada', 131, 'Aprimoramento (+4 PM): lança a magia como ação livre, uma vez por rodada.', pre('Magias de 2º círculo')],
  ['Magia Ampliada', 131, 'Aprimoramento (+2 PM): aumenta o alcance em um passo ou dobra a área.', pre('Magias')],
  ['Magia Discreta', 131, 'Aprimoramento (+2 PM): lança sem gestos nem fala. Quem quiser perceber faz Misticismo (CD 20).', pre('Magias')],
  ['Magia Ilimitada', 131, 'Soma o atributo-chave no limite de PM por magia.', pre('Magias')],
  ['Preparar Poção', 131, 'Fabrica poções das magias de 1º e 2º círculos que conhece com Ofício (alquimista).', pre('Habilidade Magias', 'Treinado em Ofício (alquimista)')],
]

const MAGIA_ATLAS: Linha[] = [
  ['Presente de Wynlla', 111, 'Os aprimoramentos de uma magia arcana de 1º círculo sua custam −1 PM no total. Em Wynlla, vale para todas as suas arcanas, e o desconto é o atributo-chave. Pela origem, só para nativos de Wynlla.', { pre: ['Magias arcanas'], pede: 'Qual magia?' }],
]

const MAGIA_HEROIS: Linha[] = [
  ['Barreira Mística', 82, 'Ao lançar uma magia, 1 PM por +4 na Defesa até o próximo turno.', pre('Magias')],
  ['Encantar Itens Menores', 82, 'Encanta itens mágicos menores com Misticismo ou Religião. Precisa já ter o item.', pre('Magias de 3º círculo', 'Treinado em Misticismo ou Religião')],
  ['Encantar Itens Médios', 82, 'Como Encantar Itens Menores, para itens médios.', pre('Magias de 4º círculo', 'Encantar Itens Menores')],
  ['Encantar Itens Maiores', 82, 'Como Encantar Itens Menores, para itens maiores.', pre('Magias de 5º círculo', 'Encantar Itens Médios')],
  ['Esoterismo', 82, '2 PM: canaliza a magia por dois itens esotéricos diferentes ao mesmo tempo.', pre('Magias de 2º círculo')],
  ['Especialização em Magia', 82, `+2 na CD de uma magia. ${VARIAS}`, { pre: ['Foco em Magia'], pede: 'Qual magia?' }],
  ['Estilo Esotérico', 82, 'Uma vez por rodada, ao agredir com um item esotérico na mão, 2 PM para lançar uma magia como ação livre.', pre('Magias', 'Treinado em Luta', 'Treinado em Misticismo', '5º nível')],
  ['Explosão Fulgente', 82, 'Aprimoramento (+1 PM) em magias de fogo: quem falha na resistência fica cego por uma rodada.', pre('Magias')],
  ['Gênese Elemental', 82, 'Aprimoramento (+3 PM): a magia cria capangas elementais até o fim da cena.', pre('Magias de 2º círculo')],
  ['Magia Dividida', 82, 'Aprimoramento (+2 PM): divide a área em duas, cada uma com metade do tamanho.', pre('Magias de 2º círculo')],
  ['Magia Suspensa', 82, 'Demora mais para lançar (ação completa, 2 ou 3 rodadas) e aumenta a CD em 1, 2 ou 5.', pre('Magias de 2º círculo')],
  ['Miasma Tóxico', 82, 'Aprimoramento (+1 PM) em magias de ácido: quem falha na resistência fica enjoado por uma rodada.', pre('Magias')],
  ['Prisão Gélida', 83, 'Aprimoramento (+1 PM) em magias de frio: quem falha na resistência fica enredado por uma rodada.', pre('Magias')],
  ['Trovão Retumbante', 83, 'Aprimoramento (+1 PM) em magias de eletricidade: quem falha na resistência fica surdo e caído.', pre('Magias')],
]

// Concedidos ---------------------------------------------------------------------------------------------------

/** Poder concedido: [nome, página, deuses separados por vírgula, texto, outros pré-requisitos]. */
type Concedido = [nome: string, pagina: number, deuses: string, texto: string, extra?: Extra]
const concedidos = (livro: Livro, linhas: Concedido[]) =>
  lista('concedido', livro, linhas.map(([nome, pagina, deuses, texto, extra]) => [nome, pagina, texto, { ...extra, deuses: deuses.split(', ') }]))

const CONCEDIDOS_BASE: Concedido[] = [
  ['Afinidade com a Tormenta', 132, 'Aharadak', '+10 em resistências contra a Tormenta e devotos de Aharadak. O primeiro poder da Tormenta não tira Carisma.'],
  ['Almejar o Impossível', 132, 'Thwor, Valkaria', 'Um 19 ou 20 no dado é sempre sucesso em perícias.'],
  ['Anfíbio', 132, 'Oceano', 'Respira embaixo d’água e nada com o seu deslocamento normal.'],
  ['Apostar com o Trapaceiro', 132, 'Hyninn', '1 PM em um teste de perícia: você e o mestre rolam, e você escolhe o seu dado ou o dele, sem ver.'],
  ['Armas da Ambição', 132, 'Valkaria', '+1 no ataque e na margem de ameaça com armas em que é proficiente.'],
  ['Arsenal das Profundezas', 132, 'Oceano', 'Com azagaias, lanças e tridentes, +2 de dano e +1 no multiplicador de crítico.'],
  ['Astúcia da Serpente', 132, 'Sszzaas', '+2 em Enganação, Furtividade e Intuição.'],
  ['Ataque Piedoso', 132, 'Lena, Thyatis', 'Causa dano não letal com armas corpo a corpo sem a penalidade de −5.'],
  ['Aura de Medo', 132, 'Kallyadranoch', '2 PM: até o fim da cena, inimigos a até 9 m precisam passar em Vontade (CD Car) ou ficam abalados.'],
  ['Aura de Paz', 132, 'Marah', '2 PM: até o fim da cena, inimigos a até 9 m precisam passar em Vontade (CD Car) para agir contra você, ou perdem a ação.'],
  ['Aura Restauradora', 132, 'Lena', 'Curas suas e dos aliados a até 9 m recuperam +1 PV por dado.'],
  ['Bênção do Mana', 132, 'Wynna', '+1 PM a cada nível ímpar.'],
  ['Carícia Sombria', 132, 'Tenebra', 'Ação padrão e 1 PM: toque de 2d6 de trevas (Fortitude reduz à metade), e você recupera metade do dano. Pode aprender Toque Vampírico.'],
  ['Centelha Mágica', 132, 'Wynna', 'Aprende uma magia de 1º círculo, arcana ou divina.', { pede: 'Qual magia?' }],
  ['Compreender os Ermos', 132, 'Allihanna', '+2 em Sobrevivência, e pode usar Sabedoria em Adestramento.'],
  ['Conhecimento Enciclopédico', 132, 'Tanna-Toh', 'Treinado em duas perícias de Inteligência: marque-as em Outras perícias.', { pede: 'Quais perícias?' }],
  ['Conjurar Arma', 132, 'Arsenal', '1 PM: invoca uma arma corpo a corpo ou de arremesso mágica, com +1 em ataque e dano, pela cena. Ou 20 munições.'],
  ['Coragem Total', 133, 'Arsenal, Khalmyr, Lin-Wu, Valkaria', 'Imune a medo, menos a fobias de raça.'],
  ['Cura Gentil', 133, 'Lena', 'Soma o Carisma nas suas curas mágicas.'],
  ['Curandeira Perfeita', 133, 'Lena', 'Sempre pode escolher 10 em Cura, sem precisar da maleta. Com ela, +2 (+5 se aprimorada).'],
  ['Dedo Verde', 133, 'Allihanna', magia('Controlar Plantas')],
  ['Descanso Natural', 133, 'Allihanna', 'Dormir ao relento conta como descanso confortável.'],
  ['Dom da Esperança', 133, 'Marah', 'Usa Sabedoria no lugar de Constituição nos PV. Imune a alquebrado, esmorecido e frustrado.'],
  ['Dom da Imortalidade', 133, 'Thyatis', 'Se morrer, volta à vida depois de 3d6 dias. Não combina com Dom da Ressurreição.', pre('Paladino')],
  ['Dom da Profecia', 133, 'Thyatis', `${magia('Augúrio')} Também pode gastar 2 PM por +2 em um teste.`],
  ['Dom da Ressurreição', 133, 'Thyatis', 'Ação completa e todos os PM: ressuscita quem morreu há menos de um ano, que perde 1 de Constituição. Uma vez por criatura.', pre('Clérigo')],
  ['Dom da Verdade', 133, 'Khalmyr', '2 PM: +5 em Intuição, e em Percepção contra Enganação e Furtividade, até o fim da cena.'],
  ['Escamas Dracônicas', 133, 'Kallyadranoch', '+2 na Defesa e em Fortitude.'],
  ['Escudo Mágico', 133, 'Wynna', 'Ao lançar uma magia, soma o círculo dela na Defesa até o próximo turno.'],
  ['Espada Justiceira', 133, 'Khalmyr', '1 PM: o dano da sua arma corpo a corpo de corte sobe um passo até o fim da cena.'],
  ['Espada Solar', 133, 'Azgher', '1 PM: a sua arma corpo a corpo de corte causa +1d6 de fogo até o fim da cena.'],
  ['Êxtase da Loucura', 133, 'Aharadak, Nimb', 'Quando alguém falha em Vontade contra a sua habilidade mágica, ganha 1 PM temporário, até a sua Sabedoria por cena.'],
  ['Familiar Ofídico', 133, 'Sszzaas', 'Um familiar cobra, fora do limite de parceiros.'],
  ['Farsa do Fingidor', 133, 'Hyninn', magia('Criar Ilusão')],
  ['Fé Guerreira', 133, 'Arsenal', 'Usa Sabedoria em Guerra. Em combate, 2 PM para usar Guerra no lugar de outra perícia (menos ataque).'],
  ['Forma de Macaco', 134, 'Hyninn', 'Ação completa e 2 PM: vira um macaco Minúsculo que escala. Acaba ao atacar, lançar magia ou sofrer dano.'],
  ['Fulgor Solar', 134, 'Azgher', 'Redução de frio e trevas 5. Ao ser atacado, 1 PM para ofuscar o atacante por uma rodada.'],
  ['Fúria Divina', 134, 'Thwor', '2 PM: até o fim da cena, +2 em ataques e no dano corpo a corpo, sem poder fazer nada que peça calma (Furtividade, magias).'],
  ['Golpista Divino', 134, 'Hyninn', '+2 em Enganação, Jogatina e Ladinagem.'],
  ['Habitante do Deserto', 134, 'Azgher', 'Redução de fogo 10. 1 PM para criar água para um odre.'],
  ['Inimigo de Tenebra', 134, 'Azgher', '+1d6 de dano contra mortos-vivos. As suas luzes alcançam o dobro.'],
  ['Kiai Divino', 134, 'Lin-Wu', 'Uma vez por rodada, 3 PM: se acertar no corpo a corpo, o dano é o máximo.'],
  ['Liberdade Divina', 134, 'Valkaria', '2 PM: imune a efeitos de movimento por uma rodada.'],
  ['Manto da Penumbra', 134, 'Tenebra', magia('Escuridão')],
  ['Mente Analítica', 134, 'Tanna-Toh', '+2 em Intuição, Investigação e Vontade.'],
  ['Mente Vazia', 134, 'Lin-Wu', '+2 em Iniciativa, Percepção e Vontade.'],
  ['Mestre dos Mares', 134, 'Oceano', `Fala com animais aquáticos. Aprende Acalmar Animal, só para eles. ${REPETIDA}`],
  ['Olhar Amedrontador', 134, 'Megalokk, Thwor', magia('Amedrontar')],
  ['Palavras de Bondade', 134, 'Marah', magia('Enfeitiçar')],
  ['Percepção Temporal', 134, 'Aharadak', '3 PM: até o fim da cena, soma a Sabedoria (no máximo o nível) em ataques, Defesa e Reflexos.'],
  ['Pesquisa Abençoada', 134, 'Tanna-Toh', 'Uma hora de pesquisa: refaz um teste de perícia de Inteligência ou Sabedoria. Bibliotecas dão +2 ou +5.'],
  ['Poder Oculto', 134, 'Nimb', 'Ação de movimento e 2 PM: +2 em Força, Destreza ou Constituição, no dado, até o fim da cena.'],
  ['Presas Primordiais', 135, 'Kallyadranoch, Megalokk', '1 PM: mordida (1d6) até o fim da cena. Ao agredir com outra arma, 1 PM por um ataque extra com ela.'],
  ['Presas Venenosas', 135, 'Sszzaas', 'Ação de movimento e 1 PM: envenena uma arma corpo a corpo, que tira 1d12 PV no próximo acerto.'],
  ['Rejeição Divina', 135, 'Aharadak', 'Resistência a magia divina +5.'],
  ['Reparar Injustiça', 135, 'Khalmyr', 'Uma vez por rodada, 2 PM: quem acertou você ou um aliado em alcance curto rola de novo e fica com o pior.'],
  ['Sangue de Ferro', 135, 'Arsenal', '3 PM: +2 no dano e redução de dano 5 até o fim da cena.'],
  ['Sangue Ofídico', 135, 'Sszzaas', 'Resistência a veneno +5, e +2 na CD dos seus venenos.'],
  ['Servos do Dragão', 135, 'Kallyadranoch', 'Ação completa e 2 PM: invoca 2d4+1 kobolds capangas até o fim da cena.'],
  ['Sopro do Mar', 135, 'Oceano', 'Ação padrão e 1 PM: cone de 6 m com 2d6 de frio (Reflexos reduz à metade). Pode aprender Sopro das Uivantes.'],
  ['Sorte dos Loucos', 135, 'Nimb', '1 PM: rola um teste de novo, quantas vezes quiser. Se falhar mesmo assim, perde 1d6 PM por uso.'],
  ['Talento Artístico', 135, 'Marah', '+2 em Acrobacia, Atuação e Diplomacia.'],
  ['Teurgista Místico', 135, 'Wynna', 'Em cada círculo, uma das magias que aprender pode ser do outro tipo (arcana ou divina).', pre('Habilidade Magias')],
  ['Tradição de Lin-Wu', 135, 'Lin-Wu', 'Katana conta como arma simples. Com armas marciais, +1 na margem de ameaça com ela.'],
  ['Transmissão da Loucura', 135, 'Nimb', `Pode lançar Sussurros Insanos (CD Car). ${REPETIDA}`],
  ['Tropas Duyshidakk', 135, 'Thwor', 'Ação completa e 2 PM: invoca 1d4+1 goblinoides capangas até o fim da cena.'],
  ['Urro Divino', 136, 'Megalokk', '1 PM: soma a Constituição (no mínimo +1) no dano de um ataque ou magia.'],
  ['Visão nas Trevas', 136, 'Tenebra', 'Enxerga em qualquer escuridão, mesmo mágica.'],
  ['Voz da Civilização', 136, 'Tanna-Toh', 'Sempre sob efeito de Compreensão.'],
  ['Voz da Natureza', 136, 'Allihanna', `Fala com animais. Aprende Acalmar Animal, só para eles. ${REPETIDA}`],
  ['Voz dos Monstros', 136, 'Megalokk', 'Fala as línguas dos monstros inteligentes e se comunica com os que não são.'],
  ['Zumbificar', 136, 'Tenebra', 'Ação completa e 3 PM: um cadáver vira parceiro iniciante por um dia. Pode ser sacrificado para cortar um dano pela metade.'],
]

const CONCEDIDOS_DEUSES: Concedido[] = [
  ['Liberdade Irrestrita', 231, 'Gwendolynn', '+2 para não ser agarrado e contra efeitos mentais, de medo, de metamorfose e de movimento, com uma segunda chance se falhar. Preso mesmo assim, tenta de novo a cada turno, com mais +2 por vez.'],
  ['Guardei para Você', 233, 'Mauziell', 'Ação de movimento e 1 PM: um aliado em alcance curto recebe uma lembrança. Pode ser +1d4 em uma perícia ou um item comum que some no fim da cena. Uma por aliado.'],
  ['Incentivador da Economia', 233, 'Tibar', 'Para cada T$ 50 vezes o seu nível que gastar na aventura, +1 PM até ela acabar.'],
  ['Abraço da Fênix', 42, 'Thyatis', 'Imune a fogo. Fogo mágico cura metade do dano que causaria.'],
  ['Adaga Noturna', 42, 'Tenebra', '1 PM: a sua arma de perfuração causa +1d6 de frio até o fim da cena.'],
  ['A Ferramenta Certa', 42, 'Hyninn', '1 PM: faz aparecer uma ferramenta ou equipamento de até T$ 400, até o fim da cena.'],
  ['Alimentar-se do Pavor', 42, 'Kallyadranoch, Megalokk', 'Quando alguém com medo morre em alcance curto, ganha PV temporários iguais ao dobro do ND.'],
  ['Alma de Mudança', 42, 'Thwor, Valkaria', 'No começo da aventura, troca poderes seus por outros, até a sua Sabedoria.'],
  ['Andarilho Carregado', 42, 'Valkaria', 'A mochila de aventureiro não conta como item vestido e deixa usar Sabedoria no limite de carga.'],
  ['Armadilha Divina', 42, 'Hyninn', 'Um poder de Armadilha do caçador (livro base, p. 50), que dispensa materiais.', { pede: 'Qual armadilha?' }],
  ['Armadura de Ossos', 42, 'Tenebra', 'Ação de movimento e 2 PM: até o fim da cena, +2 na Defesa e em Intimidação, e redução de corte, frio e trevas 5.'],
  ['Armas da Destruição', 42, 'Arsenal', '+1 no dano e no multiplicador de crítico com armas em que é proficiente.'],
  ['Armas da Selvageria', 42, 'Megalokk', '+2 no dano com armas naturais, que recebem Abençoar Arma e Armamento da Natureza todas de uma vez.'],
  ['Aventureiro Inquieto', 42, 'Valkaria', 'Uma vez por busca, refaz um teste. Em recompensas e castigos sorteados, rola dois dados e escolhe.'],
  ['Baforada Dracônica', 42, 'Kallyadranoch', 'Uma vez por rodada, PM até a Constituição: 1d10 de dano do seu elemento por PM em uma criatura em alcance curto (Reflexos reduz à metade).', { pede: 'Qual elemento?' }],
  ['Barreira de Coral', 42, 'Oceano', 'Ação de movimento e 3 PM: +5 na Defesa, e quem o ataca no corpo a corpo sofre 1d6 + Constituição, até o fim da cena.'],
  ['Belo Presente', 42, 'Wynna', 'Uma vez por cena, ação padrão e Religião: lança uma magia que viu nesta aventura.'],
  ['Biblioteca Divina', 43, 'Tanna-Toh', 'Uma perícia treinada, e mais uma a cada patamar: marque em Outras perícias.', { pede: 'Quais perícias?' }],
  ['Cancioneiro da Esperança', 43, 'Marah', 'Ação padrão e 2 PM: criaturas em alcance curto, até o seu Carisma, têm +2 em testes (menos ataque) e +3 m de deslocamento.'],
  ['Cerimonialista Divino', 43, 'Lin-Wu', 'Uma vez por dia, uma hora de cerimônia dá a 1 + Carisma criaturas dados de +1d6 para gastar em testes.'],
  ['Chamado Monstruoso', 43, 'Megalokk', magia('Conjurar Monstro')],
  ['Companheiro Celeste', 43, 'Lena, Marah', 'Um luminar o acompanha como parceiro iniciante.'],
  ['Companheiro Silvestre', 43, 'Allihanna', 'Um espírito da natureza o acompanha como parceiro perseguidor iniciante (ou um bogum, do Ameaças de Arton).'],
  ['Convicção Ambiciosa', 44, 'Valkaria', 'Em desvantagem na luta, +2 em perícias. Contra inimigo de ND igual ou maior que o seu nível, uma ação padrão a mais no primeiro turno.'],
  ['Corromper Equipamento', 44, 'Aharadak', '2 PM: uma arma, escudo ou esotérico na sua mão conta como de matéria vermelha até o fim da cena.'],
  ['Curar o Espírito', 44, 'Lena', 'Ação completa e Carisma (CD 10): uma criatura recupera 1d4+1 PM. Uma vez por dia por criatura.'],
  ['Discurso Conciliador', 44, 'Marah', 'Em Diplomacia para mudar atitude, rola dois dados e usa o melhor ou os dois.'],
  ['Dom da Furtividade', 44, 'Hyninn', 'Soma a Sabedoria em Furtividade. Lançar magia dá só −10 para se esconder depois.'],
  ['Dom da Vontade', 44, 'Khalmyr', '+2 em Vontade. Uma vez por cena, passar em Vontade contra um inimigo dá 1d4 PM temporários.'],
  ['Dom dos Segredos', 44, 'Sszzaas', 'Ação padrão, 2 PM e Carisma: aprende uma magia de 1º círculo até o fim da cena.'],
  ['Égide dos Mares', 44, 'Oceano', 'Um espírito das águas o acompanha como parceiro guardião iniciante.'],
  ['Espalhar a Corrupção', 44, 'Aharadak', 'Um dia e Religião (CD 20): as pessoas de uma aldeia ou bairro ficam mais hostis entre si por uma semana.'],
  ['Espírito Animal', 44, 'Allihanna', 'Ação de movimento e 2 PM: 10 PV temporários, uma arma natural (1d6) e não pode ser flanqueado, até o fim da cena.'],
  ['Espírito do Conhecimento', 44, 'Tanna-Toh', 'Ação padrão e 2 PM: um espírito voador Minúsculo percebe por você e serve de origem para as suas magias.'],
  ['Estouro da Trobada', 44, 'Allihanna', 'Ação completa e 2 PM: uma manada passa por cima dos inimigos, com 3d6 de impacto e queda (Fortitude reduz).'],
  ['Exaltar Honra', 45, 'Lin-Wu', '2 PM: aura de 9 m com +5 em Diplomacia e Nobreza para os honrados e −5 em perícias desonradas para todos.', pre('Abençoado ou Devoto Fiel')],
  ['Expurgar a Derrota', 45, 'Arsenal', 'Com 0 PM, paga custos com PV (3 PV por PM), que só voltam com descanso.'],
  ['Familiar Elemental', 45, 'Wynna', 'Um espírito arcano o acompanha como familiar com as habilidades de um adepto iniciante.'],
  ['Ferramentas da Guerra', 45, 'Arsenal', 'Uma vez por dia, abençoa itens até a sua Sabedoria (T$ 10 cada): armas com +2 de dano, armaduras e escudos com redução 2.'],
  ['Golpe Semântico', 45, 'Tanna-Toh', 'Usa Conhecimento no lugar de Diplomacia e Intimidação.'],
  ['Golpe Tempestuoso', 45, 'Oceano', 'Ao acertar no corpo a corpo, 2 PM: empurra o alvo 3 m e o deixa desprevenido por uma rodada.'],
  ['Imolação Sagrada', 45, 'Azgher, Thyatis', 'Ação padrão e 1 PM: enquanto sustentar, +1d6 de fogo nos ataques corpo a corpo.'],
  ['Júbilo na Dor', 45, 'Aharadak', 'Causar ou sofrer dano dá redução de dano 1 cumulativa, até a sua Sabedoria.'],
  ['Jurista Divino', 45, 'Khalmyr, Lin-Wu', 'Pode usar Sabedoria em Nobreza, e Nobreza no lugar de Diplomacia e Intimidação.'],
  ['Magia Caótica', 45, 'Nimb', '+2 PM: a CD da magia usa 1d20 no lugar de 10.'],
  ['Magia Piedosa', 45, 'Lena, Thyatis', 'As suas magias podem causar dano não letal.'],
  ['Magia Venenosa', 45, 'Sszzaas', '+1 PM em magias com resistência de Fortitude: quem falha perde mais 1d12 PV por veneno (1d6 se passar).'],
  ['Manto Ardiloso', 45, 'Sszzaas', `Aprende Disfarce Ilusório (CD Car), que dá +10 na primeira Diplomacia para mudar atitude. ${REPETIDA}`],
  ['Mar Revolto', 45, 'Oceano', '1 PM: aura de 6 m em que quem você quiser precisa passar em Acrobacia (CD Sab) para não cair.'],
  ['Mediador da Tempestade', 46, 'Aharadak', 'Fala com lefeu inteligentes. +5 em Diplomacia e Intuição com eles e com devotos de Aharadak.'],
  ['Mestre de Si', 46, 'Lin-Wu', 'Passa sozinho no primeiro teste de Vontade contra um inimigo em cada cena.'],
  ['Mordida de Víbora', 46, 'Sszzaas', 'Mordida (1d6) que guarda até 2 doses de veneno. Ao agredir com outra arma, 1 PM por um ataque extra com ela.'],
  ['Navegador Sagrado', 46, 'Oceano', 'Pode usar Sabedoria em Pilotagem. Em embarcações, magias divinas custam −2 PM.'],
  ['Nimb', 46, 'Nimb', 'Ação padrão e 2 PM: sorteia uma área e um efeito em duas colunas de d6.'],
  ['O Dobro ou Nada', 46, 'Hyninn, Nimb', 'Paga o dobro dos PM de uma habilidade (menos magias) por +5 na CD. Se alguém passar, você fica alquebrado.'],
  ['O Futuro que Vier Disso', 46, 'Thwor', 'Soma um dado (d4 a d20) em um teste, e o mestre ganha um igual para usar contra você.'],
  ['O Sol que nos Aquece', 46, 'Allihanna, Azgher', 'Ação padrão e 2 PM: luz do sol em 6 m. Magias de fogo, luz e plantas custam −1 PM, e mortos-vivos ficam vulneráveis.'],
  ['Palavra de Poder', 46, 'Tanna-Toh', magia('Comando')],
  ['Passo Sombrio', 46, 'Tenebra', 'Uma vez por rodada, 2 PM: teleporta-se em alcance curto. Entre sombras, −1 PM.'],
  ['Perceber Farsas', 46, 'Tanna-Toh', '+5 em Intuição e imune a ilusões.'],
  ['Pilar de Heredrimm', 46, 'Khalmyr', '2 PM: +2 na Defesa e redução de dano 5, com metade do deslocamento, até o fim da cena.'],
  ['Poder do Vínculo', 46, 'Wynna', 'Ação de movimento e PM até o seu círculo: a próxima magia de quem tocar custa esse tanto a menos.'],
  ['Poder sem Limites', 47, 'Kallyadranoch', 'A CD e o limite de PM das suas habilidades (menos magias) aumentam no valor do seu patamar.'],
  ['Proeminência Solar', 47, 'Azgher', '+1 PM em magias de fogo: quem falha na resistência fica em chamas e lento.'],
  ['Quebrar Encanto', 47, 'Khalmyr', '+2 para quebrar. Com 2 PM, o acerto também dissipa magia no item e no portador.'],
  ['Redirecionar Destino', 47, 'Thyatis', 'Guarda um d20 por dia. Uma vez por rodada, 3 PM para trocar o dado de alguém em alcance curto pelo guardado.'],
  ['Remorso do Belicista', 47, 'Marah', 'Uma vez por rodada, ao sofrer dano, 1 PM: o inimigo tem −2 cumulativo em ataque e dano até o fim da cena.'],
  ['Resplendor Divino', 47, 'Azgher', '2 PM: luz do sol em 9 m até o fim da cena, que desfaz a camuflagem por escuridão.'],
  ['Saque Celestial', 47, 'Lin-Wu', '1 PM: saca ou guarda uma arma como ação livre. Atacar ao sacar dá +2 no ataque e dois passos de dano.'],
  ['Só os Loucos Sabem', 47, 'Nimb', 'Sorteia duas perícias e fica treinado nelas (+3 se já for): marque em Outras perícias. 3 PM por dia para sortear de novo.', { pede: 'Quais perícias saíram?' }],
  ['Sorvo de Mana', 47, 'Wynna', 'Ao falhar na resistência contra a magia de um inimigo, recupera PM iguais ao círculo dela.'],
  ['Temor Arcano', 47, 'Kallyadranoch', 'Quando um inimigo com medo falha contra a sua magia, ganha 1 PM temporário, até o seu nível por cena.'],
  ['Terror Profundo', 47, 'Kallyadranoch, Megalokk, Thwor', '+2 em Intimidação e na CD dos seus efeitos de medo.'],
  ['Toque de Não Vida', 47, 'Tenebra', 'Ação de movimento e 2 PM: 2d12 PV temporários para você ou alguém adjacente, com camuflagem leve enquanto durarem.'],
  ['Transbordar Cura', 47, 'Lena', 'A cura que passa do máximo vira PV temporários, até o dobro do nível do alvo.'],
  ['Trilha Desimpedida', 47, 'Allihanna', magia('Caminhos da Natureza')],
  ['Ushultt', 47, 'Thwor', 'Escolha um aliado: perto um do outro, os dois têm +2 em ataque e dano (+3 se ele também for duyshidakk).', { pede: 'Qual aliado?' }],
  ['Vitória a Qualquer Custo', 47, 'Arsenal', '2 PM: refaz um ataque, uma resistência ou Guerra. Cada novo uso no mesmo teste custa +1 PM.'],
]

// Tormenta -----------------------------------------------------------------------------------------------------

const A_CADA_DOIS = 'a cada dois outros poderes da Tormenta'

const TORMENTA_BASE: Linha[] = [
  ['Anatomia Insana', 136, `25% de chance de ignorar o dano a mais de crítico ou ataque furtivo, e mais 25% ${A_CADA_DOIS}.`],
  ['Antenas', 136, `+1 em Iniciativa, Percepção e Vontade, e mais 1 ${A_CADA_DOIS}.`],
  ['Armamento Aberrante', 136, `Ação de movimento e 1 PM: produz uma arma orgânica pela cena. O dano sobe um passo ${A_CADA_DOIS}.`, pre('1 poder da Tormenta')],
  ['Articulações Flexíveis', 136, `+1 em Acrobacia, Furtividade e Reflexos, e mais 1 ${A_CADA_DOIS}.`],
  ['Asas Insetoides', 136, '1 PM: voo de 9 m até o fim do turno, e mais 1,5 m por outro poder da Tormenta.', pre('4 poderes da Tormenta')],
  ['Carapaça', 136, `+1 na Defesa, e mais 1 ${A_CADA_DOIS}.`],
  ['Corpo Aberrante', 136, 'O dano desarmado sobe um passo, e mais um a cada quatro outros poderes da Tormenta.', pre('1 poder da Tormenta')],
  ['Cuspir Enxame', 136, 'Ação completa e 2 PM: um enxame que causa 2d6 de ácido por rodada onde estiver. Mais poderes da Tormenta aumentam o dano.'],
  ['Dentes Afiados', 137, 'Mordida (1d4, corte). Ao agredir com outra arma, 1 PM por um ataque extra com ela.'],
  ['Desprezar a Realidade', 137, `2 PM: até o próximo turno, ignora terreno difícil e efeitos contra você têm 20% de falha, e mais 5% ${A_CADA_DOIS}.`, pre('4 poderes da Tormenta')],
  ['Empunhadura Rubra', 137, `1 PM: +1 em Luta até o fim da cena, e mais 1 ${A_CADA_DOIS}.`],
  ['Fome de Mana', 137, 'Passar na resistência contra a habilidade mágica de um inimigo dá 1 PM temporário, até o número dos seus poderes da Tormenta por cena.'],
  ['Larva Explosiva', 137, 'Quem morre depois da sua mordida explode, com 4d4 de ácido nos adjacentes.', pre('Dentes Afiados')],
  ['Legião Aberrante', 137, `Passa por qualquer fresta e tem +1 contra manobras e efeitos que miram você, e mais 1 ${A_CADA_DOIS}.`, pre('Anatomia Insana', '3 poderes da Tormenta')],
  ['Mãos Membranosas', 137, `+1 em Atletismo, Fortitude e para agarrar, e mais 1 ${A_CADA_DOIS}.`],
  ['Membros Estendidos', 137, '+1,5 m de alcance no corpo a corpo, e mais 1,5 m a cada quatro outros poderes da Tormenta.'],
  ['Membros Extras', 137, 'Duas patas insetoides (1d4). Ao agredir com outra arma, 2 PM por um ataque extra com cada uma.', pre('4 poderes da Tormenta')],
  ['Mente Aberrante', 137, `+1 contra efeitos mentais, e quem o obriga a testar Vontade sofre 1d6 psíquico. Os dois aumentam ${A_CADA_DOIS}.`],
  ['Olhos Vermelhos', 137, `Visão no escuro e +1 em Intimidação, e mais 1 ${A_CADA_DOIS}.`],
  ['Pele Corrompida', 137, `Redução 2 contra ácido, eletricidade, fogo, frio, luz e trevas, e mais 2 ${A_CADA_DOIS}.`],
  ['Sangue Ácido', 137, 'Quem o fere no corpo a corpo sofre 1 de ácido por poder da Tormenta que você tem.'],
  ['Visco Rubro', 137, `1 PM: +1 no dano corpo a corpo até o fim da cena, e mais 1 ${A_CADA_DOIS}.`],
]

const TORMENTA_HEROIS: Linha[] = [
  ['Bolsões Insanos', 83, '+2 espaços de carga dentro do corpo, e mais 1 por outro poder da Tormenta. +5 em Ladinagem para esconder itens ali.'],
  ['Carapaça Corrompida', 83, `Redução de dano 1, e mais 1 ${A_CADA_DOIS}.`, pre('Carapaça')],
  ['Repulsivo', 83, 'O primeiro ataque de cada inimigo contra você na cena tem penalidade igual ao total dos seus poderes da Tormenta.', pre('Car −1 ou menor')],
  ['Secreção Cicatrizante', 83, 'Ação padrão e 2 PM: cura 2d6+2 em você ou em alguém adjacente, que fica enjoado por uma rodada (Fortitude evita).'],
  ['Simetria Radial', 83, 'Não pode ser flanqueado nem ficar caído, e tem +5 contra agarrar.', pre('4 poderes da Tormenta')],
  ['Tempo Místico', 83, 'Uma vez por rodada, 2 PM e 1d6, 1d8 ou 1d12 PV: lança a magia um, dois ou três passos mais rápido.', pre('2 poderes da Tormenta')],
]

// Raça ---------------------------------------------------------------------------------------------------------

/** Raças dos poderes de raça que não estão em `racas.ts`. */
export const OUTRAS_RACAS: Record<string, string> = { naidora: 'Naidora' }

type DeRaca = [nome: string, pagina: number, racas: string, texto: string, extra?: Extra]
const deRaca = (livro: Livro, linhas: DeRaca[]) =>
  lista('raca', livro, linhas.map(([nome, pagina, racas, texto, extra]) => [nome, pagina, texto, { ...extra, ...(racas ? { racas: racas.split(', ') } : {}) }]))

const DUAS_CABECAS = 'gnoll, kaijin, lefou, orc, trog'
const QUATRO_BRACOS = 'kaijin, lefou, nagah, orc, trog'
const ARMA_NATURAL = 'Arma natural da raça'

const RACA_HEROIS: DeRaca[] = [
  ['Ajudante Nato', 84, 'qareen', 'As suas ajudas dão +1 a mais, e flanquear com você dá +3 aos aliados.'],
  ['Amo', 84, 'qareen', 'Escolha um personagem: Desejos a pedido dele custa −2 PM. Se ele estiver em perigo por perto, −2 em perícias.', { pede: 'Quem é o seu amo?' }],
  ['Arma Amada', 84, 'anao, hobgoblin', 'Com uma arma, +2 no dano e +5 contra desarmar e quebrar.', { pede: 'Qual arma?' }],
  ['Arma Natural Aprimorada', 84, '', `O dano de uma arma natural da sua raça sobe um passo, com +1 na margem de ameaça. ${VARIAS}`, { pre: [ARMA_NATURAL], pede: 'Qual arma natural?' }],
  ['Arma Natural Hábil', 84, '', 'O ataque extra com uma arma natural da sua raça não custa mais 1 PM. Continua uma vez por rodada.', { pre: [ARMA_NATURAL], pede: 'Qual arma natural?' }],
  ['Arquearia Élfica', 84, 'elfo', 'Todos os arcos são armas simples para você, com +2 no dano.'],
  ['Arsenal de Lisandra', 84, 'dahllan', `Aprende Armamento da Natureza. ${REPETIDA} Armadura de Allihanna dá mais +1 na Defesa por patamar.`],
  ['Asas de Aço', 84, 'harpia, kallyanach, pteros, suraggel', '+2 na Defesa, e as asas servem de arma natural (2d4, impacto), com ataque extra por 1 PM.', pre('Ter asas')],
  ['Asas Extraplanares', 84, 'suraggel', '1 PM por rodada: voo de 12 m, vulnerável enquanto voa.'],
  ['Atração pela Pólvora', 84, 'anao, goblin, hobgoblin, kliren', 'Com armas de fogo, +1 no ataque e +2 no dano. Bombas causam +1 por dado.', pre('Treinado em Ofício (alquimista)')],
  ['Camuflagem Mimética', 86, 'sereia, trog', 'Ação de movimento e 2 PM: até o fim da cena, de +2 a +10 em Furtividade, conforme o que estiver vestindo.'],
  ['Canto da Sereia', 86, 'sereia', '+2 em Atuação. As magias de Canção dos Mares alcançam um passo a mais e têm +2 na CD.'],
  ['Cascos Poderosos', 86, 'centauro, minotauro, satiro', '1 PM: ataque desarmado com os cascos, com um dado de dano a mais, sempre letal.'],
  ['Chassi Gracioso', 86, 'golem, golem-desperto', '+2 em Diplomacia, e o Chassi deixa de dar penalidade de armadura.'],
  ['Citadino', 86, 'humano, hynne, kliren, meio-elfo', '+2 em perícias de Carisma, menos Adestramento.'],
  ['Comandar Aprimorado', 86, 'humano', 'Ao usar Comandar, +2 PM por mais +1 no bônus.', pre('Car 2', 'Comandar')],
  ['Conforto do Aço', 86, 'anao', 'Armaduras não lhe dão penalidade, e as pesadas dão mais +2 na Defesa.'],
  ['Constrição Atroz', 86, 'dahllan', 'Ação de movimento e 1 PM: gavinhas enredam os inimigos em alcance curto a cada turno (Reflexos evita).'],
  ['Coração de Pedra', 86, 'anao, medusa', '+1 PV por nível e imune a petrificação.'],
  ['Coro Sibilante', 86, 'medusa', '1 PM: +2 em perícias de Carisma até o fim da cena.'],
  ['Crescimento Feérico', 86, 'duende, silfide', 'Ação de movimento e 1 PM: cresce uma categoria de tamanho e ganha +1 em Força. Do 5º nível em diante, 3 PM por duas categorias e +2.'],
  ['Criança da Luz', 86, 'suraggel/aggelus', 'O bônus da raça em Diplomacia e Intuição vira +5. Redução de eletricidade e frio 5.'],
  ['Criança das Trevas', 86, 'suraggel/sulfure', 'O bônus da raça em Enganação e Furtividade vira +5. Redução de fogo e trevas 5.'],
  ['Devoção Iluminada', 86, '', '+2 em Vontade, perde a sensibilidade a luz e não fica mais ofuscado.', pre('Sensibilidade a luz da raça', 'Devoto de um deus de energia positiva')],
  ['Duas Cabeças', 87, DUAS_CABECAS, '1 PM em Vontade: rola dois dados e fica com o melhor. Quem tem mordida ganha outra.'],
  ['Dupla Conjuração', 87, DUAS_CABECAS, 'Uma vez por rodada, ao lançar magia com ação padrão, 5 PM para lançar outra.', pre('Des 2', 'Magias', 'Dupla Inteligência')],
  ['Dupla Inteligência', 87, DUAS_CABECAS, '2 PM em testes de Inteligência: rola dois dados e fica com o melhor.', pre('Int 2', 'Duas Cabeças')],
  ['Dupla Prontidão', 87, DUAS_CABECAS, '+2 em Percepção. Nunca fica desprevenido nem pode ser flanqueado.', pre('Sab 2', 'Duas Cabeças')],
  ['Duro como Aço', 87, 'anao', 'De armadura pesada, pode somar a Constituição na Defesa, no lugar da Destreza.', pre('11º nível')],
  ['Entre as Pernas', 87, 'goblin, hynne, kobolds', 'Ocupa o espaço de criaturas duas categorias maiores. Ali, ataques contra você têm 25% de chance de acertá-las.', pre('Treinado em Acrobacia')],
  ['Escapada Criativa', 87, 'goblin, meio-elfo', '2 PM: soma a Inteligência em uma resistência.'],
  ['Esgrima Élfica', 87, 'elfo', '+1 no ataque com espadas, e todas elas são ágeis para você.'],
  ['Estilo Clássico', 87, 'humano', 'Com espada e escudo, +2 no dano e na Defesa.'],
  ['Estirpe Arcana', 87, 'elfo, eiradaan, nagah/femea', '+2 PM por patamar e +2 em Misticismo.'],
  ['Exaltação do Rejeitado', 87, 'kaijin, lefou', 'Ao lançar magia divina, soma o círculo dela nas resistências até o próximo turno.', pre('Magias divinas')],
  ['Explosão Óssea', 87, 'osteon', 'Ao sofrer dano, 2 PM para cortá-lo pela metade, mas fica fraco até recolher os ossos.'],
  ['Falatório Criativo', 87, 'goblin', 'Escolha uma perícia de Carisma: ela pode usar Inteligência.', { pede: 'Qual perícia?' }],
  ['Familiar de Elemento', 88, 'qareen/agua, qareen/ar, qareen/fogo, qareen/terra', 'O seu familiar vira elemental: imune ao seu elemento, e +1 PM para aprimoramentos nas magias dele.', pre('Ter um familiar')],
  ['Familiar de Luz', 88, 'suraggel/aggelus, qareen/luz', 'O seu familiar vira celestial: imune a luz, e +1 PM para aprimoramentos nas magias de luz.', pre('Ter um familiar')],
  ['Familiar de Trevas', 88, 'suraggel/sulfure, qareen/trevas', 'O seu familiar vira abissal: imune a trevas, e +1 PM para aprimoramentos nas magias de trevas.', pre('Ter um familiar')],
  ['Faro Aprimorado', 88, 'minotauro, moreau/lobo', '+2 em Intuição, Investigação e Percepção, +5 para rastrear, e percebe criaturas em alcance curto.'],
  ['Fragrância de Rosas', 88, 'dahllan, duende', '+2 em Diplomacia. Ação padrão e 2 PM: criaturas em alcance curto ficam pasmas por uma rodada (Fortitude evita).'],
  ['Fúria Aterrorizante', 88, 'galokk, ogro', 'Ao entrar em fúria, inimigos em alcance curto ficam abalados (Vontade reduz).', pre('Fúria ou Fúria Divina')],
  ['Fúria Natural', 88, '', 'Em fúria, o dano das suas armas naturais sobe um passo, com +1 na margem de ameaça.', pre('Fúria', ARMA_NATURAL)],
  ['Gavinhas', 88, 'dahllan', 'Com Armadura de Allihanna, duas gavinhas (1d4, alcance de 3 m) dão ataques extras por 1 PM cada.', pre('5º nível')],
  ['Ginete de Javali', 88, 'anao', 'Um javali doherita iniciante como montaria, com +2 em Adestramento e Cavalgar com ele.'],
  ['Glamour', 88, 'duende, eiradaan, silfide', 'Três magias de 1º círculo lançadas como ilusão (Carisma), que podem falhar e se esgotar na cena.', { pede: 'Quais magias?' }],
  ['Glamour Maior', 89, 'duende, eiradaan, silfide', 'Mais três magias de glamour, de 1º ou 2º círculo.', { pre: ['Glamour', '5º nível'], pede: 'Quais magias?' }],
  ['Golpe dos Titãs', 89, 'galokk', 'Força dos Titãs também vale quando o dado sai um ponto abaixo do máximo.'],
  ['Golpe no Joelho', 89, 'goblin, hynne, kobolds', 'No espaço de uma criatura maior, o dano contra ela sobe um passo, com +2 na margem de ameaça.', pre('Entre as Pernas')],
  ['Grande Marca de Wynna', 89, 'qareen', 'Mais uma magia de 1º círculo pela tatuagem (Carisma), e aprimora as duas como um feiticeiro do seu nível.', { pede: 'Qual magia?' }],
  ['Herança Erudita', 89, 'eiradaan, elfo, kallyanach', 'Escolha uma perícia de Inteligência e some também o Carisma nela.', { pede: 'Qual perícia?' }],
  ['Lógica Gnômica', 89, 'kliren', 'Uma vez por cena, 3 PM para usar Inteligência em qualquer perícia (menos ataque).'],
  ['Magia Ofídica', 89, 'medusa, moreau/serpente, nagah', 'Os seus venenos têm +1 na CD e +1 por dado para cada círculo de magia que você lança.', pre('Magias')],
  ['Manipulação Esquelética', 89, 'osteon', 'Ação de movimento e 1 PM: +1,5 m de alcance, +3 m de deslocamento ou virar uma pilha de ossos (+5 em Furtividade).'],
  ['Marrada Poderosa', 89, 'minotauro, satiro', 'Investida com os chifres causa um passo a mais de dano, e 1 PM dá outro ataque.'],
  ['Meditação Mística', 89, 'eiradaan, elfo', 'Uma vez por dia, 1d4 minutos de transe recuperam PM iguais ao nível.', pre('Sab 1', 'Treinado em Vontade')],
  ['Olhar Petrificante', 89, 'medusa', 'Ação padrão e 3 PM: uma criatura em alcance curto fica lenta e, na segunda falha, vira pedra (Fortitude evita).', pre('9º nível')],
  ['Ossos Afiados', 90, 'osteon', '+2 em Intimidação, e no dano desarmado e com armas naturais.'],
  ['Pirata Oceânico', 90, 'sereia', 'Mestre do Tridente vale também para arpões, com +2 no ataque, e todas essas armas são ágeis.'],
  ['Programação de Combate', 90, 'golem, golem-desperto', 'Ação de movimento e 3 PM: enquanto sustentar, rola dois dados nos ataques e fica com o melhor.'],
  ['Programação Holística', 90, 'golem, golem-desperto', 'Ação completa e 2 PM: treinado em uma perícia até o fim do dia. Um 1 em 1d4 o sobrecarrega.'],
  ['Protetor Eterno', 90, 'minotauro', 'Com um aliado adjacente, segue consciente com 0 PV ou menos.', pre('Protetor Táurico')],
  ['Protetor Táurico', 90, 'minotauro', 'Carrega um aliado, que fica com cobertura leve, e metade dos ataques contra ele vem para você.'],
  ['Quadridestria', 90, QUATRO_BRACOS, 'Uma vez por rodada, com Estilo de Duas Armas, 2 PM para atacar com todas as armas nas mãos.', pre('Estilo de Duas Armas', 'Quatro Braços', '5º nível')],
  ['Quatro Braços', 91, QUATRO_BRACOS, 'Um par de braços a mais: empunha até quatro objetos, sem ações extras.'],
  ['Saliva Corrosiva', 91, 'trog', 'Mordida causa +1d6 de ácido. Ação de movimento para passar o ácido a uma arma.'],
  ['Sangue Mágico', 91, 'eiradaan, qareen, silfide', 'Uma vez por dia, ganha PM até a Constituição e perde 1d4 PV por PM.'],
  ['Saraivada Florestal', 91, 'dahllan', 'Com Armadura de Allihanna, ação de movimento e 2 PM: cone de 9 m com 2d8+2 de corte (Reflexos reduz à metade).'],
  ['Soco Foguete', 91, 'golem, golem-desperto', '1 PM: o ataque corpo a corpo com o punho atinge em alcance curto.'],
  ['Tradição de Ayrelynn', 91, 'anao', 'Proficiente com armas de fogo, e pode usar Sabedoria no ataque com elas.'],
  ['Tradição Perdida', 91, '', 'Troca o atributo que soma no PM de uma classe com Magias, com limite. O PM calculado acima não muda: ajuste você.', { pre: ['Não ser humano', 'Habilidade Magias'], pede: 'Qual atributo e classe?' }],
  ['Tradição Perdida Aprimorada', 91, '', 'O atributo de Tradição Perdida passa a ser também o das magias dessa classe.', pre('Tradição Perdida')],
  ['Valentia Nata', 91, 'hynne', 'Imune a medo e +5 em Iniciativa.'],
  ['Veneno Aprimorado', 91, 'medusa', 'O veneno de Natureza Venenosa passa a tirar 2d12 PV.', pre('Con 1')],
  ['Vigilância Élfica', 91, 'elfo, meio-elfo, naidora', 'Uma ação de movimento a mais no primeiro turno de cada combate.'],
  ['Vitalidade das Fadas', 91, 'dahllan, duende, satiro, silfide', 'Soma o Carisma nos PV iniciais e em Fortitude, e +1 PV por nível a partir do 2º.'],
]

// Grupo --------------------------------------------------------------------------------------------------------

const GRUPO_HEROIS: Linha[] = [
  ['Abrir a Guarda', 92, 'Quando um de vocês agarra ou derruba um inimigo, os outros em alcance curto podem atacá-lo por 2 PM.', pre('Treinado em Luta ou Pontaria')],
  ['Ajuda do Amador', 92, 'Ação padrão e uma perícia que caiba: o bônus da ajuda vai para os ataques dos aliados contra um inimigo.'],
  ['Apontar Fraqueza', 92, 'Quando um de vocês faz um crítico, os outros podem pagar 2 PM: se acertarem o mesmo alvo, também é crítico.'],
  ['Barragem de Golpes', 92, 'Cada dano que um causa dá aos outros +1 cumulativo no dano contra o mesmo alvo, no máximo o nível.'],
  ['Bode Expiatório', 93, 'Assume a culpa quando a atitude de alguém piora com um de vocês.'],
  ['Bote Coletivo', 93, 'Soma o número de aliados com este poder em Iniciativa e, na primeira rodada, em perícias e na CD.', pre('Treinado em Iniciativa')],
  ['Conforto Familiar', 93, 'Dormindo perto, cada um começa o dia com 3 PV e 1 PM temporários por patamar para cada aliado com este poder.'],
  ['Conselhos Salvadores', 93, '2 PM: resiste com o valor de perícia de um aliado em alcance curto.'],
  ['Corrente de Corpos', 94, 'Uma vez por rodada, entrega um item da mão a um aliado como ação livre.'],
  ['Defesa do Mártir', 94, 'Uma vez por rodada, 2 PM para sofrer o dano no lugar de um aliado em alcance curto.'],
  ['Dinheiro Atrai Dinheiro', 94, 'Cada um com este poder soma 5% nas rolagens de tesouro do grupo.'],
  ['Escudo Vivo', 94, 'Em dano de área, 2 PM para sofrer sozinho o dano dos aliados em alcance curto.'],
  ['Espírito de União', 94, 'Se todos do grupo tiverem, 2 PM de cada um juntam os PV num total só até o fim da cena.', pre('Exército de Um Grupo Só', 'Outro poder de grupo')],
  ['Exército de Um Grupo Só', 95, 'Ação padrão e 2 PM de cada um: formam um bando em que só um ataca, com +2 por aliado e metade do dano mesmo errando.', pre('Treinado em Guerra')],
  ['Magia Comunitária', 95, 'Uma vez por rodada, paga de novo uma magia de um alvo para que ela afete também cada aliado.'],
  ['Mão Amiga', 95, 'Em ações de mais de uma semana, cada aliado que ajuda conta uma semana.'],
  ['Parede de Escudos', 95, 'Ação de movimento, com escudos e lado a lado: +5 na Defesa e redução de dano 5.'],
  ['Presença Luminosa', 95, '2 PM de cada um: até o fim da cena, todos usam o maior valor do grupo em cada perícia de Carisma.'],
  ['Saúde Coletiva', 95, 'As suas curas em aliados com este poder recuperam +2 por dado.'],
  ['Uma Mão Lava a Outra', 95, 'Fora de combate, 1 PM para refazer um teste de perícia, tantas vezes por cena quantos tiverem este poder.', pre('Mão Amiga')],
]

/** Bênçãos Vampíricas (p. 162) e o poder de raça da salamandra. */
const RACA_BESTIARIO: DeRaca[] = [
  ['Alma da Fornalha', 151, 'salamandra', 'Imune a fogo. Calor Natural pode custar +2 PM para causar +2d6.', pre('7º nível')],
  ['Cura Acelerada', 162, 'vampiro', 'Uma vez por turno, 1 PM recupera 5 PV, ou 10 PV a partir do 11º nível.'],
  ['Dominação Vampírica', 162, 'vampiro', 'Ação completa e 3 PM: um humanoide em alcance curto fica confuso, enfeitiçado ou fascinado, ou esquece a última hora. Vontade evita.', pre('Presença Majestosa')],
  ['Drenar Sangue', 162, 'vampiro', 'Ação padrão contra quem está agarrando: 2d6 de dano por patamar, e recupera o mesmo em PV.'],
  ['Forma de Lobo', 162, 'vampiro', 'Ação padrão e 3 PM: vira um lobo, como a Forma Selvagem Feroz, com +3m de deslocamento e mordida de 1d6.'],
  ['Forma de Morcego', 162, 'vampiro', 'Ação padrão e 3 PM: vira um morcego Minúsculo com voo de 12m. Acaba se atacar, lançar magia ou sofrer dano.'],
  ['Garras', 162, 'vampiro', 'Duas armas naturais (1d6 cada, corte). Uma vez por rodada, 1 PM por um ataque extra com uma garra livre. Servem de arma secundária.'],
  ['Manto das Sombras', 162, 'vampiro', `Lança Invisibilidade só em si. ${REPETIDA}`, pre('5º nível')],
  ['Passo Vampírico', 162, 'vampiro', '+3m de deslocamento, e escala na mesma velocidade.'],
  ['Predador Sorrateiro', 162, 'vampiro', '+5 em Furtividade, sem penalidade de armadura nela.'],
  ['Presença Majestosa', 162, 'vampiro', 'Recebe Presença Aristocrática, do nobre. Se já tem, ela custa −1 PM e a CD sobe 2.'],
  ['Resiliência Sombria', 162, 'vampiro', 'Redução de dano 5, menos contra luz.', pre('Presença Majestosa', '5º nível')],
]

// Ameaças e Bestiário ------------------------------------------------------------------------------------------

/** Gerais fora dos capítulos de poderes: junto das criaturas a que se referem. */
const COMBATE_AMEACAS: Linha[] = [
  ['Combate Montado', 223, 'Montado, +2 no ataque e no dano com armas.', pre('Ginete')],
  ['Resistência Montada', 223, '2 PM ao fazer uma resistência montado: usa Cavalgar no lugar dela. Se passar no que reduziria o dano à metade, não sofre nada.', pre('Combate Montado')],
]
const DESTINO_AMEACAS: Linha[] = [
  ['Adestrar Montaria', 223, '+2 em Adestramento. A sua montaria iniciante vira veterana, ou ganha também os benefícios de outro tipo de parceiro iniciante.', pre('Treinado em Adestramento', '7º nível')],
  ['Coração de Dragão', 67, '+2 PV e +2 PM. Um dragão jovem que seja seu parceiro conta como um só no limite.', pre('Car 2', '3º nível')],
  ['Dois Como Um', 223, 'Montado, 2 PM para rolar dois dados e usar o melhor em Atletismo, Cavalgar, Iniciativa, Luta, Percepção, Pontaria ou Reflexos.', pre('Ginete')],
]
const DESTINO_BESTIARIO: Linha[] = [
  ['Controlar Licantropia', 111, 'Rola dois dados para resistir à transformação. Ação completa e 3 PM: assume a forma de propósito e fica no controle.', pre('Saber que contraiu licantropia')],
]

const HEROIS = 'Heróis de Arton'
const AMEACAS = 'Ameaças de Arton'
const BESTIARIO = 'Bestiário de Arton'
const alfabetica = (l: Poder[]) => l.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

export const PODERES: Poder[] = [
  ...alfabetica([...lista('combate', 'Livro base', COMBATE_BASE), ...lista('combate', HEROIS, COMBATE_HEROIS), ...lista('combate', AMEACAS, COMBATE_AMEACAS)]),
  ...alfabetica([...lista('destino', 'Livro base', DESTINO_BASE), ...lista('destino', HEROIS, DESTINO_HEROIS), ...lista('destino', AMEACAS, DESTINO_AMEACAS), ...lista('destino', BESTIARIO, DESTINO_BESTIARIO)]),
  ...alfabetica([...lista('magia', 'Livro base', MAGIA_BASE), ...lista('magia', HEROIS, MAGIA_HEROIS), ...lista('magia', 'Atlas de Arton', MAGIA_ATLAS)]),
  ...alfabetica([...concedidos('Livro base', CONCEDIDOS_BASE), ...concedidos('Deuses de Arton', CONCEDIDOS_DEUSES)]),
  ...alfabetica([...lista('tormenta', 'Livro base', TORMENTA_BASE), ...lista('tormenta', HEROIS, TORMENTA_HEROIS)]),
  ...alfabetica([...deRaca(HEROIS, RACA_HEROIS), ...deRaca(BESTIARIO, RACA_BESTIARIO)]),
  ...lista('grupo', HEROIS, GRUPO_HEROIS),
  ...PODERES_CLASSE,
  ...DISTINCOES.flatMap((d) => d.poderes.map((p): Poder => ({ ...p, tipo: 'distincao', distincao: d.id, livro: d.livro }))),
]

const POR_ID = new Map(PODERES.map((p) => [p.id, p]))
export const poderDe = (id: string | undefined): Poder | undefined => (id ? POR_ID.get(id) : undefined)

/**
 * O que a ficha guarda (`sheet.poderes`). `nota`: a resposta de `pede`; `vezes`: quantas, se mais de uma;
 * `atributos`: onde foi cada Aumento de Atributo.
 */
export type PoderEscolhido = { id: string; nota?: string; vezes?: number; atributos?: Partial<Record<AtributoId, number>> }

export const ehAumento = (id: string) => id.endsWith('/aumento-de-atributo')

/** Quantos poderes a escolha gasta. */
export const quantasVezes = (p: PoderEscolhido) =>
  ehAumento(p.id) ? Object.values(p.atributos ?? {}).reduce((s, n) => s + n, 0) : (p.vezes ?? 1)

/** O poder é da raça, em qualquer opção dela. O meio-elfo conta como elfo (Heróis de Arton, p. 14). */
export const ehDaRaca = (p: Poder, raca: string) => Boolean(p.racas?.some((r) => r.split('/')[0] === raca || (raca === 'meio-elfo' && r === 'elfo')))
