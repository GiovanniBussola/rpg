import { classeDe, type ClasseEscolhida } from './classes'
import type { Fonte } from './livros'
import { PODERES } from './poderes'
import type { RacaEscolhida } from './racas'

/**
 * Devoção (livro base, p. 96 a 105; listas de devotos, dogmas, Devoção Ampla e deuses menores do Deuses de Arton, p. 11 a 35 e 228 a 233).
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam o `id` da devoção; mudar um deles perde a escolha de quem já foi criado.
 */

export type Devocao = Fonte & {
  id: string
  nome: string
  titulo: string
  /** Energia que o devoto canaliza. */
  energia: 'Positiva' | 'Negativa' | 'Qualquer'
  arma: string
  simbolo?: string
  crencas: string
  obrigacoes: string
  /** Dogma do fundamentalista (Deuses de Arton). */
  dogma?: string
  paginaDogma?: number
  /** Raças que podem ser devotas em qualquer classe: ids de raça ou "raca/opção". */
  racas: string[]
  /** Classes básicas que podem ser devotas em qualquer raça. */
  classes: string[]
  /** Todos podem ser devotos. */
  todos?: boolean
  /** Devoção Ampla: sem poder concedido, com PM a mais. */
  ampla?: boolean
  /** Deus menor: status divino, de 1 a 5. Um só poder concedido, e magias divinas só até esse círculo. */
  status?: number
  /** Deus menor que aceita um paladino por vez. */
  paladinoUnico?: true
}

type Linha = Omit<Devocao, 'id' | 'livro' | 'racas' | 'classes'> & { racas?: string; classes?: string }

const DEUSES_MAIORES: Linha[] = [
  {
    nome: 'Aharadak', titulo: 'Deus da Tormenta', pagina: 96, energia: 'Negativa', arma: 'Corrente de espinhos', simbolo: 'Olho de pupila vertical cercado de espinhos', todos: true,
    crencas: 'Venerar a Tormenta e anunciar que ela tomará o mundo. Corromper o que é certo e normal, e acolher a dor, a crueldade e a loucura.',
    obrigacoes: 'Toda cena de ação começa com 1d6 seu: se der ímpar, você passa a primeira rodada fascinado pela ideia do próprio fim.',
    dogma: 'Espalhar a corrupção da Tormenta a qualquer preço. O druida nunca ataca lefou nem criaturas da Tormenta.', paginaDogma: 12,
  },
  {
    nome: 'Allihanna', titulo: 'Deusa da Natureza', pagina: 97, energia: 'Positiva', arma: 'Bordão', simbolo: 'Um animal ou uma árvore pequena',
    racas: 'centauro, ceratops, dahllan, elfo, elfo-do-mar, gnoll, nagah, ogro, orc, pteros, silfide, tabrachi, velocis, voracis, elfo-do-gelo, manotauro, duende, eiradaan, galokk, satiro', classes: 'barbaro, cacador, druida, treinador',
    crencas: 'Respeitar plantas e animais, defender os ermos, aproximá-los da civilização e enfrentar o que quebra o equilíbrio, como monstros e mortos-vivos.',
    obrigacoes: 'Não usa armadura nem escudo de metal. Não descansa em comunidade maior que uma aldeia: lá, não recupera PV nem PM.',
    dogma: 'Vive para a sua comunidade e só a deixa quando ela corre perigo, por no máximo um mês. O druida nunca ataca animais e plantas, nem deixa que ataquem, e combate devotos de Megalokk.', paginaDogma: 13,
  },
  {
    nome: 'Arsenal', titulo: 'Deus da Guerra', pagina: 98, energia: 'Qualquer', arma: 'Martelo de guerra', simbolo: 'Martelo e espada cruzados sobre um escudo',
    racas: 'anao, bugbear, ceratops, elfo-do-mar, hobgoblin, kallyanach, kaijin, minotauro, nezumi, ogro, orc, tengu, voracis, yidishan, galokk', classes: 'barbaro, cavaleiro, guerreiro, lutador',
    crencas: 'Promover o conflito e vencer sempre, pela força ou pela estratégia. Nunca se render nem aceitar rendição. Conhecer o inimigo e eliminar as próprias fraquezas.',
    obrigacoes: 'Não pode ser derrotado, nem sozinho nem com o grupo, em combate ou qualquer outro confronto.',
    dogma: 'Toda derrota, até num teste ou numa brincadeira, precisa ser compensada logo com uma vitória.', paginaDogma: 13,
  },
  {
    nome: 'Azgher', titulo: 'Deus do Sol', pagina: 98, energia: 'Positiva', arma: 'Cimitarra', simbolo: 'Um sol dourado',
    racas: 'suraggel/aggelus, ceratops, qareen, salamandra', classes: 'arcanista, barbaro, cacador, cavaleiro, guerreiro, nobre, paladino',
    crencas: 'Agradecer a proteção do sol. Ser honesto e desmascarar mentiras. Praticar a caridade, perdoar, proteger quem precisa e combater o mal.',
    obrigacoes: 'Mantém o rosto coberto: só o mostra ao sumo-sacerdote ou no próprio funeral. Doa à igreja 20% dos tesouros que ganha, em ouro.',
    dogma: 'Não convive com devotos de Tenebra e precisa destruir os que encontrar. O paladino faz o mesmo com necromantes e mortos-vivos.', paginaDogma: 13,
  },
  {
    nome: 'Hyninn', titulo: 'Deus da Trapaça', pagina: 98, energia: 'Qualquer', arma: 'Adaga', simbolo: 'Adaga atravessando uma máscara, ou uma raposa',
    racas: 'elfo-do-mar, gnoll, goblin, harpia, hynne, kappa, nagah, silfide, lamia, duende, satiro', classes: 'bardo, bucaneiro, ladino, inventor, nobre',
    crencas: 'Ser esperto e astuto. Mostrar que honestidade não compensa, desafiar a lei e tirar vantagem de tudo, antes que façam o mesmo com você.',
    obrigacoes: 'Não recusa participar de um golpe ou trapaça, a não ser contra os aliados. Uma vez por dia ou sessão, comete um ato furtivo ou proibido, com Enganação ou Ladinagem (CD 15 + metade do nível).',
    dogma: 'No máximo cinco verdades por dia, e o ato furtivo diário tem CD de pelo menos 20 + metade do nível.', paginaDogma: 14,
  },
  {
    nome: 'Kallyadranoch', titulo: 'Deus dos Dragões', pagina: 99, energia: 'Negativa', arma: 'Lança', simbolo: 'Escamas de cinco cores',
    racas: 'elfo, kallyanach, kobolds, medusa, nagah, suraggel/sulfure, elfo-do-gelo, lamia, salamandra', classes: 'arcanista, cavaleiro, guerreiro, lutador, nobre',
    crencas: 'Ser soberano, orgulhoso e majestoso. Juntar riquezas e proteger o que é seu. Não ter pena dos inimigos e honrar os dragões.',
    obrigacoes: 'Para subir de nível, faz uma oferenda em tesouros: 20% da diferença entre o dinheiro inicial do nível novo e o do atual.',
    dogma: 'Serve a um dragão maligno adulto ou mais velho, com obediência e oferendas regulares.', paginaDogma: 14,
  },
  {
    nome: 'Khalmyr', titulo: 'Deus da Justiça', pagina: 99, energia: 'Positiva', arma: 'Espada longa', simbolo: 'Espada sobreposta a uma balança',
    racas: 'suraggel/aggelus, anao, kobolds, tengu', classes: 'cavaleiro, guerreiro, nobre, paladino',
    crencas: 'Defender a lei, a ordem e quem precisa. Combater o crime, a mentira e o mal, mas com caridade, clemência e perdão.',
    obrigacoes: 'Não nega ajuda a um inocente e obedece aos superiores da igreja. Itens mágicos permanentes, só os feitos por devotos do mesmo deus.',
    dogma: 'Em vez de esperar pedidos, oferece ajuda a todos que encontra, e socorre pelo menos uma pessoa por dia.', paginaDogma: 15,
  },
  {
    nome: 'Lena', titulo: 'Deusa da Vida', pagina: 99, energia: 'Positiva', arma: 'Nenhuma (não lança Arma Espiritual e similares)', simbolo: 'Lua crescente prateada',
    racas: 'ceratops, dahllan, qareen, kappa, kobolds, pteros, velocis, eiradaan', classes: 'nobre, paladino',
    crencas: 'Proteger toda forma de vida, a fertilidade e a infância. Aliviar a dor, praticar a caridade e oferecer perdão.',
    obrigacoes: 'Não causa dano letal nem perda de PV a criaturas vivas, nem ajuda outros a causar (dano não letal pode). Só mulheres podem ser clérigas, e precisam ter dado à luz; paladinos podem ser homens.',
    dogma: 'Havendo alguém ferido ao alcance da sua cura, aliado ou inimigo, não faz nada antes de curá-lo. O paladino não causa nem dano não letal.', paginaDogma: 15,
  },
  {
    nome: 'Lin-Wu', titulo: 'Deus da Honra', pagina: 100, energia: 'Qualquer', arma: 'Katana', simbolo: 'Placa de metal com um dragão-serpente',
    racas: 'anao, kaijin, kappa, mashin, tengu', classes: 'cavaleiro, guerreiro, nobre, paladino',
    crencas: 'Pôr a honra acima de tudo: coragem, cortesia, honestidade e lealdade aos companheiros. Proteger Tamu-ra e o Reinado, e se redimir depois de uma desonra.',
    obrigacoes: 'Não faz nada que peça teste de Enganação, Furtividade ou Ladinagem.',
    dogma: 'Também não deixa os aliados fazerem esses testes. O paladino combate todo devoto de Aharadak que encontrar.', paginaDogma: 15,
  },
  {
    nome: 'Marah', titulo: 'Deusa da Paz', pagina: 101, energia: 'Positiva', arma: 'Nenhuma (não lança Arma Espiritual e similares)', simbolo: 'Um coração vermelho',
    racas: 'suraggel/aggelus, elfo, gnoll, hynne, qareen, pteros, velocis, elfo-do-gelo, satiro', classes: 'bardo, nobre, paladino',
    crencas: 'Amar e ser grato. Levar paz, harmonia e felicidade, consolar quem sofre e oferecer perdão.',
    obrigacoes: 'Não causa dano, perda de PV nem condições a ninguém, a não ser enfeitiçado, fascinado e pasmo. No combate, só protege, cura ou foge.',
    dogma: 'Não participa de combates, nem para curar, e tenta acabar com eles sem violência. O paladino não deixa os aliados causarem dano.', paginaDogma: 16,
  },
  {
    nome: 'Megalokk', titulo: 'Deus dos Monstros', pagina: 101, energia: 'Negativa', arma: 'Maça', simbolo: 'A garra de um monstro',
    racas: 'bugbear, centauro, ceratops, elfo-do-mar, gnoll, goblin, harpia, hobgoblin, kallyanach, kobolds, medusa, minotauro, nagah, nezumi, ogro, orc, suraggel/sulfure, tabrachi, trog, voracis, yidishan, elfo-do-gelo, manotauro, galokk',
    classes: 'barbaro, cacador, druida, lutador, treinador',
    crencas: 'Viver pela violência e pela lei do mais forte. Seguir os instintos, não aceitar controle, não perdoar e eliminar os fracos.',
    obrigacoes: 'Não usa perícias de Inteligência nem de Carisma, menos Adestramento e Intimidação. Não prepara ações, não escolhe 10 ou 20 e não sustenta efeitos.',
    dogma: 'Trata com violência todos os povos, menos o tipo de monstro que protege. O druida não se associa a ninguém.', paginaDogma: 16,
  },
  {
    nome: 'Nimb', titulo: 'Deus do Caos', pagina: 102, energia: 'Qualquer', arma: 'Nenhuma e todas', simbolo: 'Um dado de seis faces',
    racas: 'gnoll, goblin, orc, qareen, silfide, tabrachi, yidishan, duende, satiro', classes: 'arcanista, barbaro, bardo, bucaneiro, inventor, ladino, treinador',
    crencas: 'Celebrar o acaso, a sorte e o azar. Ser ousado, desafiar regras e bom senso, e deixar o mundo mais interessante, para o bem ou para o mal.',
    obrigacoes: 'Não perde PM por quebrar obrigações, mas é visto como louco: −5 em perícias de Carisma. Toda cena de ação começa com 1d6 seu: se der 1, você fica confuso.',
    dogma: 'Uma vez por sessão, corre de propósito um risco real de morrer, de 5% ou mais.', paginaDogma: 17,
  },
  {
    nome: 'Oceano', titulo: 'Deus dos Mares', pagina: 102, energia: 'Qualquer', arma: 'Tridente', simbolo: 'Uma concha',
    racas: 'dahllan, elfo-do-mar, hynne, kappa, minotauro, sereia', classes: 'barbaro, bucaneiro, cacador, druida, treinador',
    crencas: 'Honrar o mar e quem vive nele. Manter a harmonia com o mundo seco, proteger quem navega e exigir respeito às águas.',
    obrigacoes: 'Só usa azagaia, lança, tridente e rede, e só armaduras leves. Não fica mais de um mês longe do mar.',
    dogma: 'Não pisa em terra firme, a não ser cercado de água por três lados. O druida nunca sai da água.', paginaDogma: 17,
  },
  {
    nome: 'Sszzaas', titulo: 'Deus da Traição', pagina: 103, energia: 'Negativa', arma: 'Adaga', simbolo: 'Uma naja vertendo veneno pelas presas',
    racas: 'medusa, nagah, tabrachi, lamia, manotauro', classes: 'arcanista, bardo, bucaneiro, inventor, ladino, nobre',
    crencas: 'Mentir, trapacear e achar a saída mais inteligente. Semear desconfiança e rivalidade, usar os recursos do inimigo e deixar que outros se sacrifiquem.',
    obrigacoes: 'Uma vez por dia ou sessão, pratica um ato de traição, intriga ou corrupção, com Enganação (CD 15 + metade do nível).',
    dogma: 'A cada nível, faz um sacrifício humano em ritual ou um grande ato de corrupção contra o bem.', paginaDogma: 18,
  },
  {
    nome: 'Tanna-Toh', titulo: 'Deusa do Conhecimento', pagina: 103, energia: 'Qualquer', arma: 'Bordão', simbolo: 'Pergaminho e pena',
    racas: 'golem, golem-desperto, kliren, mashin, tengu', classes: 'arcanista, bardo, inventor, nobre, paladino',
    crencas: 'Valorizar a razão, a verdade e a civilização. Ensinar artes e ciências, desvendar mistérios e mentiras, e combater a ignorância.',
    obrigacoes: 'Não recusa missão em busca de conhecimento. Sempre diz a verdade e nunca deixa sem resposta uma pergunta direta, seja qual for o risco.',
    dogma: 'Conta tudo o que sabe mesmo sem perguntarem, e não aceita Enganação nem Furtividade por perto. O paladino se apresenta antes de qualquer conversa.', paginaDogma: 18,
  },
  {
    nome: 'Tenebra', titulo: 'Deusa das Trevas', pagina: 104, energia: 'Negativa', arma: 'Adaga', simbolo: 'Estrela negra de cinco pontas',
    racas: 'anao, bugbear, gnoll, harpia, hobgoblin, kobolds, medusa, nagah, nezumi, qareen, ogro, orc, osteon, suraggel/sulfure, tabrachi, trog', classes: 'arcanista, bardo, druida, ladino, treinador',
    crencas: 'Venerar a noite, a lua e as estrelas. Guardar segredos, respeitar os mortos-vivos, espalhar a necromancia e rejeitar o sol.',
    obrigacoes: 'De dia, cobre o corpo inteiro, sem deixar pele à mostra para o sol.',
    dogma: 'Não usa iluminação de nenhum tipo e combate todo devoto de Azgher. O druida nunca ataca mortos-vivos.', paginaDogma: 19,
  },
  {
    nome: 'Thwor', titulo: 'Deus dos Goblinoides', pagina: 104, energia: 'Qualquer', arma: 'Machado de guerra', simbolo: 'Um grande punho fechado',
    racas: 'goblin, hobgoblin, bugbear, orc, ogro',
    crencas: 'Valorizar lealdade, força e coragem. Unir os povos goblinoides e proteger a cultura deles, abraçar o caos e a mudança, e destruir os elfos.',
    obrigacoes: 'Precisa ser duyshidakk, isto é, aceito pelo povo goblinoide, seja qual for a raça. Trabalha pelo “Mundo Como Deve Ser”, busca alianças com goblinoides e só os enfrenta em último caso.',
    dogma: 'Inimigo do Reinado: ataca povoados humanos e destrói quem recusa a fé em Thwor.', paginaDogma: 20,
  },
  {
    nome: 'Thyatis', titulo: 'Deus da Ressurreição e da Profecia', pagina: 104, energia: 'Positiva', arma: 'Espada longa', simbolo: 'Uma fênix',
    racas: 'suraggel/aggelus, salamandra, eiradaan', classes: 'cavaleiro, guerreiro, inventor, lutador, paladino',
    crencas: 'Dar novas chances a quem precisa. Negar a morte e a mentira, ajudar os perdidos a achar seu destino e oferecer perdão.',
    obrigacoes: 'Não mata criaturas inteligentes (Inteligência −3 ou mais). Pode derrubá-las e prendê-las.',
    dogma: 'Não mata nenhum ser vivo, e não nega ressurreição a ninguém ao alcance dos seus poderes, nem a inimigos.', paginaDogma: 20,
  },
  {
    nome: 'Valkaria', titulo: 'Deusa da Ambição', pagina: 105, energia: 'Positiva', arma: 'Mangual', simbolo: 'A Estátua de Valkaria, ou seis faixas entrelaçadas', todos: true,
    crencas: 'Ser otimista, rebelde e ambicioso. Superar limites, defender a liberdade, combater a tirania, aceitar o novo e amar a vida.',
    obrigacoes: 'Não cria raízes: fica no máximo 2d10+10 dias na mesma cidade e 1d4+2 meses no mesmo reino. Também não se casa nem tem união estável.',
    dogma: 'No máximo uma semana em cada cidade, e nunca recusa uma aventura, por mais perigosa que seja.', paginaDogma: 21,
  },
  {
    nome: 'Wynna', titulo: 'Deusa da Magia', pagina: 105, energia: 'Qualquer', arma: 'Adaga', simbolo: 'Um anel metálico',
    racas: 'elfo, golem, golem-desperto, kallyanach, mashin, nagah, pteros, qareen, silfide, tengu, duende, eiradaan, satiro', classes: 'arcanista, bardo, treinador',
    crencas: 'Honrar a magia arcana e quem a pratica, ensiná-la e usá-la para proteger e alegrar o mundo.',
    obrigacoes: 'Não nega ajuda a um inocente. Não mata seres mágicos (elfos, qareen, sílfides e outros, a critério do mestre) nem conjuradores arcanos.',
    dogma: 'Nunca impede nem cancela a magia de alguém: nada de Dissipar Magia ou Campo Antimagia.', paginaDogma: 21,
  },
]

/** Devoção Ampla (Deuses de Arton, p. 11). A página é a da descrição de cada uma. */
const AMPLAS: (Omit<Devocao, 'id' | 'ampla' | 'racas'> & { id: string })[] = [
  {
    id: 'Panteão', nome: 'Panteão inteiro', titulo: 'Clérigos e frades', livro: 'Deuses de Arton', pagina: 21, energia: 'Qualquer', arma: 'Nenhuma', classes: ['clerigo', 'frade'],
    crencas: 'Servir aos vinte deuses como um todo, sem preferir nenhum.',
    obrigacoes: 'Não usa armas de corte nem de perfuração.',
    dogma: 'Não se associa a devotos de um deus só. O poder a mais é de combate ou de destino.', paginaDogma: 21,
  },
  {
    id: 'Arton', nome: 'Arton', titulo: 'Druidas', livro: 'Deuses de Arton', pagina: 26, energia: 'Qualquer', arma: 'Foice', classes: ['druida'],
    crencas: 'Toda forma de existência é sagrada: animais, plantas, monstros, construtos, mortos-vivos e até a Tormenta.',
    obrigacoes: 'Só mata ou destrói quem ameaça a sua sobrevivência ou a dos aliados.',
    dogma: 'Nunca mata, nem para comer: vive de meios mágicos. O poder a mais é um poder geral.', paginaDogma: 27,
  },
  {
    id: 'Bem', nome: 'O bem', titulo: 'Paladinos', livro: 'Deuses de Arton', pagina: 32, energia: 'Positiva', arma: 'Nenhuma', classes: ['paladino'],
    crencas: 'Lutar pela bondade e pela justiça, com respeito a todos os deuses.',
    obrigacoes: 'Nenhuma, além do Código do Herói.',
    dogma: 'Não se associa a devotos de um deus só. O poder a mais é de combate ou de destino.', paginaDogma: 32,
  },
]

/** Deuses menores de exemplo (Deuses de Arton, p. 228 a 233). Clérigos e frades servem a todos. */
const DEUSES_MENORES: Linha[] = [
  {
    nome: 'Gwendolynn', titulo: 'Deusa menor da Liberdade', pagina: 231, status: 3, energia: 'Positiva', arma: 'Cajado de batalha', simbolo: 'Um elo de corrente partido',
    racas: 'dahllan, duende, elfo, elfo-do-mar, eiradaan, galokk, goblin, lefou, minotauro, qareen, kliren, satiro, silfide, velocis', classes: 'bardo, bucaneiro, inventor, ladino', paladinoUnico: true,
    crencas: 'Acabar com a escravidão, a do corpo e a da mente, enfrentar toda submissão forçada e derrubar o que é rígido e ultrapassado.',
    obrigacoes: 'Aceita toda missão para libertar escravos, a não ser que ela signifique a morte ou a ruína dos companheiros.',
  },
  {
    nome: 'Mauziell', titulo: 'Deusa menor das Avós', pagina: 231, status: 4, energia: 'Positiva', arma: 'Bengala (como uma clava)', simbolo: 'Uma cesta de piquenique',
    racas: 'anao, centauro, duende, elfo, gnoll, lefou, qareen, hynne, satiro, tengu', classes: 'arcanista, bardo, cacador, cavaleiro, guerreiro, nobre', paladinoUnico: true,
    crencas: 'Tratar todo mundo como neto, dar o exemplo, ensinar bons modos e guardar as coisas e lembranças que se perderiam.',
    obrigacoes: 'Uma vez por dia, ou por sessão se ela durar mais, pede a alguém ajuda em uma tarefa: perícia com CD 15 + metade do seu nível.',
  },
  {
    nome: 'Tibar', titulo: 'Deus menor do Comércio', pagina: 233, status: 5, energia: 'Qualquer', arma: 'Nenhuma (nem lança Arma Espiritual)', simbolo: 'Um tibar',
    racas: 'anao, elfo, golem, golem-desperto, hynne, kallyanach, kliren, minotauro, nagah, qareen', classes: 'arcanista, bardo, bucaneiro, cacador, guerreiro, inventor, nobre',
    crencas: 'Comprar, vender e trocar. Proteger caravanas e espalhar a prosperidade.',
    obrigacoes: 'Pechincha em todo negócio e gasta por semana ao menos T$ 50 por patamar em itens ou serviços.',
  },
]

const partes = (s: string | undefined) => (s ? s.split(', ') : [])

export const DEVOCOES: Devocao[] = [
  ...DEUSES_MAIORES.map((d): Devocao => ({ ...d, id: d.nome, livro: 'Livro base', racas: partes(d.racas), classes: partes(d.classes) })),
  ...AMPLAS.map((d): Devocao => ({ ...d, racas: [], ampla: true })),
  ...DEUSES_MENORES.map((d): Devocao => ({ ...d, id: d.nome, livro: 'Deuses de Arton', racas: partes(d.racas), classes: partes(d.classes) })),
]

export const devocaoDe = (id: string | undefined): Devocao | undefined => DEVOCOES.find((d) => d.id === id)

/** "devoto de Azgher", "devoto do Panteão". */
export const devotoTexto = (d: Devocao) => (d.id === 'Panteão' ? 'devoto do Panteão' : d.id === 'Arton' ? 'druida de Arton' : d.id === 'Bem' ? 'devoto do bem' : `devoto de ${d.nome}`)

/** Deuses que aceitam druidas e paladinos (livro base, p. 61 e 82; Deuses de Arton, p. 24 a 28). */
const SO_DE: Record<string, string[]> = {
  druida: ['Aharadak', 'Allihanna', 'Megalokk', 'Oceano', 'Tenebra', 'Arton'],
  'paladino-de-marah': ['Marah'],
  paladino: ['Azgher', 'Khalmyr', 'Lena', 'Lin-Wu', 'Marah', 'Tanna-Toh', 'Thyatis', 'Valkaria', 'Bem'],
}
/** Raças livres para escolher qualquer deus (Deuses de Arton, p. 34; golem desperto, Ameaças de Arton; meio-elfo, Heróis de Arton). */
const LIVRES = ['humano', 'meio-elfo', 'meio-orc', 'minauro', 'moreau', 'finntroll', 'golem-desperto']
/** Raças sem lista de deuses nos livros. */
const SEM_LISTA = ['soterrado', 'trog-anao', 'vampiro']

/** A classe que obriga à devoção: clérigos, druidas, frades e paladinos são sempre devotos. O usurpador é clérigo, mas não pode ser. */
export const sempreDevota = (classes: ClasseEscolhida[]) => classes.map((c) => classeDe(c.id)).find((c) => c?.concedidos)

type Permissao = { ok: boolean | null; texto: string }

const basicaDe = (classe: ClasseEscolhida | null) => {
  const c = classeDe(classe?.id)
  return c?.varianteDe ?? c?.id ?? ''
}
/** Deuses a que a classe se limita; sem isso, ela não restringe. */
const limiteDe = (classe: ClasseEscolhida) => (classe.id === 'usurpador' ? [] : (SO_DE[classe.id] ?? SO_DE[basicaDe(classe)]))

/**
 * Se o personagem pode ser devoto, e por quê. `ok` nulo: fica com o mestre. Com mais de uma classe, manda a que tem menos
 * deuses para escolher (livro base, p. 96).
 */
export function podeSerDevoto(d: Devocao, raca: RacaEscolhida | null, classes: ClasseEscolhida[]): Permissao {
  const todas = classes.map((c) => ({ c, r: comUmaClasse(d, raca, c) }))
  const barra = todas.find(({ c, r }) => limiteDe(c) && r.ok !== true)
  return (barra ?? todas.find(({ r }) => r.ok) ?? todas.find(({ r }) => r.ok === null) ?? todas[0])?.r ?? comUmaClasse(d, raca, null)
}

function comUmaClasse(d: Devocao, raca: RacaEscolhida | null, classe: ClasseEscolhida | null): Permissao {
  const c = classeDe(classe?.id)
  const basica = basicaDe(classe)
  const nome = c?.nome.toLowerCase()
  if (c?.id === 'usurpador') return { ok: false, texto: 'O usurpador não pode ser devoto.' }
  if (c?.id === 'santo' && d.id === 'Bem') return { ok: false, texto: 'O santo precisa de um deus.' }
  if (d.paladinoUnico && basica === 'paladino' && c?.id !== 'paladino-de-marah') return { ok: null, texto: 'Este deus menor só tem um paladino por vez: combine com o mestre.' }
  const lista = classe && limiteDe(classe)
  if (d.ampla) {
    const ok = d.classes.includes(basica) && (!lista || lista.includes(d.id))
    return { ok, texto: ok ? 'A sua classe permite.' : `Só para ${d.titulo.toLowerCase()}.` }
  }
  if (lista) return lista.includes(d.id) ? { ok: true, texto: 'A sua classe permite.' } : { ok: false, texto: `Este deus não aceita a classe ${nome}.` }
  if (basica === 'clerigo' || basica === 'frade') return { ok: true, texto: 'A sua classe pode servir a qualquer deus.' }
  if (d.todos) return { ok: true, texto: 'Aceita todas as raças e classes.' }
  const minhas = raca ? [raca.id, ...Object.values(raca.opcoes ?? {}).flat().map((o) => `${raca.id}/${o}`)] : []
  if (d.racas.some((r) => minhas.includes(r))) return { ok: true, texto: 'A sua raça permite.' }
  if (d.classes.includes(basica)) return { ok: true, texto: 'A sua classe permite.' }
  if (raca && LIVRES.includes(raca.id)) return { ok: true, texto: 'A sua raça pode servir a qualquer deus.' }
  if (d.id === 'Thwor') return { ok: null, texto: 'Só se for aceito como duyshidakk: combine com o mestre.' }
  if (raca?.id === 'suraggel') return { ok: null, texto: 'Só se for o deus ligado à sua herança planar: combine com o mestre.' }
  if (classe && Object.values(classe.opcoes ?? {}).includes('abencoada')) return { ok: null, texto: 'Só se for o deus da sua linhagem abençoada: combine com o mestre.' }
  if (raca && SEM_LISTA.includes(raca.id)) return { ok: null, texto: 'Os livros não dizem se a sua raça pode: combine com o mestre.' }
  if (!raca || !c) return { ok: null, texto: 'Depende da raça e da classe.' }
  return { ok: false, texto: 'Nem a sua raça nem a sua classe estão entre os devotos deste deus.' }
}

/** Poderes que o deus pode conceder. */
export const concedidosDe = (d: Devocao) => PODERES.filter((p) => p.deuses?.includes(d.id))

/** Quantos poderes concedidos a classe mais devota daria. */
const porClasse = (classes: ClasseEscolhida[]) => Math.max(1, ...classes.map((c) => classeDe(c.id)?.concedidos ?? 1))

/** Poderes concedidos que a devoção dá: um, dois nas classes devotas (deus menor só tem um), e mais um ao fundamentalista. */
export function quantosConcedidos(d: Devocao | undefined, classes: ClasseEscolhida[], fundamentalista: boolean): number {
  if (!d || d.ampla) return 0
  return d.status ? 1 : porClasse(classes) + (fundamentalista ? 1 : 0)
}

/** PM no lugar do segundo poder concedido, para as classes devotas de um deus menor (Deuses de Arton, p. 231). */
export const pmDoDeusMenor = (d: Devocao | undefined, classes: ClasseEscolhida[], nivel: number) => (d?.status && porClasse(classes) > 1 ? Math.min(nivel, 1 + d.status) : 0)
