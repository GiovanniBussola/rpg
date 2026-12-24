import type { Treino } from './classes'
import { idDe, type Livro } from './livros'

/**
 * Origens de Tormenta20 para a criação de personagem.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam os `id`; mudar o nome de uma origem ou de um poder único perde a escolha de quem já foi criado.
 */

export type Origem = {
  id: string
  nome: string
  livro: Livro
  pagina: number
  itens: string
  /** Livro base: escolhe `quantos` entre perícias e poderes. Heróis de Arton: recebe tudo. */
  quantos: number
  pericias: Treino[]
  /** Poderes gerais da lista de benefícios (nomes de `poderes.ts`). */
  poderes: string[]
  /** Poder à escolha que a origem oferece (ele é marcado depois, na lista de poderes gerais). */
  aberto?: string
  /** Poder ou benefício exclusivo da origem. */
  unico: { nome: string; texto: string }
  /** O único vem sempre, sem gastar escolha. */
  unicoFixo?: boolean
}

type Base = [nome: string, pagina: number, pericias: Treino[], poderes: string[], unico: [string, string], itens: string, aberto?: string]

const COMBATE = 'Um poder de combate à escolha'

const BASE: Base[] = [
  ['Acólito', 85, ['cura', 'religiao', 'vontade'], ['Medicina', 'Vontade de Ferro'], ['Membro da Igreja', 'Hospedagem e informação em templos do seu deus, para você e os aliados.'], 'Símbolo sagrado, traje de sacerdote.'],
  ['Amigo dos Animais', 85, ['adestramento', 'cavalgar'], [], ['Amigo Especial', '+5 em Adestramento com animais. Um bicho de estimação dá +2 em uma perícia (menos Luta e Pontaria), fora do limite de parceiros.'], 'Cão de caça, cavalo, pônei ou trobo.'],
  ['Aristocrata', 86, ['diplomacia', 'enganacao', 'nobreza'], ['Comandar'], ['Sangue Azul', 'Influência política: a guarda pega leve, nobres recebem você em audiência.'], 'Joia de família de T$ 300, traje da corte.'],
  ['Artesão', 86, ['oficio', 'vontade'], ['Sortudo'], ['Frutos do Trabalho', 'No começo da aventura, até 5 itens gerais que saiba fabricar, somando T$ 50 (T$ 100, 300 e 500 nos patamares seguintes).'], 'Instrumentos de ofício, um item de até T$ 50 que saiba fabricar.'],
  ['Artista', 86, ['atuacao', 'enganacao'], ['Atraente', 'Sortudo', 'Torcida'], ['Dom Artístico', '+2 em Atuação e o dobro de tibares em apresentações.'], 'Estojo de disfarces ou instrumento musical.'],
  ['Assistente de Laboratório', 87, ['oficio:alquimista', 'misticismo'], ['Venefício'], ['Esse Cheiro…', '+2 em Fortitude e percebe que há itens alquímicos em alcance curto.'], 'Instrumentos de alquimista.', 'Um poder da Tormenta à escolha'],
  ['Batedor', 88, ['furtividade', 'percepcao', 'sobrevivencia'], ['Estilo de Disparo', 'Sentidos Aguçados'], ['À Prova de Tudo', 'Clima ruim e terreno difícil natural não atrapalham deslocamento nem Sobrevivência.'], 'Barraca, equipamento de viagem, uma arma simples ou marcial à distância.'],
  ['Capanga', 88, ['luta', 'intimidacao'], [], ['Confissão', 'Interroga com Intimidação, sem custo e em um minuto.'], 'Adereço da gangue (+1 em Intimidação), uma arma simples corpo a corpo.', COMBATE],
  ['Charlatão', 88, ['enganacao', 'jogatina'], ['Aparência Inofensiva', 'Sortudo'], ['Alpinista Social', 'Usa Enganação no lugar de Diplomacia.'], 'Estojo de disfarces, joia falsa que parece valer T$ 100.'],
  ['Circense', 89, ['acrobacia', 'atuacao', 'reflexos'], ['Acrobático', 'Torcida'], ['Truque de Mágica', 'Faz os truques de Explosão de Chamas, Hipnotismo e Queda Suave, sem ser magia.'], 'Três bolas de malabarismo (+1 em Atuação).'],
  ['Criminoso', 89, ['enganacao', 'furtividade', 'ladinagem'], ['Venefício'], ['Punguista', 'Ganha o sustento com Ladinagem em um dia, com o dobro do dinheiro. Falhar traz problemas com a lei.'], 'Estojo de disfarces ou gazua.'],
  ['Curandeiro', 89, ['cura', 'vontade'], ['Medicina', 'Venefício'], ['Médico de Campo', 'Soma a Sabedoria na cura de habilidades e itens mundanos.'], 'Dois bálsamos restauradores, maleta de medicamentos.'],
  ['Eremita', 89, ['misticismo', 'religiao', 'sobrevivencia'], ['Lobo Solitário'], ['Busca Interior', 'Diante de um mistério, 1 PM e um tempo de meditação rendem uma dica do mestre.'], 'Barraca, equipamento de viagem.'],
  ['Escravo', 89, ['atletismo', 'fortitude', 'furtividade'], ['Vitalidade'], ['Desejo de Liberdade', '+5 contra agarrar e efeitos de movimento.'], 'Algemas, uma ferramenta pesada (como uma maça).'],
  ['Estudioso', 90, ['conhecimento', 'guerra', 'misticismo'], ['Aparência Inofensiva'], ['Palpite Fundamentado', '2 PM: usa Conhecimento no lugar de uma perícia de Inteligência ou Sabedoria.'], 'Coleção de livros (+1 em Conhecimento, Guerra, Misticismo ou Nobreza).'],
  ['Fazendeiro', 90, ['adestramento', 'cavalgar', 'oficio:fazendeiro', 'sobrevivencia'], ['Ginete'], ['Água no Feijão', 'Cozinha para cinco pessoas sem a penalidade de −5 nem ingredientes a mais.'], 'Carroça, ferramenta agrícola (como uma lança), 10 rações de viagem, um animal não combativo.'],
  ['Forasteiro', 90, ['cavalgar', 'pilotagem', 'sobrevivencia'], ['Lobo Solitário'], ['Cultura Exótica', '1 PM: testa uma perícia que exige treinamento sem ser treinado.'], 'Equipamento de viagem, instrumento musical exótico (+1 em uma perícia de Carisma), traje estrangeiro.'],
  ['Gladiador', 90, ['atuacao', 'luta'], ['Atraente', 'Torcida'], ['Pão e Circo', 'Causa dano não letal sem a penalidade de −5.'], 'Uma arma marcial ou exótica, um presente sem valor de um admirador.', COMBATE],
  ['Guarda', 91, ['investigacao', 'luta', 'percepcao'], ['Investigador'], ['Detetive', '1 PM: usa Investigação no lugar de Percepção e Intuição até o fim da cena.'], 'Apito, insígnia da milícia, uma arma marcial.', COMBATE],
  ['Herdeiro', 91, ['misticismo', 'nobreza', 'oficio'], ['Comandar'], ['Herança', 'Um item de até T$ 1.000. Pode ser escolhido duas vezes, por um de até T$ 2.000.'], 'Um símbolo da sua herança, pelo qual pode ser reconhecido.'],
  ['Herói Camponês', 91, ['adestramento', 'oficio'], ['Sortudo', 'Surto Heroico', 'Torcida'], ['Coração Heroico', '+3 PM, e mais 3 nos níveis 5, 11 e 17.'], 'Instrumentos de ofício ou uma arma simples, traje de plebeu.'],
  ['Marujo', 92, ['atletismo', 'jogatina', 'pilotagem'], ['Acrobático'], ['Passagem de Navio', 'Transporte por mar para você e os aliados, pago com trabalho (um teste de perícia).'], 'T$ 2d6, corda.'],
  ['Mateiro', 92, ['atletismo', 'furtividade', 'sobrevivencia'], ['Lobo Solitário', 'Sentidos Aguçados'], ['Vendedor de Carcaças', 'Extrai recursos de criaturas em um minuto, com +5 no teste.'], 'Arco curto, barraca, equipamento de viagem, 20 flechas.'],
  ['Membro de Guilda', 92, ['diplomacia', 'enganacao', 'misticismo', 'oficio'], ['Foco em Perícia'], ['Rede de Contatos', 'Interroga com Diplomacia, sem custo e em um minuto.'], 'Gazua ou instrumentos de ofício.'],
  ['Mercador', 93, ['diplomacia', 'intuicao', 'oficio'], ['Proficiência', 'Sortudo'], ['Negociação', 'Vende itens 10% mais caro.'], 'Carroça, trobo, mercadorias no valor de T$ 100.'],
  ['Minerador', 93, ['atletismo', 'fortitude', 'oficio:minerador'], ['Ataque Poderoso', 'Sentidos Aguçados'], ['Escavador', 'Proficiente em picaretas, com +1 de dano. Terreno difícil de masmorra e subterrâneo não o atrasa.'], 'Gemas no valor de T$ 100, picareta.'],
  ['Nômade', 93, ['cavalgar', 'pilotagem', 'sobrevivencia'], ['Lobo Solitário', 'Sentidos Aguçados'], ['Mochileiro', '+5 espaços de carga.'], 'Bordão, equipamento de viagem.'],
  ['Pivete', 93, ['furtividade', 'iniciativa', 'ladinagem'], ['Acrobático', 'Aparência Inofensiva'], ['Quebra-galho', 'Em cidades, compra itens mundanos comuns pela metade do preço, sem poder revender.'], 'Gazua, traje de plebeu, um animal urbano.'],
  ['Refugiado', 93, ['fortitude', 'reflexos', 'vontade'], ['Vontade de Ferro'], ['Estoico', 'Descansa sempre como se a condição fosse uma categoria melhor.'], 'Um item estrangeiro de até T$ 100.'],
  ['Seguidor', 94, ['adestramento', 'oficio'], ['Proficiência', 'Surto Heroico'], ['Antigo Mestre', 'Uma vez por aventura, o seu antigo mestre ajuda por uma cena, como parceiro mestre.'], 'Um item de até T$ 100 dado pelo seu mestre.'],
  ['Selvagem', 94, ['percepcao', 'reflexos', 'sobrevivencia'], ['Lobo Solitário', 'Vitalidade'], ['Vida Rústica', 'Come de tudo sem passar mal, e a recuperação ao descansar nunca fica abaixo do seu nível.'], 'Uma arma simples, um pequeno animal de estimação.'],
  ['Soldado', 94, ['fortitude', 'guerra', 'luta', 'pontaria'], [], ['Influência Militar', 'Hospedagem e informação onde houver bases militares, para você e os aliados.'], 'Uma arma marcial, uniforme e insígnia do seu exército.', COMBATE],
  ['Taverneiro', 94, ['diplomacia', 'jogatina', 'oficio:cozinheiro'], ['Proficiência', 'Vitalidade'], ['Gororoba', 'Prepara um prato especial a mais sem a penalidade de −5.'], 'Rolo de macarrão ou martelo de carne (como uma clava), panela, avental, caneca e pano sujo.'],
  ['Trabalhador', 95, ['atletismo', 'fortitude'], ['Atlético'], ['Esforçado', '+2 em testes estendidos de perícia, também em perigos complexos.'], 'Uma ferramenta pesada (como uma maça ou lança).'],
]

/** [nome, página, treinos, benefício, itens]. Tudo é recebido, sem escolha entre itens da lista. */
type Heroi = [nome: string, pagina: number, treinos: Treino[], beneficio: string, itens: string]

const HEROIS: Heroi[] = [
  ['Bacharel', 46, ['conhecimento', 'diplomacia', 'nobreza'], 'Uma vez por cena, muda a atitude de alguém com Diplomacia como ação livre.', 'Tabardo de Khalmyr, uma coleção de livros.'],
  ['Boticário', 47, ['cura', 'oficio:alquimista'], 'Fabrica poções de duas fórmulas de 1º círculo, como quem tem Alquimista Iniciado.', 'Bálsamo restaurador, instrumentos de alquimista, maleta de medicamentos.'],
  ['Caçador de Ratos', 47, ['furtividade', 'investigacao', 'sobrevivencia'], '+2 em perícias contra criaturas duas categorias de tamanho menores que você (no mínimo Minúsculas).', 'Clava, um gato (parceiro perseguidor iniciante), T$ 50.'],
  ['Cão de Briga', 48, [], 'Na primeira vez em que agride em cada cena, faz um ataque a mais.', 'Manoplas ou uma arma marcial.'],
  ['Carcereiro', 48, [], '+2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação.', 'Algemas, lampião, uma arma de até T$ 500.'],
  ['Carpinteiro de Guilda', 48, ['oficio:artesão'], 'Redução de corte 2, e as suas armas de corte ignoram 5 de redução de dano.', 'Instrumentos de carpinteiro, uma arma de corte.'],
  ['Catador da Catástrofe', 48, ['fortitude', 'percepcao'], 'No começo da aventura, Percepção (CD 15 + metade do nível) para achar um tesouro do seu ND.', 'Dois equipamentos de aventura de até T$ 150 cada.'],
  ['Chef Hynne', 48, ['oficio:cozinheiro'], 'O benefício dos seus pratos especiais dura um dia a mais.', 'Cutelo (como uma foice), instrumentos de cozinheiro aprimorados.'],
  ['Cirurgião-Barbeiro', 49, ['cura', 'oficio:barbeiro'], 'Ação completa e 2 PM: remove uma condição de alguém adjacente, que perde 1d6 PV.', 'Dente falso, instrumentos de barbeiro, maleta de medicamentos.'],
  ['Citadino Abastado', 49, ['nobreza', 'oficio'], 'Em cidade grande, paga T$ 10 x nível para aprender um poder de combate, de destino ou da sua classe, usado por uma cena na aventura.', 'Arma, armadura, ferramenta ou vestuário de até T$ 500.'],
  ['Cocheiro', 49, ['adestramento', 'pilotagem'], 'Conduzindo um veículo, você e ele têm +2 na Defesa e em resistências.', 'Cavalo ou trobo, carroça.'],
  ['Construtor', 49, ['fortitude', 'oficio:pedreiro'], '2 PM: você ou um aliado ignora 5 da redução de dano de um alvo em alcance curto por uma cena.', 'Instrumentos de pedreiro ou uma ferramenta pesada (como uma maça ou lança).'],
  ['Contrabandista', 50, ['enganacao', 'ladinagem'], '+5 em Ladinagem para ocultar itens em si ou em veículos, e +2 espaços de carga.', 'Uma arma de fogo ou 10 doses de veneno, até T$ 500 no total.'],
  ['Coureiro', 50, ['fortitude', 'oficio:coureiro'], '10 minutos e T$ 10: uma armadura de couro ganha +1 na Defesa e perde 2 de penalidade por um dia.', 'Faca de corte (como uma adaga), instrumentos de coureiro, T$ 100 em itens alquímicos.'],
  ['Escriba', 50, ['conhecimento', 'oficio:escriba'], 'Recebe o poder de bardo Lendas e Histórias (livro base, p. 45).', 'Instrumentos de escriba, organizador de pergaminhos, uma coleção de livros.'],
  ['Espião', 50, ['enganacao', 'ladinagem'], 'Escolha uma perícia sua (menos Luta e Pontaria): ela pode usar Carisma.', 'Estojo de disfarces, gazua, luneta, três doses de cosmético.'],
  ['Ferreiro Militar', 51, ['oficio:armeiro'], '+2 no dano com martelos e marretas.', 'Instrumentos de armeiro, martelo leve.'],
  ['Freira', 51, ['cura'], '1 PM: +1d4 no bônus de uma ajuda, ou mais um dado em um efeito de cura.', 'Maleta de medicamentos, manto eclesiástico, símbolo sagrado.'],
  ['Goradista', 51, ['oficio:cozinheiro'], 'Com T$ 10 a mais, o prato especial leva gorad e dá também 2 PM temporários por patamar.', 'Instrumentos de cozinheiro, T$ 36 em ingredientes para gorad quente.'],
  ['Insciente', 51, ['sobrevivencia'], 'Resistência a magia +5.', 'Uma arma simples ou ferramenta de até T$ 100.'],
  ['Interrogador', 51, ['intimidacao', 'investigacao'], '+1 na margem de ameaça contra criaturas feridas.', 'Itens que somam T$ 100, de antigos interrogados.'],
  ['Ladrão de Túmulos', 52, ['ladinagem', 'sobrevivencia'], '+2 na Defesa e em perícias contra mortos-vivos, e redução de trevas 5.', 'Pá (como uma lança), pé de cabra.'],
  ['Menestrel', 52, ['atuacao'], 'Recebe uma Música de bardo: Balada Fascinante, Canção Assustadora ou Melodia Curativa.', 'Um instrumento musical de até T$ 35.'],
  ['Mensageiro', 52, [], '+3 m de deslocamento e +2 em testes de resistência.', 'Cavalo com sela, mochila de aventureiro, traje de viajante.'],
  ['Náufrago', 52, [], '+5 PV e +2 PM. Uma vez por cena, 2 PM por um treinamento, uma proficiência ou o uso de uma ferramenta no lugar de outra.', 'Arco curto, 20 flechas, uma bola com cara pintada e nome.'],
  ['Padeiro', 52, ['oficio:cozinheiro'], '+1 no dano com armas de impacto, e usa Ofício (cozinheiro) no lugar de Atletismo.', 'Instrumentos de cozinheiro, rolo de massa (como uma clava).'],
  ['Pedinte', 53, [], '+2 em Enganação e Furtividade. Com alimento, preparado ou poção, rola o efeito duas vezes ou divide com um aliado adjacente.', 'Andrajos, um bálsamo restaurador e uma essência de mana.'],
  ['Pescador', 53, ['oficio:pescador', 'sobrevivencia'], '+2 em Iniciativa e nos testes de ações preparadas.', 'Bolsa de minhocas, instrumentos de pescador.'],
  ['Servo', 53, ['diplomacia', 'oficio:serviçal'], '+2 em Diplomacia e Enganação com quem tem posição acima da sua, e usa Ofício (serviçal) no lugar de Nobreza.', 'Balde e vassoura (como um bordão), tabardo do patrono.'],
  ['Suporte de Tropas', 53, [], 'As suas ajudas dão +2 a mais, e flanquear com você dá +4 no ataque.', 'Equipamento de viagem, instrumentos de ofício, maleta de medicamentos.'],
]

const TODAS: Origem[] = [
  ...BASE.map(([nome, pagina, pericias, poderes, unico, itens, aberto]): Origem => ({
    id: idDe(nome), nome, livro: 'Livro base', pagina, itens, quantos: 2, pericias, poderes, unico: { nome: unico[0], texto: unico[1] }, ...(aberto ? { aberto } : {}),
  })),
  {
    id: 'amnesico', nome: 'Amnésico', livro: 'Livro base', pagina: 86, quantos: 0, pericias: [], poderes: [], unicoFixo: true,
    unico: { nome: 'Lembranças Graduais', texto: 'Quando o mestre achar que cabe, Sabedoria (CD 10) para reconhecer algo de antes da amnésia. O mestre também escolhe uma perícia (marque em Outras perícias) e um poder.' },
    itens: 'Itens que somam até T$ 500, escolhidos com o mestre, como pista do passado.',
  },
  {
    id: 'propria', nome: 'Origem própria', livro: 'Livro base', pagina: 95, quantos: 0, pericias: [], poderes: [], unicoFixo: true,
    unico: { nome: 'Sua Própria Origem', texto: 'Combine com o mestre dois benefícios e os itens, usando as outras origens como referência. Marque as perícias em Outras perícias e os poderes na lista de poderes gerais.' },
    itens: 'Combinados com o mestre.',
  },
  ...HEROIS.map(([nome, pagina, pericias, texto, itens]): Origem => ({
    id: idDe(nome), nome, livro: 'Heróis de Arton', pagina, itens, quantos: 0, pericias, poderes: [], unicoFixo: true, unico: { nome: 'Benefício', texto },
  })),
]

export const ORIGENS = TODAS.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

export const origemDe = (id: string | undefined): Origem | undefined => ORIGENS.find((o) => o.id === id)

/** O que a ficha guarda (`sheet.origem`). */
export type OrigemEscolhida = {
  id: string
  /** Livro base: o que foi escolhido, como "p:cura" (perícia), "g:medicina" (poder geral), "unico" ou "aberto". */
  beneficios?: string[]
  notas?: string
}

export type BeneficioOrigem = { id: string; tipo: 'pericia' | 'geral' | 'unico' | 'aberto'; valor: string }

/** Lista de benefícios entre os quais se escolhe. */
export function beneficiosDaOrigem(o: Origem): BeneficioOrigem[] {
  if (o.quantos === 0) return []
  return [
    ...o.pericias.map((p): BeneficioOrigem => ({ id: `p:${p}`, tipo: 'pericia', valor: p })),
    ...o.poderes.map((p): BeneficioOrigem => ({ id: `g:${idDe(p)}`, tipo: 'geral', valor: p })),
    { id: 'unico', tipo: 'unico', valor: o.unico.nome },
    ...(o.aberto ? [{ id: 'aberto', tipo: 'aberto', valor: o.aberto } as BeneficioOrigem] : []),
  ]
}

export function treinosDaOrigem(o: Origem, e: OrigemEscolhida): Treino[] {
  return o.quantos === 0 ? o.pericias : o.pericias.filter((p) => e.beneficios?.includes(`p:${p}`))
}

/** O poder único está valendo (é fixo ou foi escolhido). */
export const temUnico = (o: Origem, e: OrigemEscolhida) => Boolean(o.unicoFixo || e.beneficios?.includes('unico'))

/** Ids dos poderes gerais escolhidos na origem. */
export const poderesDaOrigem = (o: Origem, e: OrigemEscolhida) => o.poderes.map(idDe).filter((id) => e.beneficios?.includes(`g:${id}`))
