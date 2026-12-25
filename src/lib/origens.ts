import type { Treino } from './classes'
import { idDe, type Livro } from './livros'
import type { Mods } from './racas'
import type { AtributoId } from './sheet'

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
  /** Reino ou região de onde é preciso ser ou ter crescido (Atlas de Arton). */
  regiao?: string
  /** Livro base: escolhe `quantos` entre perícias e poderes. Heróis e Atlas de Arton: recebe tudo. */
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
  /** Aumento de atributo que ela dá. */
  atributos?: Mods
  /** +1 em um atributo à escolha. */
  atributoLivre?: boolean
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

/** Mais do que [nome, região, página, treinos, benefício, itens] em uma origem regional. */
type Regional = [nome: string, regiao: string, pagina: number, treinos: Treino[], beneficio: string, itens: string, mais?: Partial<Pick<Origem, 'poderes' | 'aberto' | 'atributos' | 'atributoLivre'>>]

const ALIKUNHA = 'Um alikunhá, espírito de um elemento: parceiro iniciante, fora do limite, do tipo que o elemento permite (p. 471).'

/** Origens regionais (Atlas de Arton, p. 470 a 479): para quem nasceu ou cresceu na região. */
const ATLAS: Regional[] = [
  ['Agricultor Sambur', 'Sambúrdia', 470, ['adestramento', 'sobrevivencia'], 'Uma vez por cena, 1 PM por +1d6 em um teste de perícia.', 'Ferramenta agrícola (como uma lança), T$ 100.'],
  ['Amazona de Hippion', 'Deheon e Namalkah', 470, ['cavalgar'], 'Sem armadura pesada, soma o Carisma no PM, até o seu nível e só depois de um dia. Isso o site não soma.', 'Uma arma simples ou marcial, cavalo de guerra.'],
  ['Amoque Púrpura', 'Ermos Púrpuras', 470, ['intimidacao'], '+2 no dano sob Fúria, Fúria Divina ou Poder Oculto.', 'Uma arma simples, estandarte da tribo.'],
  ['Anão de Armas', 'Doherimm', 470, ['oficio:armeiro'], '+2 no dano com as armas tradicionais dos anões: machados, martelos, marretas e picaretas.', 'Uma arma marcial tradicional anã, instrumentos de armeiro.'],
  ['Andarilho Ubaneri', 'Ubani', 470, [], `Proficiente em escudos; se já era, o escudo dá mais 1 de Defesa. ${ALIKUNHA}`, 'Escudo pesado, lança.'],
  ['Aprendiz de Dragoeiro', 'Sckharshantallas', 470, [], '+2 em Reflexos, e na Defesa contra criaturas maiores que você. Passar em Reflexos dá +1d8 de dano contra quem causou o efeito, até o fim da cena.', 'Uma arma simples ou marcial, troféu de caça, treckod.'],
  ['Aprendiz de Drogadora', 'Galrasia', 470, ['cura', 'oficio:alquimista'], 'Usa partes do próprio corpo na alquimia: preparados e poções custam só 1/4 do preço em matéria-prima.', 'Dois bálsamos restauradores, duas poções de Curar Ferimentos, maleta de medicamentos.'],
  ['Aristocrata Dai’zenshi', 'Tamu-ra', 471, ['nobreza'], 'Ao descansar, 1 PM temporário a cada dois níveis, se não testou Enganação, Furtividade nem Ladinagem desde o último descanso.', 'Katana com uma melhoria (menos material especial), traje da corte.'],
  ['Armeiro Armado', 'Zakharov', 471, ['oficio:armeiro'], 'Fabrica armas com uma melhoria. Se aprender a fazer armas superiores de outro jeito, paga só 1/4 do preço das melhorias.', 'Uma arma marcial, instrumentos de armeiro.'],
  ['Aspirante a Herói', 'Deheon', 471, [], '+1 em um atributo à escolha, já nas contas.', 'Essência de mana, mochila de aventureiro.', { atributoLivre: true }],
  ['Assistente Forense', 'Salistick', 471, ['investigacao'], 'Investigação também serve para necropsia, itens alquímicos e rastros. Na cena de um crime, identifica criaturas que já se foram, e a raça delas, com −1 por dia passado.', 'Lupa (+1 em Investigação).'],
  ['Bandoleiro da Fortaleza', 'Khalifor', 471, ['furtividade', 'intimidacao'], 'Resistência a medo +5.', 'Adaga, gazua, manto camuflado (urbano).'],
  ['Barão Arruinado', 'Trebuck', 471, ['nobreza'], 'Falhar em uma perícia e se dar mal por isso dá +2 nela até o fim da cena.', 'Anel da família (T$ 200), títulos vencidos (+2 em Diplomacia com nobres e burocratas), traje da corte.'],
  ['Catador da Cidade Velha', 'Nova Malpetrim', 471, ['fortitude', 'percepcao'], '1 PM: até o fim da cena, nada com o seu deslocamento (ou +3 m, se já nadava) e prende a respiração pelo dobro do tempo.', 'Luneta, luvas de pelica, tranqueiras do mar (2 espaços, T$ 100).'],
  ['Cativo das Fadas', 'Pondsmânia', 472, [], '+1 PV por nível, e resistência a espíritos e a magia +2.', 'Corda, essência de mana, 10 rações de viagem.'],
  ['Competidor do Circuito', 'Trebuck', 472, [], 'Recebe o poder Torcida. Com a torcida a favor, derrubar um inimigo no corpo a corpo recupera 1 PM.', 'Uma arma marcial, T$ 100.', { poderes: ['Torcida'] }],
  ['Cosmopolita', 'Valkaria', 472, [], 'Um poder a mais, que pode ser trocado por outro uma vez por aventura, depois de dormir.', 'Equipamento de viagem, traje de viajante, uma peça de arte de origem incerta (T$ 100).', { aberto: 'Um poder geral, ou de uma classe em que tenha dois níveis, menos concedido ou da Tormenta' }],
  ['Cria da Favela', 'Valkaria', 472, [], '+1 em Constituição, já nas contas. O descanso nunca é pior que o normal.', 'Andrajos, corda, vara de madeira.', { atributos: { con: 1 } }],
  ['Criado pelas Voracis', 'Galrasia', 472, [], '+2 na Defesa e em Sobrevivência, e +3 m de deslocamento.', 'Uma arma simples, uma armadura leve, lança.'],
  ['De Outro Mundo', 'Éter Divino', 472, [], 'Um dom ou aparelho do seu mundo com o efeito de uma magia de 1º círculo, e o atributo-chave que quiser. O aparelho ocupa 1 espaço, vai na mão e tem +2 no limite de PM. Decida com o mestre se o efeito é mágico.', 'Trajes exóticos, um item de até T$ 100 do seu mundo.'],
  ['Descendente Colleniano', 'Ahlen', 473, [], '+2 em Percepção. Lança Visão Mística; se aprender de novo, ela custa −1 PM.', 'Uma arma simples, estojo de disfarces, 5 rações de viagem.'],
  ['Desertor da Supremacia', 'Supremacia Purista', 473, ['guerra'], 'Proficiente em espada bastarda e escudos. Com ela e um escudo pesado nas mãos, +2 no ataque.', 'Brunea de símbolo raspado, escudo pesado, espada bastarda, 10 rações de viagem.'],
  ['Duplo Feérico', 'Pondsmânia', 474, [], 'É a cópia de alguém. Recebe uma habilidade de 1º nível de outra classe, como se tivesse um nível nela. Se for Magias, só uma magia e +1 PM, que o site não soma.', 'Essência de mana, uma marca que o original não tem.'],
  ['Duyshidakk Infiltrado', 'Tyrondir', 474, [], '+2 em Furtividade e Vontade, e pode usar Sabedoria em Enganação.', 'Uma arma marcial, T$ 100 em peças sobressalentes.'],
  ['Emissário Ubaneri', 'Ubani', 474, [], `Pode usar Sabedoria em Misticismo. ${ALIKUNHA}`, 'Essência de mana, mochila de aventureiro.'],
  ['Escudeiro da Luz', 'Bielefeld', 474, ['nobreza'], '+2 na Defesa e +3 PM.', 'Cota de malha ou escudo pesado, enfeite de elmo da Ordem da Luz.'],
  ['Escudeiro Solitário', 'Bielefeld', 474, ['enganacao', 'ladinagem'], '+10 em Enganação para se passar por cavaleiro da Luz. Atacar pelas costas não quebra o seu código de honra.', 'Cota de malha, enfeite de elmo, escudo pesado.'],
  ['Estandarte Vivo', 'Ermos Púrpuras', 474, [], '+2 em Sobrevivência e mais um poder.', 'Uma arma simples ou marcial, gibão de peles, pedaço do estandarte do seu povo (vestido, +1 em Vontade).', { aberto: 'Um poder de combate ou da Tormenta à escolha' }],
  ['Estudante da Academia', 'Academia Arcana', 474, [], 'Lança uma magia arcana de 1º círculo (Inteligência). Testa Misticismo sem treino ou, se treinado, com +2.', 'Uma coleção de livros, duas essências de mana.'],
  ['Estudante do Colégio Real', 'Salistick', 475, ['cura'], 'Os seus efeitos de cura recuperam +2 PV por dado. Virar devoto acaba com isso.', 'Três bálsamos restauradores, maleta de medicamentos.'],
  ['Explorador de Ruínas', 'Tyrondir', 475, [], '+2 em Ladinagem, Percepção e Reflexos, e +3 m de deslocamento.', 'Mochila de aventureiro, tocha, vara de madeira.'],
  ['Filhote da Revoada', 'Lamnor', 475, ['acrobacia', 'pilotagem'], '1 PM para rolar um dado a mais nessas perícias e ficar com o melhor.', 'Instrumentos de artesão, T$ 100.'],
  ['Futura Lenda', 'Nova Malpetrim', 475, [], 'Já começa com um poder da sua classe.', 'Uma arma simples ou marcial de nome pomposo, duas essências de mana.', { aberto: 'Um poder da sua classe à escolha' }],
  ['Ginete de Tumarkhân', 'Khubar', 475, ['cavalgar'], 'Um tumarkhân como parceiro iniciante, que dá +2 em Adestramento e Cavalgar com ele. Pode ser também a montaria de outra habilidade, e o bônus soma.', 'Bálsamo restaurador, sela.'],
  ['Grumete Pirata', 'Três Mares', 475, ['acrobacia', 'atletismo', 'reflexos'], 'Só uma falha por 10 ou mais derruba ou afunda você ao se equilibrar, escalar ou nadar.', 'Adaga, corda, tatuagem da antiga tripulação (+1 em Intimidação).'],
  ['Guardião Glacial', 'Montanhas Uivantes', 475, [], 'Redução de frio 5. Proficiente em arco longo e machado de batalha; se já era, +2 no dano com eles.', 'Casaco longo, cavalo glacial.'],
  ['Iniciado dos Caça-Monstros', 'Montanhas Sanguinárias', 475, [], 'Identifica criaturas com uma ação de movimento. Ao acertar uma que não seja humanoide, 1 PM por +1d8 de dano.', 'Uma arma simples ou marcial, gibão de peles.'],
  ['Insurgente Tapistano', 'Império de Tauron', 475, [], '+1 em Fortitude, Reflexos e Vontade. +3 PV, e mais 1 por nível depois do 1º.', 'Amuleto dos rebeldes, uma arma simples.'],
  ['Irmão sem Esporas', 'Namalkah', 476, [], 'Um cavalo de guerra iniciante que cresceu com você e dá +1 no ataque e em Reflexos. Pode ser também a montaria de outra habilidade, e o bônus soma.', 'Bálsamo restaurador, sela.'],
  ['Legionário', 'Império de Tauron', 476, ['guerra'], 'Proficiente em gládio e escudos. Com ele e um escudo pesado nas mãos, +1 na Defesa e na margem de ameaça.', 'Brunea da sua legião, escudo pesado, gládio, 10 rações de viagem.'],
  ['Lenhador de Tollon', 'Floresta de Tollon', 476, ['oficio:artesão'], '+5 em perícias ligadas a madeira, menos para atacar. Proficiente em machadinha e machado de batalha; se já era, +2 no dano com eles.', 'Um item superior de madeira Tollon.'],
  ['Liricista de Lenórienn', 'Lamnor', 476, ['atuacao'], '+2 em Atuação, e pode usar Carisma em Misticismo.', 'Alaúde élfico, cópia de uma peça de arte élfica (T$ 50).'],
  ['Membro do Principado', 'Sambúrdia', 476, ['diplomacia', 'intuicao'], 'Na primeira visita da aventura a uma cidade, Diplomacia (CD 20) dá 10% de desconto em tudo ali, que soma com a barganha.', 'Carroça, mercadorias (8 espaços, T$ 400).'],
  ['Nitamuraniano', 'Valkaria', 476, [], 'Proficiente em katana e arco longo; se receber de novo, +2 no dano com eles. Falhou em uma perícia de Sabedoria: 2 PM para repetir, uma vez.', 'Arco longo ou katana, camisa bufante ou traje de seda.'],
  ['Nobre Zakharoviano', 'Zakharov', 476, ['oficio:armeiro'], 'Uma arma da família, com uma melhoria (menos material especial). Com ela há um dia, +2 PM por patamar, que o site não soma.', 'A arma da família, traje da corte.'],
  ['Nômade Sar-Allan', 'Halak-Tûr', 476, [], '+2 em Fortitude e Sobrevivência, e no dano com alfange, arco curto e cimitarra.', 'Uma arma simples ou marcial, corcel do deserto ou dromedário, manto camuflado (deserto).'],
  ['Pescador Parrudo', 'Khubar', 477, [], '+3 PV e +2 em Atletismo, Fortitude e Sobrevivência. Nada com o deslocamento inteiro.', 'Peixes raros salgados (T$ 50), vara de pesca (sustento com Sobrevivência).'],
  ['Plebeu Arcano', 'Wynlla', 477, [], '+2 PM. Uma vez por rodada, ao falhar numa resistência contra magia, 1 PM para repetir.', 'Bandoleira de poções, gorro de ervas, uma poção arcana de 1º círculo.'],
  ['Prisioneiro das Catacumbas', 'Catacumbas de Leverick', 477, ['percepcao', 'reflexos'], '+5 contra armadilhas e efeitos de movimento.', 'Uma arma marcial achada nas Catacumbas.'],
  ['Procurado: Vivo ou Morto', 'Smokestone', 477, [], 'Proficiente em armas de fogo. Com quem conhece a sua fama, +5 em Intimidação e −5 em Diplomacia. Caçadores de recompensa podem aparecer uma vez por aventura.', 'Pistola, 20 balas cruéis.'],
  ['Profeta do Akzath', 'Lamnor', 477, ['religiao'], 'Lança magias mesmo em Fúria Divina.', 'Uma arma simples ou marcial, bordão, pergaminho do Akzath.'],
  ['Querido Filho', 'Aslothia', 477, [], 'Redução de frio e trevas 5, e visão no escuro. Quem já a tinha recebe +2 em Percepção, que o site não soma.', 'Essência de sombra, manto camuflado (urbano).'],
  ['Rebelde Agitador', 'Sckharshantallas', 477, ['iniciativa'], 'Uma vez por aventura, um dia e Diplomacia (CD 10) para juntar uma pessoa, mais uma a cada 10 pontos acima. Cada uma serve de parceiro iniciante por uma cena, fora do limite.', 'Uma arma simples ou marcial, panfleto revolucionário, T$ 6d12.'],
  ['Receptador das Nuvens', 'Vectora', 478, [], 'Onde tiver contatos, um dia rende um aparato que só você usa: na mão, lança uma magia de 1º círculo (Inteligência). No máximo dois, sem valor de venda.', 'Mercadorias raras (2 espaços, T$ 300).'],
  ['Recruta Arcano', 'Wynlla', 478, [], 'As suas magias arcanas têm +1 na CD e no dano.', 'Duas essências de mana, varinha arcana.'],
  ['Recruta da Fênix', 'Triunphus', 478, ['cavalgar'], '+1 PV por nível e redução de fogo 5.', 'Uma arma marcial, brunea, grifo iniciante.'],
  ['Sábio Matemático', 'Halak-Tûr', 478, ['conhecimento'], 'Faz Concentração de Combate e Orientação por cálculo, sem ser magia.', 'Uma coleção de livros, luneta.'],
  ['Selvagem Sanguinário', 'Montanhas Sanguinárias', 478, ['sobrevivencia'], 'Sem armadura pesada, +1 no dano com armas e redução de dano 1.', 'Uma arma marcial, gibão de peles.'],
  ['Sucateiro de Batalhas', 'Conflagração do Aço', 478, ['guerra', 'investigacao'], 'Ao rolar tesouro, pode repetir uma vez o dado de dinheiro e o de item.', 'Uma arma simples ou marcial, escudo, bálsamo restaurador, essência de mana, 5 rações de viagem, T$ 4d6.'],
  ['Tamalu', 'Khubar', 478, ['diplomacia', 'nobreza'], 'Uma tatuagem mística, que só funciona à mostra (p. 479): +1 na Defesa, resistência a magia +2 ou uma magia de 1º círculo (Sabedoria).', 'Traje da corte.'],
  ['Tocado pela Dama Altiva', 'Moreania', 478, ['adestramento'], 'Um minuto e 1 PM chamam um animal Minúsculo, que dá +2 em uma perícia até o fim da cena. Ao mesmo tempo, até a sua Sabedoria (no mínimo um).', 'Bordão, 5 rações de viagem.'],
  ['Tocado pelo Indomável', 'Moreania', 479, ['atletismo'], '+2 no dano desarmado e com armas naturais.', 'Couro de um animal que caçou (como um gibão de peles), trapos.'],
  ['Tradicionalista Svalano', 'Svalas', 479, [], '+1 em Fortitude e Vontade. Testa Conhecimento e Nobreza sem treino, e pode usar Sabedoria neles.', 'Uma arma simples ou marcial, corda, mochila de aventureiro, vara de madeira.'],
  ['Trapaceiro Ahleniense', 'Ahlen', 479, [], '+2 em Enganação e Furtividade, e pode usar Carisma em Ladinagem.', 'Essência de sombra, estojo de disfarces, gazua.'],
  ['Turista da Academia', 'Academia Arcana', 479, [], 'Resistência a magia +2. Usa qualquer pergaminho arcano de 1º círculo, mesmo sem conhecer a magia.', 'Três pergaminhos de magias arcanas de 1º círculo.'],
  ['Um com os Kami', 'Tamu-ra', 479, [], 'Pode usar Sabedoria em Misticismo. Um kami invisível, fora do limite de parceiros, faz você ver o que é incorpóreo e invisível e torna mágicos os seus ataques. Uma vez por rodada, 1 PM para ele mexer em um objeto solto em alcance curto.', 'Bálsamo restaurador, essência de mana.'],
]

/** Origens em que o nativo de Wynlla pode pegar Presente de Wynlla (Atlas de Arton, p. 111). */
const DE_WYNLLA = ['Acólito', 'Aristocrata', 'Artesão', 'Artista', 'Assistente de Laboratório', 'Curandeiro', 'Estudioso', 'Guarda', 'Marujo', 'Membro de Guilda', 'Mercador', 'Minerador', 'Soldado', 'Trabalhador']

const TODAS: Origem[] = [
  ...BASE.map(([nome, pagina, pericias, poderes, unico, itens, aberto]): Origem => ({
    id: idDe(nome), nome, livro: 'Livro base', pagina, itens, quantos: 2, pericias, poderes: DE_WYNLLA.includes(nome) ? [...poderes, 'Presente de Wynlla'] : poderes, unico: { nome: unico[0], texto: unico[1] }, ...(aberto ? { aberto } : {}),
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
  ...ATLAS.map(([nome, regiao, pagina, pericias, texto, itens, mais]): Origem => ({
    id: idDe(nome), nome, livro: 'Atlas de Arton', pagina, regiao, itens, quantos: 0, pericias, poderes: [], unicoFixo: true, unico: { nome: 'Benefício', texto }, ...mais,
  })),
]

export const ORIGENS = TODAS.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

export const origemDe = (id: string | undefined): Origem | undefined => ORIGENS.find((o) => o.id === id)

/** O que a ficha guarda (`sheet.origem`). */
export type OrigemEscolhida = {
  id: string
  /** Livro base: o que foi escolhido, como "p:cura" (perícia), "g:medicina" (poder geral), "unico" ou "aberto". */
  beneficios?: string[]
  /** Onde vai o +1 de `atributoLivre`. */
  atributo?: AtributoId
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

/** Ids dos poderes gerais que vieram da origem: os escolhidos ou, sem escolha, todos. */
export const poderesDaOrigem = (o: Origem, e: OrigemEscolhida) => o.poderes.map(idDe).filter((id) => o.quantos === 0 || e.beneficios?.includes(`g:${id}`))

/** O que a origem soma nos atributos. */
export const atributosDaOrigem = (o: Origem, e: OrigemEscolhida): Mods => (o.atributoLivre ? (e.atributo ? { [e.atributo]: 1 } : {}) : (o.atributos ?? {}))
