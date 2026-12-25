# Mesa de Tormenta20: documentação

Este documento descreve o que o sistema faz, as regras de negócio e onde cada coisa está no código.
O objetivo é facilitar ajustes futuros. Para instalar e rodar, veja o [README](../README.md).

## 1. Visão geral

Mesa virtual para jogar Tormenta20 online com **1 mestre e até 4 jogadores**, cada um no seu computador.
As fichas continuam físicas: o sistema **não** controla inventário e **não calcula** nada pelas regras,
fora a criação de personagem, que calcula atributos, PV, PM e perícias (ver 3.4).
Cada personagem tem só uma **ficha mínima**: PV e PM máximos e os valores totais de atributos e perícias, informados pelo mestre ou pelo próprio jogador.
No box à esquerda do mapa cada um anota o PV e o PM que perdeu ou recuperou.
O foco é rolar dados à vista de todos e mover tokens num mapa com grid.

| Parte | O que faz |
| --- | --- |
| Dados | Testes de perícia/atributo pela ficha, rolagem por expressão, histórico ao vivo, animação 3D, rolagens escondidas do mestre |
| Mapa | Imagem da cena, grid ajustável, tokens arrastáveis, zoom e pan |
| Áreas de efeito | Esfera, cone, linha e quadrado no grid, seguindo os modelos do livro |
| Sessões | Grupos de cenas preparadas com antecedência |
| NPCs | Biblioteca de NPCs reutilizáveis (nome, tamanho, foto, cor, PV e PM) e box do mestre com o PV/PM de cada um na cena |
| Turnos | Box com a ordem dos turnos, de quem é a vez e em qual turno a mesa está |
| Personagens | Os personagens dos jogadores (nome, cor, foto), a ficha mínima (PV/PM máximos e testes) e o PV/PM atuais |
| Habilidades | Magias, combos e poderes de cada personagem: dados, custo em PM, área de efeito com imagem e projétil |

### Arquitetura

É um **monolito de front-end**: um único app React, sem servidor próprio. O "backend" é o Supabase.

```
Navegador (React + Vite + TS)
  ├─ react-konva ............ desenho do mapa, grid e tokens
  ├─ dice-box-threejs ....... animação 3D dos dados (carregada sob demanda)
  └─ supabase-js
        ├─ Postgres + RLS ... dados e permissões
        ├─ Realtime ......... mudanças chegam ao vivo para todos
        ├─ Storage .......... imagens de mapas e tokens (bucket "assets")
        └─ Auth ............. login apenas do mestre
```

As permissões são garantidas **no banco** (RLS e GRANTs), não só na interface.
Esconder um botão no front não basta: se uma regra de acesso mudar, mude a migração.

## 2. Papéis e acesso

### Mestre
- Único usuário com conta no Supabase Auth (e-mail e senha).
- **Toda conta logada é tratada como mestre** (`to authenticated` nas policies).
  Por isso os cadastros novos ficam desligados no painel do Supabase.
- Pode tudo: criar e apagar personagens, preencher as fichas (os jogadores também podem, ver abaixo), NPCs, sessões, cenas e tokens; mover qualquer token; ajustar o grid;
  escolher a cena que os jogadores veem; fazer rolagens escondidas; limpar o histórico.

### Jogador
- Não faz login. Abre o site, escolhe um personagem na tela inicial e entra. Não cria personagens (ver 3.4).
- A escolha fica no `localStorage` do navegador (`rpg.me`). "Sair" apaga a escolha.
- Não há trava contra dois jogadores escolherem o mesmo personagem. Entre amigos isso foi considerado aceitável.
- Se o personagem escolhido for apagado pelo mestre, o jogador volta para a tela de escolha.
- Na aba **Personagem** (`src/components/PlayerPanel.tsx`) o jogador edita o próprio personagem:
  - **Imagem do token**: envia uma imagem (PNG, JPG, WebP ou GIF, até 5 MB) ou remove a atual. É a mesma imagem do
    personagem que o mestre define em Personagens, usada pelos tokens dele em todas as cenas.
  - **Tamanho do token**: 0,5 a 6 quadrados. Muda os tokens do personagem em **todas as cenas**; quando o mestre coloca o
    personagem numa cena nova, o token já entra com esse tamanho. Só aparece quando o token está na cena atual.
  - **Ficha**: o mesmo editor do mestre (ver 3.4), sem o botão Fechar.
- Na aba **Inventário** ele cuida dos próprios itens e T$ e dos do inventário geral (ver 3.4.2).
- No box **PV e PM**, à esquerda do mapa, o jogador informa o que o próprio personagem perdeu ou recuperou (ver 3.4).

### O que o banco permite para jogadores (papel `anon`)

| Tabela | Ler | Criar | Alterar | Apagar |
| --- | --- | --- | --- | --- |
| characters | tudo (inclui `sheet`) | não | só `sheet`, `image_url`, `poder_magia`, `hp`, `hp_max`, `hp_temp`, `mp`, `mp_max` e `mp_temp`. A ficha precisa ser um objeto JSON de até 16 KB e a imagem um arquivo do Storage do projeto | não |
| scenes | tudo | não | não | não |
| tokens | tudo | só de ajudante (`dono_id` preenchido, sem `character_id` nem `npc_id`, imagem do Storage ou de `/sprites/`) | só `x`, `y` e `size` (0,5, 1, 2, 3, 4 ou 6), e só de tokens com `character_id` ou `dono_id` | só de ajudante |
| rolls | só `is_hidden = false` | só com `is_hidden = false` | não | não |
| areas | tudo | sim | não | sim (qualquer uma; a interface limita às próprias) |
| scene_images | tudo | não | não | não |
| habilidades | tudo | sim | sim | sim (a interface limita ao próprio personagem) |
| magias | tudo | não | não | não |
| parceiros | não | não | não | não |
| personagem_parceiros | tudo (só o que já foi acoplado) | não | não | não |
| itens | tudo | sim | sim | sim (a interface limita ao próprio inventário e ao geral) |
| bolsas | tudo | não | só pela função `mexer_tibares` (a interface limita à própria e à geral) | não |
| auras | tudo | sim | não | sim (qualquer uma; a interface limita às que lançou e às que estão nele) |
| tracks | tudo | não | não | não |
| music_state | tudo | não | não | não |
| playlists, playlist_tracks | não | não | não | não |
| sessions | não | não | não | não |
| npcs | não | não | não | não |
| npc_vitals | não | não | não | não |
| turnos | tudo | não | não (a iniciativa dele entra por um gatilho em `rolls`) | não |
| função `set_active_scene` | não executa | | | |
| funções `mexer_tibares` e `mexer_quantidade` | executa (inventário, ver 3.4.2) | | | |
| função `server_now` | executa (relógio do servidor, para a música) | | | |
| storage `musicas` | leitura pública por URL | não | não | não |
| storage `assets` | leitura pública por URL | não | não | não |
| storage `jogadores` | leitura pública por URL | sim, só nas pastas `tokens/` e `habilidades/`, só imagens até 5 MB | não | não |

Observação: o banco deixa um jogador mover e redimensionar o token de **qualquer** personagem, editar a ficha e a imagem de
**qualquer** personagem e apagar qualquer área. A restrição ao próprio personagem é feita na interface (`MapView` e aba
Personagem), porque jogadores não têm identidade no banco. Quem tiver o endereço do site consegue, com conhecimento técnico,
alterar a ficha de outro personagem pela API. Entre amigos isso foi considerado aceitável; se deixar de ser, a saída é dar a cada
personagem um código secreto e validar as alterações numa função do banco.

## 3. Regras de negócio

### 3.1 Dados

As cores do chat seguem os papéis da mesa toda (ver 3.9), e o fundo escuro das mensagens é só leitura.

Os dados ficam no **chat de rolagens**, um box que ocupa a aba Mesa do painel da direita: histórico em cima
e, embaixo dele, o formulário. O formulário tem dois modos, escolhidos nas abas acima do campo (a escolha fica salva no navegador, `rpg.diceMode`):

**Teste de perícia/atributo** (padrão)
- O seletor lista só o que foi preenchido na ficha do personagem (ver 3.4): atributos primeiro, depois as perícias
  em ordem alfabética, com os ofícios no meio delas (ex.: "Ofício (Ferreiro)"). Cada opção mostra o valor da ficha.
- **Modificador**: campo livre para bônus ou penalidade da situação (magias, condições). Aceita inteiro positivo ou
  negativo; vazio vale 0. Não é zerado depois de rolar, porque esses efeitos costumam durar vários testes.
- A rolagem é `1d20 + valor da ficha + modificador`, gravada como expressão comum (ex.: `1d20+15+2`), então o
  histórico, o 20/1 natural e a animação funcionam igual.
- A descrição é montada sozinha: nome do teste, `mod +2` quando houver modificador e a observação opcional
  (ex.: "Fortitude · mod +2 · contra veneno").
- O jogador usa a ficha do próprio personagem. O mestre escolhe o personagem num seletor; a rolagem sai como "Mestre"
  e o nome do personagem entra na descrição (ex.: "Percepção · Tuk"). A opção de rolagem escondida vale também aqui.
- Se a ficha estiver vazia, aparece um aviso: para o jogador, que preencha na aba Personagem; para o mestre, em Personagens → Ficha.

**Rolagem comum:** o campo de expressão descrito abaixo. Não há botões prontos de d4, d6 etc.: todos digitam a rolagem.

**Expressões aceitas** (`src/lib/dice.ts`, função `rollExpression`):

| Exemplo | Significado |
| --- | --- |
| `1d20+5` | um d20 mais 5 |
| `2d6+1d4-1` | vários grupos e modificadores somados ou subtraídos |
| `d20` | quantidade omitida vale 1 |
| `d%` | d100 |
| `2d20kh1` | rola 2d20 e fica com o maior (`kh` = keep highest; `k` sozinho também) |
| `2d20kl1` | rola 2d20 e fica com o menor |

**Somar ou Individual:** botão abaixo do campo de expressão. Começa sempre em **Somar** (a escolha não fica salva).
- **Somar:** `2d20+34` soma os dois d20 e o 34, com um total só.
- **Individual** (`rollIndividual`): `2d20+34` vira `1d20+34` duas vezes, cada uma com o seu total, para regras como
  "role dois dados e escolha o melhor". Quem rola escolhe qual vale; o sistema mostra todos os totais.
  - O número de rolagens é a quantidade de dados do **primeiro** grupo (até 20); o resto da expressão é rolado de novo em cada uma.
    Ex.: `2d20+1d6+5` = `1d20+1d6+5` duas vezes.
  - `kh`/`kl` no primeiro grupo dá erro, porque os dois pedem coisas opostas.
  - É **uma** linha em `rolls`: `detail` = `1d20 [17] + 34 = 51 | 1d20 [4] + 34 = 38`, `total` = o maior e `nat` = nulo.
    A tela separa o detalhe com `lerIndividuais`, que também destaca o total de cada 20 ou 1 natural.
- Os testes de perícia rolam um dado só, então a escolha não muda nada neles.

- Espaços são ignorados e maiúsculas viram minúsculas.
- Limites: de 1 a 100 dados por grupo, de 2 a 1000 lados.
- Erros aparecem em português abaixo do campo (ex.: `Não entendi "abc"`).
- O sorteio usa `crypto.getRandomValues` com rejeição para não ter viés.
- **A rolagem é calculada no navegador de quem rola** e o resultado pronto é gravado no banco.
  Entre amigos isso basta; se um dia for preciso impedir trapaça, mova o sorteio para uma Edge Function.

**Detalhe gravado** (coluna `detail`): texto como `2d20kh1 [17, (4)] + 1d6 [3] + 5`.
Valores entre parênteses foram descartados por `kh`/`kl`. Esse texto também alimenta a animação 3D,
então se o formato mudar, ajuste `src/lib/diceAnim.ts`.

**20 e 1 naturais** (coluna `nat`): marcados só quando a expressão tem **exatamente um** grupo de d20 e
esse grupo mantém **um** dado. Ex.: `1d20+5` e `2d20kh1` marcam; `3d20` não marca.
Tormenta20 tem margens de ameaça diferentes por arma; o sistema destaca apenas o 20 e o 1 naturais.

**Descrição:** texto opcional (ex.: "Ataque") gravado na coluna `label`.

**Autor:** jogadores rolam com o nome do personagem e o `character_id`. O mestre rola como "Mestre" e sem `character_id`.

**Rolagem escondida:** só o mestre tem a opção. Fica gravada com `is_hidden = true` e o banco não a entrega
para jogadores, nem na leitura nem pelo Realtime. Na tela do mestre aparece com fundo mais claro e o selo "escondida".

**Histórico:** mostra as 150 rolagens mais recentes como num chat, da mais antiga (em cima) para a mais nova (embaixo).
Mensagem nova rola o chat para o fim, a não ser que a pessoa tenha subido para ler as antigas; a própria rolagem sempre
leva ao fim. Tem duas abas:
- **Todos:** todas as rolagens que a pessoa pode ver.
- **Minhas:** para jogadores, as rolagens do seu personagem; para o mestre, as rolagens feitas como "Mestre".

**Limpar:** botão só do mestre; apaga todas as rolagens.

### 3.2 Animação 3D dos dados

Arquivos: `src/components/DiceOverlay.tsx` e `src/lib/diceAnim.ts`. Biblioteca: `@3d-dice/dice-box-threejs`.

- Toda rolagem **nova** que chega ao histórico é animada em todas as telas que a recebem.
  As rolagens que já existiam quando a página abriu não são animadas.
- Os dados param **nos valores reais** da rolagem (notação predeterminada `2d20+1d6@17,4,3`).
  Todos veem o mesmo resultado; a animação não sorteia nada.
- O **d100 cai como dois dados**: o de dezenas (00 a 90) e um d10 de unidades (0 a 9). Ex.: 47 = 40 e 7,
  7 = 00 e 7, 100 = 00 e 0. O histórico continua mostrando só o resultado final.
- Só são animados d4, d6, d8, d10, d12, d20 e d100, até 30 dados na tela por rolagem (cada d100 conta como dois).
  Outros dados (ex.: d3) e
  rolagens maiores aparecem só no histórico.
- Os dados saem na cor do personagem que rolou; as rolagens do mestre usam vermelho.
- Os dados aparecem **apenas sobre a área do mapa** (incluindo as faixas pretas laterais), nunca sobre o painel.
- Ao parar, aparece um destaque com quem rolou, a descrição e o total (no modo Individual, todos os totais); tudo some depois de cerca de 2,2 s.
- Se chegar uma rolagem nova durante uma animação, a anterior é interrompida.
- Cada pessoa pode desligar a animação no chat de rolagens ("Animação 3D"), salvo no navegador (`rpg.diceAnim`).
- A biblioteca (~140 KB comprimidos) só é baixada na primeira animação.

### 3.3 Mapa, grid e tokens

Arquivo: `src/components/MapView.tsx`.

**Mapa**
- A imagem da cena é desenhada no tamanho original; as coordenadas de tudo são em **pixels da imagem**.
- Cena sem imagem usa uma área cinza de 2100 × 1400.
- Ao abrir uma cena, o mapa é enquadrado inteiro na tela. Se a área do mapa mudar de tamanho antes de a pessoa mexer no zoom
  ou na posição (ex.: a box dos NPCs aparece), ele é enquadrado de novo.
- Roda do mouse dá zoom (de 5% a 800%) em torno do cursor.
  Zoom e posição são de cada pessoa e não são sincronizados.
- **Mãozinha e ponteiro** (barra à esquerda do mapa, salvo no navegador; o padrão é o ponteiro):
  - **Mãozinha**: arrastar o fundo (ou uma imagem livre, ou um token que a pessoa não pode mover) move o mapa. Arrastar um
    token que a pessoa pode mover move o token (e a seleção, se ele fizer parte dela), como no ponteiro.
  - **Ponteiro**: arrasta tokens (e, para o mestre, imagens livres); arrastar no fundo abre o laço de seleção.
  - Segurar **Espaço** vale como mãozinha e segurar **Shift** vale como ponteiro, qualquer que seja a ferramenta
    escolhida (inclusive a de área); ao soltar, volta a anterior. Não vale enquanto se digita num campo, e o espaço
    só é capturado com o mouse sobre o mapa.

**Grid** (configurado por cena)
- `grid_size`: tamanho da célula em pixels da imagem (10 a 300, passo 0,5).
- `grid_offset_x` / `grid_offset_y`: deslocamento para alinhar as linhas ao desenho (0 até o tamanho da célula).
- `grid_color`, `grid_opacity` e `grid_visible`.
- As linhas têm sempre 1 pixel na tela, independente do zoom.
- Fluxo recomendado: ajustar primeiro o tamanho, depois o deslocamento.
- Os ajustes aparecem na hora para o mestre e são gravados após 300 ms sem mexer (`Table.tsx`, `updateGrid`).

**Tokens**
- Posição `x`, `y` = canto superior esquerdo do token, em pixels da imagem.
- Tamanho em quadrados: 0,5, 1, 2, 3, 4 ou 6 (ex.: 2 = ocupa 2×2; 6 = Colossal, 9 m). O mestre muda qualquer token na aba Cena; o jogador muda o do
  próprio personagem na aba Personagem (em todas as cenas). Um personagem colocado numa cena nova entra com o tamanho dos
  outros tokens dele.
- Ao soltar um token, ele **encaixa no grid** (arredonda para a célula mais próxima).
- Quem pode arrastar: o mestre arrasta todos; o jogador só o token do próprio personagem e os **ajudantes** dele.
- **Ajudantes** (`tokens.dono_id`): tokens que uma habilidade conjurou (ver 3.8). Não são NPCs da biblioteca.
- Visual: com imagem, a imagem é desenhada **inteira, sem borda nem recorte**, mantendo a proporção
  (as artes já têm moldura). Sem imagem, um círculo na cor com as iniciais. O nome aparece abaixo e
  cresce quando o mapa está longe, até ter 10 pixels na tela (`NOME_MIN` em `MapView`). O limite é 0,42 de uma casa,
  para os nomes vizinhos não se cobrirem no celular.
- Token selecionado ganha um contorno amarelo tracejado (só na tela de quem selecionou).
- **Seleção de vários:** com o ponteiro, arrastar a partir do fundo (ou de uma área de efeito) desenha um retângulo que
  seleciona todos os tokens que ele toca. Só tokens (nunca imagens nem áreas) e só os que a pessoa pode mover. Para
  começar o laço em cima de uma imagem livre, segure Shift. Clicar no fundo limpa a seleção (nas duas ferramentas); clicar num token seleciona só ele.
- **Tirar da cena** (só o mestre): com tokens selecionados, o botão "Tirar token" na barra à esquerda do mapa ou a tecla
  **Delete**. Com mais de um, pede confirmação. Também dá para tirar pelo ✕ da aba Cena (ver 3.6). O token some na hora na
  tela de quem tirou (`removeTokens` em `Table.tsx`); se o banco não apagar, ele volta e aparece um aviso.
- **Arraste em grupo:** arrastar um token selecionado leva todos os selecionados, mantendo a formação: o arrastado encaixa no
  grid e os outros andam a mesma distância (e encaixam também). A régua mostra a distância do token arrastado. O mestre
  grava o grupo num comando só (upsert), para as outras telas receberem todos juntos.
- **Régua de movimento:** enquanto o token é arrastado, uma seta na cor do token vai da casa de origem até a
  casa onde ele vai encaixar, com a distância em quadrados e metros. Segue a regra da linha de área: o caminho
  é desenhado só reto ou a 45° (diagonal primeiro, depois reto) e cada passo na diagonal custa o dobro
  ("mover-se na diagonal custa o dobro"). Por isso a distância é |colunas| + |linhas|: 3 casas na diagonal
  = 6 quadrados = 9 m. A seta só aparece para quem arrasta e some ao soltar. Terreno difícil e obstáculos
  não são considerados.
- Ao mover, a tela de quem moveu atualiza na hora e o banco é gravado; os outros recebem pelo Realtime.
  O movimento é transmitido só ao soltar, não durante o arraste.
- **Animação nas outras telas:** quando chega a nova posição de um token, ele desliza do ponto antigo ao novo
  em vez de "teleportar", pelo mesmo caminho da régua (diagonal primeiro, depois reto). A duração é de
  ~0,12 s por quadrado, entre 0,3 s e 1,5 s. Quem arrastou não vê animação (o token já está no lugar), e um
  token que a pessoa está arrastando não é interrompido. Ao abrir uma cena, os tokens aparecem já no lugar.

### 3.4 Personagens

Arquivo: aba **Personagens** em `src/components/GmPanel.tsx` (`CharactersTab`).
- Campos usados: nome, cor, imagem, ficha e PV/PM. A ordem segue a coluna `sort` (ordem de criação).
- Cores padrão de novos personagens alternam entre 6 cores.
- **Criar personagem** (`src/components/CreateCharacter.tsx`): botão na tela inicial e em **+ Novo personagem** na aba. Só o
  mestre cria, porque o banco não deixa o `anon` inserir em `characters`; sem login, o botão da tela inicial leva ao login e a
  janela abre em seguida. Nada é gravado antes de **Criar personagem**.
  - **Etapas**, na ordem do livro base (p. 16), com as regras opcionais no meio: Atributos, Raça, Classe, Origem, Divindade, Idade e
    complicações, Perícias, Distinções, Poderes (com parceiros e montarias) e Toques finais (PV, PM e o que vai para a aba Habilidades). Dá para abrir qualquer uma a qualquer hora; o número
    fica dourado quando nada falta nela. Criar com algo faltando leva à etapa e diz o que é. Equipamento fica na ficha física e
    as magias entram pela biblioteca.
  - **Atributos** (`src/lib/atributos.ts`; livro base, p. 17), em três modos: **Pontos** (10 pontos; −1 devolve 1, e 1, 2, 3 e 4 custam 1, 2, 4 e 7),
    **Rolagem** (4d6 sem o menor, seis vezes; enquanto a soma dos atributos for menor que 6, o menor é rolado de novo; os valores
    são distribuídos livremente) e **Digitar** (valores prontos, antes da raça). Sobrar pontos não impede criar.
    Do Heróis de Arton (p. 280 e 281) há também 5 ou 15 pontos e as rolagens clássica (3d6), épica (3d6 + 6 sem o menor), Valkaria (7d6
    distribuídos), Khalmyr (3, 3, 2, 1, 0 e −1, sem rolar) e Nimb (7d20 sem o menor).
  - **Raça** (`src/lib/racas.ts`): 17 do livro base, as 29 da Tabela A-1 do Ameaças de Arton (p. 416), as 5 do Heróis de
    Arton (duende, eiradaan, galokk, meio-elfo e sátiro, p. 8 a 15) e as 5 do Bestiário de Arton (elfo-do-gelo, lâmia, manotauro, salamandra e vampiro; o livro se contradiz em duas, e o mestre
    decidiu: manotauro com Sab −1, da Tabela A-1, p. 183, e vampiro com +1 em dois atributos, da descrição, p. 162). As Bênçãos Vampíricas são poderes do tipo Raça. Os modificadores são
    somados aos atributos e a ficha recebe o **total**. Bônus à escolha e opções fechadas (herança, chassi, bênçãos…) são
    botões; escolhas abertas (perícias, poder, magia) vão num campo de texto. Os "+1 em dois atributos" de minauro, moreau e
    golem podem cair no atributo que a raça já aumenta, porque o livro não proíbe (no meio-orc, proíbe).
    O suraggel pode trocar a herança comum por uma das 22 heranças planares (Deuses de Arton). **Raças Abertas** (Heróis de Arton)
    deixa mudar de atributo os modificadores fixos da raça; o que mudou fica em `raca.abertos`.
  - **Classe** (`src/lib/classes.ts`): 14 do livro base, treinador e 14 variantes do Heróis de Arton, e o frade do Deuses de Arton.
    Também há a variante paladino de Marah (Deuses de Arton). Mostra as habilidades fixas; magias, escolas e afins vão no campo de texto.
  - **Multiclasse** (`Multiclasse.tsx`; livro base, p. 35): outras classes com o nível de cada uma, 20 no total. A **primeira** classe dá
    os PV iniciais, as perícias e as proficiências; as outras entram com os PV de um nível seguinte. Os PM somam, e o mesmo atributo não
    soma duas vezes nos PM (p. 226). O nível de personagem vale para perícias, patamar e poderes gerais; o "nível" pedido por um poder de classe
    é o daquela classe. Entre duas classes, manda a devoção com menos opções (p. 96). Variantes da mesma básica não se misturam.
  - **Idade e complicações** (`src/lib/opcionais.ts`, `EscolherOpcionais.tsx`; Heróis de Arton, p. 282 a 291): regras opcionais que **só o
    mestre marca**. Sete idades (a padrão, jovem, não muda nada) e 73 complicações: gerais, de classe e de idade. Uma comum, no máximo,
    em troca de um poder geral; as de idade seguem a faixa. Entram nas contas só os efeitos fixos (PV, PM, perícias e atributos). Criança não
    tem origem; velho e ancião não usam Aumento de Atributo em Força, Destreza e Constituição.
  - **Distinções** (`src/lib/distincoes.ts`, `EscolherDistincoes.tsx`): 59, do Heróis e do Deuses de Arton. **Só o mestre admite.** O site
    não resume a exigência de entrada: cita a página. Quem entra recebe a marca e pode pegar os poderes da distinção, do 5º nível em diante,
    no lugar de um poder geral ou de classe. Requisito que depende da história aparece como aviso e não barra.
  - **Origem** (`src/lib/origens.ts`): 35 do livro base (dois benefícios da lista), 30 do Heróis de Arton (benefício único, vem
    inteiro), as 66 **regionais** do Atlas de Arton (p. 470 a 479, também inteiras) e "Origem própria". Golem, golem desperto e mashin não
    têm origem. A regional mostra a região, que também serve na busca, e o site não confere se o personagem é de lá. O benefício que é um
    poder à escolha se marca em Poderes; o +1 em atributo entra nas contas (`origem.atributo` guarda qual, no Aspirante a Herói). Bônus
    que depende do equipamento (Amazona de Hippion, Nobre Zakharoviano) fica só no texto.
  - **Divindade** (`src/lib/deuses.ts`): os 20 deuses do livro base (p. 96 a 105), três deuses menores (Gwendolynn, Mauziell e
    Tibar) e as três devoções amplas do Deuses de Arton (Panteão, Arton e o bem). Mostra crenças, obrigações, energia, arma e poderes concedidos. É opcional, menos para clérigo,
    druida, frade e paladino. Raça ou classe que o deus não aceita **só avisa**. O devoto escolhe um poder concedido (dois
    nessas quatro classes) e o **fundamentalista** (Deuses de Arton, p. 11), um a mais, com o dogma dele. Eles não contam entre os
    poderes da classe. Devoção ampla não dá poder concedido: soma 2 PM por patamar.
    Deus menor tem um poder concedido só.
  - **Perícias**: as da classe, a quantidade da lista da classe, uma por ponto de Inteligência e "Outras" (raça, poder, habilidade),
    sem limite. Cada perícia conta em uma fonte só. Origem do Heróis de Arton que repete uma treinada dá outra da lista da classe.
  - **Poderes de classe** (`src/lib/poderesClasse.ts`): 635, das 14 classes do livro base (com os do Heróis de Arton), do treinador e
    do frade. A variante usa os da classe básica. Aparecem os da classe do personagem, mas dá para ver os de outra (Alma Livre,
    Cavaleiro Sagrado, Paladino do Reino, vassalo): sem um acesso desses, o site avisa que falta ser da classe. Ao trocar de
    classe, saem os poderes da antiga. A janela mostra quantos poderes a classe dá até o nível (um por nível a partir do 2º; o
    vassalo tem os seus níveis) e quantos foram escolhidos, sem impedir de passar.
    **Aumento de Atributo** soma +1 por escolha, cada atributo no máximo uma vez por patamar (níveis 1, 5, 11 e 17).
  - **Poderes gerais** (`src/lib/poderes.ts`): 414, de combate, destino, magia, concedidos, Tormenta, raça e grupo, do livro base, Heróis,
    Deuses, Ameaças, Bestiário e Atlas de Arton. Pré-requisito que falta aparece apagado, no fim da lista, com o que falta:
    o mestre ainda pode escolher ("Escolher mesmo assim"), o jogador não. Não há limite de quantidade.
    Os de raça aparecem na própria etapa Raça e, em Poderes, o tipo Raça abre nos da raça escolhida.
  - **Habilidades com PM** (`src/lib/gastos.ts`): ao criar, tudo que o personagem tem e gasta PM (classe até o nível, raça, origem e
    poderes) entra na aba Habilidades, em Outras, com o custo (ver 3.8). Se essa gravação falhar, o personagem fica criado e há um aviso.
  - **Cálculo** (`src/lib/personagem.ts`): PV, PM e valor das perícias (metade do nível + atributo + treino + bônus fixos). Perícia que
    só vale treinada fica vazia sem treino. Os poderes que mudam atributos (Aumento de Atributo, heranças do feiticeiro) entram antes da conta. PV e PM podem ser trocados antes de criar; o personagem começa cheio.
    **Não entram**: penalidade de armadura, tamanho, bônus condicionais, trocas de atributo, a perda de Carisma por poderes da Tormenta
    (há um aviso) e o que foi escrito em campo de texto. Depois de criado, só **Subir de nível** e **Editar escolhas** mexem nos números.
  - **Livro**: raça, classe, habilidade, origem e poder mostram de que livro e página vêm (`src/lib/livros.ts`). "Livro base" é o
    Tormenta20 Edição Jogo do Ano. Habilidade que a variante herda cita o livro base.
  - Os textos são resumos próprios, porque o site é aberto a quem tem o link: não cole o texto dos livros.
- **Subir de nível** (`src/components/EvoluirPersonagem.tsx`, `src/lib/evolucao.ts`): botão no topo da ficha, para o mestre e para o
  jogador dono dela. Regras do livro base, p. 35: PV e PM da classe, metade do nível nas perícias, treino maior no 7º e no 15º, as
  habilidades do nível e a escolha do poder. Mostra todos os poderes gerais e os da classe, e os que não cumprem requisito vêm apagados.
  - Os números mudam **só pela diferença** entre o nível antigo e o novo: o que foi ajustado à mão continua. Os PV e PM atuais sobem
    junto. Perícia vazia continua vazia, a não ser que passe a ser treinada.
  - O que é novo e gasta PM entra na aba Habilidades (dá para desmarcar). Se a Inteligência sobe, a janela pede a perícia treinada.
    Parceiro ou montaria que muda de nível é só avisado: o mestre ajusta na ficha.
  - O nível pode ir para a classe atual, para outra que o personagem já tenha ou para uma **nova** (multiclasse), com as escolhas do 1º nível
    dela. Classe nova que é sempre devota pede a divindade ali mesmo.
  - Subir sem escolher o poder pede confirmação.
- **Editar escolhas** (mesma janela): classes, níveis, raça, origem, divindade, idade e complicações, perícias treinadas, distinções e
  poderes (idade, complicações e distinções, só o mestre muda), a qualquer hora, inclusive
  para voltar um nível. Os números seguem a diferença, com a opção de não mexer neles. A ficha que não foi criada pelo site precisa
  marcar antes a classe e o nível atuais; isso só registra, sem mudar números, e já traz um palpite das perícias treinadas.
- Apagar um personagem apaga os tokens dele em todas as cenas; as rolagens antigas ficam, sem vínculo.
- **PV e PM** (colunas `hp_max`/`mp_max` para os máximos e `hp`/`mp` para os atuais; nulo = não preenchido):
  - Os **máximos** ficam na ficha (seção "Pontos de vida e de mana"), gravados junto com ela no "Salvar ficha".
    Inteiros de 0 a 9999. A criação e o subir de nível os calculam; fora isso, são digitados, copiados da ficha física.
  - Os **atuais** ficam no box **PV e PM**, à esquerda do mapa (`src/components/VitalsPanel.tsx`). A barra **só mostra**
    (ex.: `12 / 20`) e não é editável. Embaixo dela, um campo recebe a quantidade: **Perder** (ou Enter) diminui do atual e
    **Recuperar** soma, até o máximo (quem já está acima dele fica como está).
    O atual pode ficar negativo (até -9999), porque em Tormenta20 o PV pode ficar abaixo de 0; o número fica avermelhado.
    Atual ainda não preenchido: o botão "Começar com N" usa o máximo da ficha. Sem máximo preenchido aparece `/ ?`.
    A seta recolhe o box (salvo no navegador, `rpg.pvPmBox`).
  - **PV e PM temporários** (colunas `hp_temp`/`mp_temp`, inteiros de 0 a 9999, 0 = nenhum): pontos a mais que não
    contam para o máximo (ex.: 100 de PV e mais 50 temporários). Ficam num campo `+` ao lado da barra.
    A barra é uma só: o atual (vermelho/azul) e, emendado nele, o temporário (verde no PV, roxo no PM). A barra vai até
    o máximo, ou até atual + temporário quando isso passa do máximo.
  - **Perdas saem primeiro dos temporários** (`src/lib/vitals.ts`): a perda é tirada antes
    do temporário e só o que sobra diminui o atual (100 de PV + 50 temp., perder 20 deixa 100 + 30). Ganhos vão para o
    atual. O gasto de PM das habilidades segue a mesma regra, e o PM disponível para usar é atual + temporário.
  - O jogador vê e edita só o próprio personagem; o mestre vê e edita todos, com nome e imagem.
  - Na tela do mestre cada personagem ocupa **uma linha**, com as barras de PV e PM lado a lado (`VitalsRow`), para o combate
    caber na tela. Clicar numa barra abre embaixo dela o campo com Perder, Recuperar e o temporário; clicar de novo fecha.
  - Todos recebem as mudanças ao vivo pelo Realtime da tabela `characters`.

**Ficha** (botão "Ficha" em cada personagem; listas em `src/lib/sheet.ts`)
- O mestre preenche aqui; o jogador preenche a do próprio personagem na aba **Personagem**. Os dois editam a mesma ficha
  (quem salvar por último vale). Os valores são os **totais** que já estão na ficha física (ex.: SAB 6, Fortitude 15);
  o editor não soma atributo, nível nem treinamento (só a criação do personagem faz isso).
- Atributos: Força, Destreza, Constituição, Inteligência, Sabedoria e Carisma (como em Tormenta20 Edição Jogo do Ano,
  onde o atributo já é o valor somado ao teste).
- Perícias: as 28 do livro (Acrobacia a Vontade) mais **Ofício**, que pode ter várias entradas com nome livre
  ("+ Ofício": Ferreiro, Alquimista…).
- Campo vazio = não informado; o teste não aparece no seletor do jogador.
- As edições ficam num rascunho na tela e só vão ao banco no botão **Salvar ficha** (uma única gravação).
  "Descartar" volta ao que está salvo; "Fechar" pede confirmação se houver alterações não salvas.
  Ofício sem nome e sem valor é ignorado; valores que não são inteiros impedem o salvamento com uma mensagem.
- Guardado na coluna `characters.sheet` (jsonb), no formato
  `{"atributos":{"sab":6},"pericias":{"fortitude":15},"oficios":[{"nome":"Ferreiro","valor":8}]}`.
  As chaves de atributo e perícia são os `id` de `ATRIBUTOS` e `PERICIAS` em `src/lib/sheet.ts`;
  mudar um `id` lá apaga o valor das fichas já preenchidas.
- Quem foi criado pela janela tem também a parte da criação: `raca`, `classe` (com `nivel` e `opcoes`), `origem`, `divindade` (id da devoção),
  `fundamentalista`, `poderes` e `treinadas`, e, só quando usados, `multiclasse` (as classes além da primeira), `distincoes`, `idade` e `complicacoes`. Ex. de `sheet.raca`: (`{"id":"moreau","livres":["des","int"],"opcoes":{"heranca":["raposa"]},"notas":"…"}`),
  Aparece recolhida no topo da ficha (`PersonagemResumo.tsx`), só para leitura. Salvar a ficha a preserva. Mudar um `id` nas
  listas (ou o nome de um poder ou origem, de onde o `id` sai) perde a escolha de quem já foi criado.

### 3.4.1 Parceiros e montarias

- **Catálogo** (tabela `parceiros`): 192 itens dos cinco livros: tipos de parceiro, parceiros especiais, montarias, familiares, mascotes,
  capangas, mercenários e engenhômatos. **Só o mestre lê**, e quem garante é o banco: o `anon` não tem GRANT nem policy.
- **Os textos do catálogo não ficam no código nem na migração**, porque o site e o repositório são abertos. São um arquivo SQL à parte
  (`0029_dados.sql`, nos arquivos do projeto), que se roda depois do `0029_parceiros.sql`; rodar de novo só atualiza o catálogo.
  No código (`src/lib/parceiros.ts`) há só ids e critérios.
- **Acoplar** (`ParceiroLibrary.tsx`): na ficha, o mestre abre **+ Parceiro ou montaria**, busca, escolhe o nível e acopla. Na ficha
  (`ParceirosDaFicha.tsx`) ele muda o nível, dá nome próprio, anota e tira; grava na hora, sem o "Salvar ficha". O jogador só lê.
- Acoplar **copia** os textos para `personagem_parceiros`, pelo gatilho `copiar_parceiro`, e **só até o nível atual**: os benefícios
  dos níveis seguintes não chegam ao jogador. `nota_mestre` nunca é copiada. Mudar o catálogo não muda o que já está nas fichas,
  até o nível ser trocado. Item sem efeitos (Aspecto de Sszzaas, Falso Amigo) é só para o mestre ler.
- **Na criação** (`EscolherParceiros.tsx`), a seção aparece quando raça, classe, origem ou poder dá um parceiro ou montaria permanente, e só
  com as opções que aquele benefício permite, já no nível certo. Escolher é opcional. Quando a classe deixa optar entre
  dois caminhos (Caminho do Cavaleiro, Bênção da Justiça), o site não sabe qual foi e avisa. Ajuda temporária (magias, Autoridade Feudal,
  Título) não entra: o mestre acopla quando acontecer.
- O site não aplica os bônus, não confere o limite de parceiros e não sobe o nível deles sozinho.

### 3.4.2 Inventário e Tibares

- Um inventário **por personagem** e um **geral**, do grupo. Cada um tem uma lista de itens e um total de **Tibares (T$)**.
- **Item**: um texto (até 200 letras), quantidade opcional e valor opcional, de uma unidade, em T$ (aceita centavos: `0,5`). Com quantidade,
  a lista mostra − e +. Em 0 o item fica apagado na lista, até alguém pôr mais ou apagar.
- **Tibares**: digita-se quanto e escolhe **Gastar** ou **Receber**. Não dá para gastar mais do que há.
- **Onde**: o jogador tem a aba **Inventário**, com o dele e o geral. O mestre abre o de cada um no botão **Inventário** da aba Personagens
  e tem o geral no fim dela. Em **Editar**, "Onde está" passa o item inteiro para outro inventário: o jogador, entre o dele e o geral; o mestre, entre todos.
- Tudo grava na hora, sem o "Salvar ficha", e não fica em `characters.sheet`.
- T$, − e + são somados **no banco** (`mexer_tibares`, `mexer_quantidade`), para duas pessoas mexendo juntas no geral não apagarem a conta uma da outra.
- O valor do item é só informação: o site não desconta T$ ao adicionar um item nem calcula carga.

### 3.5 NPCs (biblioteca)

Janela aberta pelo botão **Biblioteca** da box **NPCs**, à esquerda do mapa, só na tela do mestre (`src/components/NpcLibrary.tsx`). Tabela `npcs`.
- Tem busca por nome (ignora acentos e maiúsculas), **Criar** e, em cada NPC, **Editar** (que também apaga) e **Adicionar na cena**.
  Criar e editar abrem outra janela por cima; nada é gravado antes de Criar ou Salvar.
- **Adicionar na cena** põe um token na cena que o mestre está vendo, sempre no **meio do tabuleiro** (centro da imagem do
  mapa, não da tela). Se o meio estiver ocupado, vai para a casa livre mais perto. A janela continua aberta para adicionar vários.
- Cada NPC salvo tem nome, tamanho, foto (opcional), cor (usada quando não há foto) e PV e PM máximos (opcionais, 0 a 9999).
- Colocar um NPC numa cena **copia** nome, tamanho, foto e cor para o token, que guarda o vínculo em `npc_id`.
  **Mudar o NPC depois não altera os tokens já colocados**, com exceção do PV e do PM (abaixo).
- Apagar um NPC da biblioteca não apaga os tokens já colocados (`npc_id` vira nulo).
- Só o mestre vê a biblioteca.

**PV e PM dos NPCs** (`src/components/NpcVitalsPanel.tsx`, tabela `npc_vitals`)
- Na box **NPCs**, à esquerda do mapa, com o PV e o PM de cada NPC da cena que ele está vendo. Funciona
  como o dos personagens (ver 3.4): uma linha por NPC, e clicar na barra abre **Perder**, **Recuperar** e o campo `+`.
- PV ou PM **vazio no cadastro = não é relevante**: aquele valor não aparece. NPC sem os dois não aparece, e sem nenhum
  NPC com PV ou PM na cena a box mostra só o botão da biblioteca. Ajudantes conjurados não entram.
- Cada token tem os próprios valores (Troll e Troll - 2 perdem PV separados). O token entra na cena cheio, também ao duplicar.
- Mudar o PV ou o PM na biblioteca atualiza o máximo dos tokens já colocados, em todas as cenas: quem estava cheio continua
  cheio, quem já perdeu pontos mantém o atual. Esvaziar o campo tira o valor da box.
- Isso é feito no banco, por gatilhos em `tokens` e `npcs` (`0022`). Os valores ficam fora de `tokens` porque os jogadores
  leem essa tabela inteira.
- Clicar no nome seleciona o token no mapa. A seta recolhe a box (salvo no navegador, `rpg.npcBox`).

### 3.5.1 Turnos e iniciativa

Box **Turnos** à esquerda do mapa, para todos (`src/components/TurnosPanel.tsx`, `src/lib/turnos.ts`, tabela `turnos`, uma linha por cena).
- A lista tem sempre os personagens com token na cena e o **Mestre**, que joga por todos os NPCs. Quem entra na cena depois vai
  para o fim; quem sai some da lista e, se voltar, retoma o lugar. Ajudantes conjurados não têm turno próprio.
- **Iniciativa** (só o mestre): apaga a ordem e passa a esperar as rolagens. A **primeira** rolagem de iniciativa de cada um entra
  na lista, do maior para o menor; no empate, quem rolou antes fica na frente. Fora dessa espera, rolar iniciativa não muda nada.
- Conta como iniciativa toda rolagem cuja descrição começa com "Iniciativa": o teste da ficha ou uma rolagem comum com essa
  descrição. Se o texto do teste mudar, ajuste o gatilho `rolls_iniciativa` (`0025`).
- A do mestre vale para o Mestre: pelo campo "Minha", que aparece na box, ou pelo chat de rolagens. Se ele usar a ficha de um personagem da
  cena ("Iniciativa · Tuk"), vale para o personagem. Rolagem escondida entra na posição certa, com "?" no lugar do valor.
- Quando todos rolaram, a vez vai para o primeiro, no turno 1. **Começar sem esperar** adianta isso.
- O nome de quem está na vez fica circulado, e o jogador da vez vê o aviso **Sua vez** em cima do mapa. Só o mestre passa a vez (**Passar a vez** e **Voltar**). Do último para o primeiro,
  o número do turno aumenta em um.
- O mestre muda a ordem com ▲ e ▼, a qualquer momento, menos enquanto espera as rolagens.
- A espera vale para uma cena por vez: a que o mestre está vendo quando clica em Iniciativa.

### 3.6 Sessões e cenas

Aba **Sessões** (`SessionsTab`). Tabelas `sessions` e `scenes`.
- Uma **sessão** agrupa várias **cenas** preparadas antes do jogo. Só o mestre vê as sessões.
- Cada cena guarda: mapa, grid e os seus tokens com posições. Trocar de cena não perde nada.
- Cenas sem sessão (ou de uma sessão apagada) aparecem em "Cenas sem sessão". Uma cena pode mudar de sessão pelo seletor.
- Apagar uma sessão apaga também as cenas dela (e os tokens). Apagar uma cena apaga os seus tokens.

**Cena ativa x cena em edição**
- **Cena ativa** (`scenes.is_active`): a que os jogadores veem. Só existe uma; a troca é feita pela função
  `set_active_scene`, que desliga as outras numa única operação.
- **Cena em edição**: a que o mestre está vendo no mapa. Clicar no nome de uma cena abre ela para preparar
  **sem mostrar aos jogadores**. Fica salva no navegador do mestre (`rpg.gmScene`).
- Quando a cena em edição não é a ativa, um aviso no topo do mapa mostra o que os jogadores estão vendo,
  com os botões "Mostrar aos jogadores" e "Voltar à cena da mesa".
- O botão "Mostrar" torna a cena ativa e já a abre para o mestre.

**Colocar tokens** (aba **Cena**, `SceneTab`)
- Botões "+ Nome" colocam os personagens que ainda não estão na cena (cada personagem uma vez por cena).
- Para NPCs: escolher o NPC, a quantidade (1 a 30) e clicar em "Colocar". Para pôr no meio do tabuleiro, use a biblioteca (ver 3.5).
- Numeração: o primeiro token de um NPC na cena fica só com o nome (Troll); os seguintes recebem " - 2", " - 3"…
  (Troll - 2, Troll - 3), continuando do maior número que está na cena. Tirar um token não renumera os outros
  (tirando o Troll, o Troll - 2 continua Troll - 2 e o próximo será Troll - 3). A numeração só recomeça quando
  não sobra nenhum token daquele NPC na cena.
- Posição inicial: as próximas casas livres do grid, da esquerda para a direita (12 colunas), de cima para baixo,
  começando na coluna 1, linha 1. NPCs maiores pulam casas conforme o tamanho.
- ⧉ duplica um token de NPC (segue a numeração); ✕ tira o token da cena; "Tirar todos os NPCs" remove todos os
  tokens que não são de personagens nem ajudantes deles (na lista, o ajudante mostra de quem é).

### 3.7 Áreas de efeito

Arquivos: `src/lib/areas.ts` (regras e cálculo das casas), `src/components/AreaToolbar.tsx` (barra) e
`MapView.tsx` (pré-visualização e desenho). Tabela `areas`.

**Regras do livro** (Tormenta20 Edição Jogo do Ano, "Alvos & Áreas" e a ilustração "Áreas de Efeitos";
1 quadrado = 1,5 m). O sistema reproduz os modelos da ilustração casa por casa:

| Forma | Origem | Tamanho | Casas afetadas |
| --- | --- | --- | --- |
| Esfera | interseção de 4 quadrados | raio | a casa a (i, j) casas do centro (contando de 1) entra se i + j ≤ raio + 1. Raio 1,5 m = 2×2; 3 m = cruz de 12; 6 m = losango de 8 de largura (40 casas) |
| Cone | adjacente a quem usa | comprimento | reto: a coluna d tem largura 1, 3, 3, 5, 5, 7… (2·⌊d/2⌋+1). Diagonal: triângulo com i + j ≤ comprimento + 1 (cone de 6 m = 4+3+2+1 casas) |
| Linha | adjacente a quem usa | comprimento | 1,5 m de largura, uma casa por quadrado de comprimento. Só reta ou a 45°; na diagonal cada casa conta 3 m (linha de 30 m = 20 casas retas ou 10 na diagonal) |
| Quadrado / cubo | casas escolhidas | lado | N×N casas |

Interpretações escolhidas onde o livro não é explícito:
- **Cone só em 8 direções** (retas e diagonais), porque são os únicos modelos do livro. A direção do mouse
  é arredondada para a mais próxima.
- **Linha só na horizontal, na vertical ou a 45°** (pedido do Giovanni). Na diagonal cada casa conta como
  3 m, seguindo a regra de movimento ("mover-se na diagonal custa o dobro") e os moldes diagonais do livro.
- **Diagonal em áreas**: a esfera do livro mostra que a diagonal "custa mais" (um losango, não um quadrado),
  coerente com a regra de movimento de que a diagonal conta em dobro. O cálculo da esfera segue isso.
- **Origem de cone e linha é uma casa**. Para criaturas maiores que 1 quadrado, escolha a casa da borda
  voltada para a direção desejada.
- Barreiras e linha de efeito **não** são verificadas: o sistema mostra o modelo, o mestre decide.

**Uso**
- A barra fica no canto superior esquerdo do mapa: mãozinha e ponteiro (ver 3.3), esfera, cone, linha e quadrado.
- Tamanho em **metros** ou **quadrados** (botões − e + mudam 1 quadrado). Metros são arredondados para o
  múltiplo de 1,5 m mais próximo, com "≈" quando não é exato. Tamanho e unidade ficam salvos no navegador
  (`rpg.areaTool`). Limite: 1 a 100 quadrados.
- Esfera e quadrado: a pré-visualização segue o mouse (esfera encaixa na interseção mais próxima); um clique coloca.
- Cone e linha: 1º clique escolhe a casa de quem usa; o 2º clique, na direção desejada, coloca.
- Esc cancela a casa escolhida; um segundo Esc sai da ferramenta. Botão direito também cancela a casa.
- **A pré-visualização é só local.** Nada vai ao banco antes do clique que coloca a área; aí ela é gravada
  e aparece para todos pelo Realtime.
- Com uma ferramenta ativa, tokens e áreas não recebem cliques (arrastar o fundo continua movendo o mapa).
- As áreas ficam gravadas em coordenadas do grid (`gx`, `gy`), então acompanham ajustes do grid.
- Cor: cada pessoa escolhe na barra (bolinha = a própria cor, 9 cores rápidas ou qualquer cor pelo seletor).
  Sem escolha, usa a cor do personagem; a do mestre é vermelha. A cor escolhida fica salva no navegador
  (`rpg.areaTool`) e é gravada junto com a área. Passar o mouse mostra forma, tamanho e autor.
- Apagar: botão direito sobre a área, ou "Apagar minhas". O jogador só apaga as próprias (pela interface);
  o mestre apaga qualquer uma e tem "Apagar todas". Apagar a cena apaga as áreas dela.

### 3.7.1 Imagens livres

Tabela `scene_images` (`0009_imagens_cena.sql`).

- Nas cenas de batalha, o mestre põe imagens do computador no mapa: botão "🖼 Pôr imagem" na barra do mapa, arrastando
  arquivos para o mapa (a imagem fica onde foi solta) ou colando com Ctrl+V (fica no centro da tela). Várias de uma vez
  ficam em cascata. O arquivo vai para a pasta `imagens/` do bucket `assets`.
- São só informativas: não têm ficha, PV, iniciativa nem nome, não prendem no grid e não contam para magias ou áreas.
- Todos veem, ao vivo. Só o mestre clica nelas: arrasta para mover, puxa os cantos para redimensionar (mantendo a
  proporção), tira com Delete, com "Tirar imagem" na barra ou com ✕ na seção "Imagens nesta cena" da aba Cena.
- Tamanho inicial: o tamanho original, limitado a 40% da área visível. Posição e tamanho ficam em pixels do mapa.
- Ficam acima do mapa e do grid e abaixo das áreas e dos tokens. Apagar a cena apaga as imagens dela.

### 3.8 Habilidades

Arquivos: `src/lib/habilidades.ts` (tipo, validação e textos), `src/components/HabilidadesPanel.tsx` (aba),
`src/lib/sprites.ts` (padrão das folhas), `src/components/SpellEffectNode.tsx` (animação do projétil),
`src/hooks/useSpellEffects.ts` (envio a todos), `src/lib/ajudantes.ts` (tokens conjurados: numeração e casas livres)
e as migrações `0012`, `0013`, `0017`, `0018` e `0020`. Tabelas `habilidades` e `auras`; desenho em `src/components/TokenAura.tsx`.

"Habilidade" é o termo do Tormenta20 para o que o personagem sabe fazer (habilidades de classe, poderes, magias),
por isso combos e magias viraram uma coisa só. Não existem mais magias fixas no código: Bola de Fogo e Consagrar
foram migradas para habilidades de um personagem (ver o fim do `0012`).

- Aba **Habilidades** no painel lateral, para jogadores e mestre, com duas listas: **Grimório** (as magias) e **Outras** (o
  resto). Abre no Grimório, a não ser que o personagem só tenha outras habilidades.
- **Biblioteca de magias** (tabela `magias`, `0027`): igual para todos; jogadores só leem e, no banco, só o mestre altera (ainda
  não há tela para isso). O botão no Grimório abre uma janela com busca (nome e resumo) e filtros de círculo, tipo (as universais
  entram em arcanas e em divinas) e escola. Clicar no nome mostra o texto completo e as melhorias.
- As 249 magias vêm dos livros Jogo do Ano, Heróis de Arton e Deuses de Arton (`fonte`): 36 do `0027` e 213 do `0028`. Os
  textos são resumos próprios: a tabela é aberta a quem tem o link do site, então não cole o texto dos livros. O custo de cada
  uma é o do círculo (1, 3, 6, 10 e 15 PM). Melhorias de 0 PM servem para trocar os dados quando a magia tem mais de um
  efeito (ex.: "Contra mortos-vivos"). O site não confere pré-requisitos de círculo, devoto ou classe: estão escritos na
  descrição da melhoria.
- **Grimório**: as habilidades do personagem com `circulo` preenchido, separadas por círculo. **Adicionar** copia a magia da
  biblioteca para `habilidades`, com `magia_id` apontando para a original; o mestre adiciona no grimório do personagem que
  escolheu na aba. Por ser cópia, editar a magia no grimório não muda a biblioteca nem o grimório dos outros, e mudar a
  biblioteca não muda as cópias (tire e adicione de novo). Cada magia entra uma vez só (a interface garante; ver o aviso no
  `0027` sobre índices). O site não confere classe, círculo nem limite de magias. **Tirar** fica na biblioteca e no editar.
- **Nova habilidade** só existe em Outras: magia entra pela biblioteca.
- **Habilidades dos livros que gastam PM** (botão em Outras, `PoderLibrary.tsx`): janela com habilidades de classe, raça, origem,
  distinção e poderes que gastam PM (`src/lib/gastos.ts`). Abre nas do personagem, pela ficha (classe e nível **da criação**), com "Adicionar as N";
  os filtros mostram o resto, para quem subiu de nível ou não foi criado pelo site. É cópia, dá para editar, e não repete nome que já
  está na lista. O custo sai do resumo de cada habilidade; exceções e custos de grupo (brados, músicas, armadilhas, posturas e
  sacrários) estão no começo de `gastos.ts`. Custos a mais viram melhorias. Magias ficam de fora.
- Uma habilidade tem **nome**, **resumo** (opcional, até 140 caracteres, o texto que aparece na lista),
  **descrição** completa (opcional, até 1000 caracteres), **dados com modificadores** (opcional, mesma
  sintaxe do rolador, ex.: `6d6`), **custo em PM** (0 a 999) e, opcionalmente, uma **área de efeito** (forma e tamanho em
  metros, guardado em quadrados de 1,5 m). Pode ter também:
  - **Cor** da área (sem escolha, a cor do personagem).
  - **Imagem da área**, enviada do computador (PNG, JPG, WebP ou GIF, até 5 MB, pasta `habilidades/` do bucket `jogadores`),
    com o modo **Por quadrado** (a imagem se repete em cada casa afetada, como o fogo da Bola de Fogo) ou **Geral** (uma
    imagem só, esticada no quadrado que contém a área e centrada nela, como Consagrar: esfera de 9 m = imagem de 12×12
    quadrados), e o número de **quadros**: 1 = imagem parada; mais de 1 = faixa horizontal com os quadros lado a lado
    (largura do quadro = largura da imagem ÷ quadros), tocada em loop a cada 100 ms. Todas as áreas com a mesma imagem
    ficam sincronizadas. Num **cone** com imagem Geral, a imagem é desenhada apontando para a direita (ponta no meio da
    borda esquerda); ela gira para a direção escolhida e só aparece nas casas da área.
  - **Imagem no alvo** (habilidade **sem área**): a mesma imagem em faixa, mas tocada **uma vez** (66 ms por quadro, no
    mínimo 1,2 s) e sem ficar no mapa. Aparece no alvo clicado (`efeito_em = 'alvo'`) ou no token de quem usa, sem clique
    (`'voce'`), com `efeito_tamanho` quadrados de lado.
  - **Projétil**: folha de 9 quadros no padrão abaixo, enviada do mesmo jeito. Voa do token do personagem até o centro
    da área (interseção da esfera ou meio das casas afetadas) ou até o alvo.
  - **Ajudantes** (coluna `invocacao`): nome, quantidade, tamanho e imagem dos tokens que a habilidade põe no mapa. A
    imagem pode ser a do próprio personagem (Imagem Espelhada).
  Sem limite de habilidades por personagem.
- **Melhorias** (opcional, até 20 por habilidade, coluna `melhorias`, jsonb): cada uma tem **nome**, **custo em PM a mais**,
  **dados a mais** (opcional, ex.: `2d6`) e se **pode ser escolhida mais de uma vez** (até 20 vezes por uso). Ex.: Bola de
  Fogo, "+2 PM: +2d6 de dano". Numa habilidade com melhorias, **Usar** abre a escolha embaixo dela (caixa para as que valem
  uma vez, − e + para as repetíveis), com o custo total e os dados que vão ser rolados; o segundo **Usar** confirma.
  O custo total é o da habilidade mais o de cada melhoria × vezes. Os dados das melhorias são somados aos da habilidade;
  dados simples iguais repetidos viram um grupo só (`2d6` duas vezes = `4d6`, então `6d6` + 2× `2d6` rola `6d6+4d6`).
  O rótulo da rolagem lista as melhorias (ex.: `Bola de Fogo · +2d6 de dano ×2 · gastou 7 PM`).
  Uma melhoria pode ainda ter: `descricao` (o que faz, mostrada na escolha), `truque` (a habilidade sai por 0 PM e não
  combina com outras), `dados_base` (troca os dados da habilidade), `area` (troca ou tira a área e a imagem dela) e
  `ajudante` (soma à quantidade; troca nome, imagem e tamanho), `alvo` (troca quem é afetado) e `aura` (liga ou desliga
  a aura). De `dados_base` em diante, vêm do cadastro das magias (`0018` e `0020`): o
  formulário só os mostra em "Também muda" e os preserva ao salvar.
- **Tipo de dano**: cada linha de dados pode ter um tipo (ácido, corte, eletricidade, essência, fogo, frio, impacto, luz,
  perfuração, psíquico ou trevas), e uma habilidade pode ter várias linhas (Lança Ígnea: `4d6` perfuração + `4d6` fogo). O
  chat e a animação mostram o total geral e o total de cada tipo. Uma melhoria sem tipo segue o da habilidade, quando ela
  só tem um. Fica em `habilidades.danos` e em `danos` de cada melhoria; `expression`/`dados` continuam com tudo junto e
  valem se os dois não baterem. A rolagem grava os totais em `rolls.danos`. É só informação: o site não aplica resistência
  nem desconta PV. Na Lança Ígnea, o `+2d6` da melhoria foi dividido em `1d6` de cada tipo.
- **Poder de magia** (`characters.poder_magia`, jsonb; hoje só o Tuk tem): quadro no topo da aba, acima da lista, editável pelo
  jogador e pelo mestre. Quem tem a coluna nula não vê o quadro. Tem três valores, aplicados em `montarUso`:
  - **Gasta metade dos PM**: metade do custo **total** (habilidade + melhorias), arredondada para baixo, com mínimo de 1 PM.
    Truques continuam em 0.
  - **Bônus no dano** (Tuk: +13) e **Dados a mais** (Tuk: 1, do mesmo tamanho dos dados da magia: `6d6` vira `7d6+13`): só
    em habilidades com **tipo de dano**, uma vez por uso. Com mais de um tipo, entram no primeiro (Lança Ígnea: `5d6+13`
    perfuração + `4d6` fogo).
  A lista e a escolha de melhorias já mostram o custo e os dados finais; o cadastro da habilidade guarda os valores originais.
- **Usar**: confere o PM atual (precisa estar preenchido e, somado ao PM temporário, ser pelo menos o custo; senão o próprio
  botão fica desligado e diz **Faltam N PM** ou **Preencha o PM**). Na lista, uma habilidade com truque continua ligada, porque
  o truque sai por 0 PM. Outros avisos aparecem na própria habilidade. O custo é debitado (primeiro do PM temporário) e os dados são rolados **junto com a animação**,
  no clique que coloca a habilidade no mapa (no cone e na linha, o segundo clique), e não no botão Usar. Desistir antes
  disso não gasta nem rola nada. O PM é conferido de novo nesse clique. Sem clique (em quem usa, sem mapa ou sem nada para
  mostrar), acontece direto no Usar. A rolagem é pública, com o rótulo `<nome> · gastou <N> PM`, e aparece no histórico e
  na animação como qualquer outra. Se houver área e um mapa de batalha na tela, a ferramenta de área abre
  com a forma e o tamanho da habilidade (dá para mudar na barra antes de colocar); a pré-visualização já mostra a cor e a
  imagem. Vale **um clique**: depois de colocar, a ferramenta fecha. Esc ou escolher outra forma na barra desiste.
- **Habilidade sem área** com imagem, projétil ou ajudantes: depois de Usar, o próximo clique no mapa escolhe o alvo
  (encaixa no centro do token ou da casa; Esc desiste). O campo **Quem é afetado** (`efeito_em`) diz como se escolhe: um
  alvo clicado; quem usa (com o token do personagem na cena, não há clique); ou **vários alvos**, em que cada clique marca
  ou desmarca um token e o botão **Lançar em N**, no mapa, lança em todos de uma vez (gasta o PM e rola os dados uma vez).
- **Aura** (`habilidades.aura`, só sem área): para magias que duram a cena ou são sustentadas. Quem foi afetado fica com
  fios de luz subindo do token, na cor da habilidade, até alguém remover; o site não encerra sozinho nem conta duração.
  Fica gravada na tabela `auras` (nome e cor copiados), então todos veem e sobrevive a recarregar a página. Lançar de novo
  no mesmo alvo não acumula; magias diferentes dividem a aura em cores. Remove-se clicando no token ou em **Efeitos ativos
  na cena**, na aba Habilidades (um alvo ou **Encerrar** em todos). O mestre remove qualquer uma; o jogador, as que lançou
  e as que estão no token dele ou nos ajudantes dele. Tirar o token do mapa apaga as auras dele.
- **Conjurar ajudantes**: Usar abre a escolha com a quantidade (1 a 30, já no número da regra). Os tokens aparecem nas
  casas livres mais próximas do ponto, numerados como os NPCs (Esqueleto, Esqueleto - 2…). O dono e o mestre arrastam e
  tiram. Na aba Habilidades, a caixa **Ajudantes na cena** lista os do personagem, com ✕ e **Dispensar todos**. Eles não
  somem sozinhos quando a magia acaba, e os PV deles não são controlados pelo site.
- A **busca** (lupa) no topo da lista procura no nome e no resumo, sem ligar para acentos nem maiúsculas.
- A lista é compacta: nome, custo, dados, área e uma linha do **resumo** (sem resumo, o começo da descrição). Clicar no nome
  abre o resto, com a descrição completa. O **Poder de magia** fica recolhido numa linha acima da busca.
- **Nova habilidade** e **Editar** abrem um modal no meio da tela. Esc, ✕ e Cancelar fecham; se algo mudou, pede confirmação.
  **Excluir** fica só dentro do modal de editar, com confirmação.
- Com projétil e o personagem com token na cena, quem usa grava a área (com id gerado ali) e envia o projétil a todos
  na mesma cena pelo **Broadcast** do Supabase Realtime (canal `efeitos:<cena>`, evento `habilidade`). Todas as telas
  escondem a área até o projétil chegar, então ela aparece no mesmo instante em que ele some (0,25 s), sem esperar o
  banco. Sem token na cena, a área aparece direto, sem projétil.
- A imagem da área é desenhada acima do mapa e **abaixo dos tokens**; o projétil, **acima** dos tokens. A área se apaga
  como qualquer outra (botão direito, "Apagar minhas", "Apagar todas"). A URL, o modo e os quadros ficam gravados na
  área (`areas.sprite`, `sprite_mode`, `sprite_frames`), então apagar ou mudar a habilidade não muda áreas já colocadas.
- O sistema não calcula dano nem nada pelas regras (fichas são físicas), fora a criação de personagem (3.4).
- **Visibilidade**: cada jogador vê e altera só as habilidades do próprio personagem; o mestre escolhe o personagem na
  aba e vê/edita/usa as de todos (a área sai como "Mestre"; o projétil sai do token do personagem escolhido). Sem senha
  nem login: como no resto da mesa (ver 2), a separação é feita na interface e o banco deixa o `anon` ler e alterar a
  tabela `habilidades` inteira. Quem usar a API diretamente consegue ver as habilidades de outro personagem.
- As imagens da Bola de Fogo e de Consagrar continuam em `public/sprites/` e são usadas por URL relativa
  (`/sprites/areas/fogo.png`, 5 quadros de 128 px, GIF "fire field" do Tenor convertido; `/sprites/areas/consagrar.png`,
  selo dourado 768×768; `/sprites/projeteis/bola-de-fogo.png`).

- As **magias do Tuk** (`0018`) e as da biblioteca (`0028`) usam `public/sprites/magias/`, `projeteis/` e `ajudantes/`. Origem e licença de cada imagem
  em `public/sprites/CREDITOS.md` (uso não comercial, com crédito).

**Padrão das folhas de projétil** (o mesmo da Bola de Fogo):
- PNG com fundo transparente, uma linha com **9 quadros quadrados**; o lado do quadro é a altura da imagem
  (288×32 = 9 quadros de 32×32).
- Os 9 quadros são uma grade 3×3 lida da esquerda para a direita e de cima para baixo, com o **meio vazio**:

  | Índice | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | Sentido | ↖ NO | ↑ N | ↗ NE | ← O | (vazio) | → L | ↙ SO | ↓ S | ↘ SE |

  O sentido é para onde o projétil vai (a cabeça; o rastro fica do lado oposto).
- Desenhado com cerca de 1,2 quadrado de lado. Sem suavização (pixel art) quando o quadro tem até 64 px; acima disso, suave.

### 3.9 Interface

- **Cada cor tem um papel só, na mesa toda**, para ficar claro onde clicar (estilos no topo de `src/index.css`):
  - **vermelho** (`.rolar`): rola dados ou usa uma habilidade. Não use em outra ação. A exceção é o PV (barra e Perder);
  - **dourado**: o que está escolhido (aba, opção, ferramenta) e avisos de destaque, como "Sua vez";
  - **campo claro**: onde se escreve ou se escolhe num formulário;
  - **cinza com borda**: os outros botões. O principal da tela usa `.primary`, com fundo mais claro.
- Nas abas sem chat, uma faixa no rodapé do painel mostra a **última rolagem**; clicar nela abre a aba Mesa.
- Painel lateral à direita com 380 px; em telas com menos de 900 px o painel vai para baixo do mapa.
- Coluna à esquerda do mapa com 290 px: box de turnos (todos, ver 3.5.1), box de PV e PM (o jogador vê o seu; o mestre, todos, ver 3.4) e, para o mestre, box dos NPCs, com o botão da biblioteca (ver 3.5). Com todas recolhidas, vira uma faixa estreita; em telas com menos de 900 px, entre o mapa e o painel.
- Abas do mestre: **Mesa** (dados), **Habilidades**, **Sessões**, **Cena**, **Personagens**, **Música**. Jogadores veem **Mesa**, **Habilidades**, **Personagem** e **Inventário**.
- Seções com título podem ser recolhidas; o estado fica salvo no navegador (`rpg.sections`).
- Logo abaixo do cabeçalho do painel (em todas as abas) fica o player de música: controle completo para o mestre, só o volume para os jogadores (ver 3.10).

### 3.10 Música

Música geral da mesa, **sem ligação com cena**. O mestre envia arquivos para uma biblioteca e monta playlists com eles; todos ouvem a mesma coisa ao mesmo tempo.
Não é transmissão: cada navegador baixa os arquivos e toca a **cópia local**.

- **Aba Música**: uma lista só. Os botões do topo escolhem se ela mostra **Todas** (a biblioteca) ou uma playlist; ♪ marca a que está tocando.
  Clicar numa música toca (ou pausa, se for a atual, que fica dourada). Abrir uma playlist não muda o que toca; **Tocar** começa por ela.
  Com 9 músicas ou mais aparece a busca.
- **Prévia**: o quadrado com ▶ de cada música toca a partir da metade, **só no navegador do mestre**, sem mexer no que a mesa ouve. Enquanto dura,
  a música da mesa fica muda para ele. Para ao clicar de novo, ao tocar uma música da lista, ao sair da aba ou no fim da música.
- **Biblioteca (Todas)**: tabela `tracks` (nome, url, caminho, duração, tamanho, `compressed`), por ordem de nome. O ⋯ de cada música renomeia,
  marca em quais playlists ela está e apaga. Apagar remove a linha, o arquivo do Storage e a música de todas as playlists.
  Tocar por Todas faz a próxima música vir da biblioteca inteira.
- **Arquivos**: bucket público `musicas` (só o mestre grava), MP3, OGG ou M4A, até 50 MB cada **depois de comprimir**. A duração é medida no navegador do mestre ao enviar.
- **Compactador** (`src/lib/musicCompress.ts`): antes do envio, o navegador do mestre converte a música para Opus a 96 kbps (`.ogg`), com a
  biblioteca `mediabunny` (WebCodecs, baixada só no primeiro uso). Um MP3 de 192 kbps fica com cerca de metade do tamanho. Se a economia for menor que 10%, vai o
  arquivo original. Se o navegador não conseguir converter, vai o original, com aviso, e `compressed` fica falso.
  Enquanto houver música com `compressed` falso, a aba mostra **Comprimir**, que baixa cada uma, comprime, envia, troca o arquivo da faixa
  e só então apaga o antigo do Storage (sem volta). Exige a música pausada. A troca muda a URL, então cada jogador baixa de novo, uma vez.
- **Playlists**: tabelas `playlists` e `playlist_tracks` (só o mestre lê). A mesma música pode estar em várias. **+ Adicionar músicas** troca a lista
  pela biblioteca com caixas de marcar; o que for enviado do computador ali já entra na playlist. A ordem muda arrastando pelo ⠿ (ou com as setas do
  teclado); ✕ tira da playlist. **Editar** renomeia ou apaga (as músicas continuam em Todas).
  `music_state.playlist_id` diz de onde vem a próxima música; nulo = biblioteca inteira.
- **Trocar de playlist**: nas outras abas, pelo seletor ao lado do nome da música, no player. Se algo está tocando, a troca é na hora, com a
  transição suave; se não, só deixa a playlist pronta para o play. Apagar a playlist atual não para a música: a próxima vem da biblioteca.
- **Opções**: no player, ordem aleatória (ligar volta a repetição para a playlist) e repetição (playlist, só esta música, sem repetir). No fim da
  aba, a duração da transição suave (0 a 10 s, padrão 3). Valem para qualquer playlist.
- **Estado**: tabela `music_state`, linha única (`id = 1`): faixa, playlist, `status` (tocando, pausado, parado), `position`, `started_at`,
  repetição, aleatório e crossfade. Todos leem pelo Realtime; só o mestre altera.
- **Sincronia**: cada navegador mede a diferença do próprio relógio para o do servidor (função `server_now`, 5 amostras, vale a de menor
  ida e volta; repete a cada 5 min). Posição esperada tocando = `position + (agora_do_servidor − started_at)`. A cada ~2,5 s o motor compara com o
  áudio e, se a diferença passar de 0,3 s, dá seek. Quem entra no meio começa no ponto certo. Pausar grava a posição; retomar grava um `started_at` novo.
- **Avanço**: quem avança as faixas é o navegador do mestre. Se ele fechar a aba, a música acaba ao fim da faixa atual para todos.
  Voltar ("anterior") reinicia a faixa se já passaram 3 s; senão vai à anterior.
- **Transição suave (crossfade)**: ao trocar de faixa (automático, próxima/anterior ou clique numa faixa), a antiga some e a nova
  entra ao longo de `crossfade` segundos, em todos os navegadores (dois elementos de áudio com ganhos que sobem e descem).
  No avanço automático o mestre começa a próxima faixa `crossfade` segundos antes do fim para haver sobreposição. Pausar e retomar usam um fade de 0,3 s.
- **Cópia local**: Cache Storage (`rpg-musicas`, chave = URL da faixa; o navegador é instruído a persistir). Faixas que saem da biblioteca são
  apagadas do navegador. Todos baixam a biblioteca inteira, para trocar de playlist sem espera; a faixa que está tocando é baixada primeiro. O mestre guarda direto o arquivo que enviou, sem baixar de novo.
- **Tela de carregamento** (`MusicLoader`): ao entrar na mesa, se falta alguma faixa neste navegador, aparece uma tela cheia com
  "n de N (x de y MB)" e barra de progresso. Ao terminar, o botão **Entrar** (o clique libera o som do navegador). **Entrar sem música** pula;
  depois dá para ativar pelo botão **Ativar música** do player. Faixas adicionadas durante a sessão baixam em segundo plano, com aviso no player.
- **Som bloqueado**: se o navegador recusar tocar (nenhum clique ainda), o player mostra **Clique para ativar o som**; qualquer clique também libera.
- **Volume**: só local, por navegador (`rpg.volume`). Jogadores veem apenas o controle de volume (e só se houver faixas); o mestre tem o próprio volume local.
- Limitações: repetir a mesma faixa (ou playlist de uma faixa só) reinicia sem transição suave; "aleatório" não guarda histórico; se um jogador
  não terminou de baixar a faixa atual, fica sem som até terminar (e então entra no ponto certo).

## 4. Banco de dados

Migrações em `supabase/migrations/`, aplicadas no Supabase **em ordem** (pelo SQL Editor ou pela Management API):

| Arquivo | Conteúdo |
| --- | --- |
| `0001_init.sql` | characters, scenes, tokens, rolls, RLS, função `set_active_scene`, bucket `assets`, Realtime |
| `0002_sessions_npcs.sql` | sessions, npcs, `scenes.session_id`, `scenes.sort`, `tokens.npc_id`, RLS, Realtime |
| `0003_areas.sql` | areas (áreas de efeito), RLS, Realtime |
| `0004_fichas.sql` | `characters.sheet` (ficha mínima para testes) |
| `0005_area_sprite.sql` | `areas.sprite` (imagem da área; desde o `0012`, a URL dela) |
| `0006_jogadores_editam.sql` | jogadores editam ficha, imagem e tamanho do token; bucket `jogadores` |
| `0007_pv_pm.sql` | PV/PM passam a aceitar nulo (valores de exemplo apagados), limites, `anon` altera `hp_max`/`mp_max` |
| `0008_apresentacao.sql` | `scenes.kind` e `scenes.current_slide_id`, tabelas `slides` e `slide_notes` (removido pelo `0016`) |
| `0009_imagens_cena.sql` | tabela `scene_images` (imagens livres nas cenas), RLS, Realtime |
| `0010_combos.sql` | tabela `combos` (nome, dados, custo em PM, magia ou área vinculada) |
| `0011_combos_sem_senha.sql` | remove a senha dos combos (`combo_senhas` e funções `combos_*`), `anon` acessa `combos`, Realtime |
| `0012_habilidades.sql` | `combos` vira `habilidades` (sem `spell_id`; descrição, cor, imagem da área, modo, quadros e projétil), `areas.sprite_mode`/`sprite_frames`, upload em `jogadores/habilidades/`, Bola de Fogo e Consagrar viram habilidades |
| `0013_melhorias.sql` | `habilidades.melhorias` (lista de melhorias: nome, custo em PM, dados, repetível) |
| `0014_temporarios.sql` | `characters.hp_temp` e `mp_temp` (PV/PM temporários, 0 a 9999), `anon` altera |
| `0015_musica.sql` | bucket `musicas`, tabelas `tracks` e `music_state` (linha única), função `server_now`, RLS (só o mestre altera), Realtime |
| `0016_remove_apresentacao.sql` | apaga as cenas de apresentação: tabelas `slides`/`slide_notes` e colunas `scenes.kind`/`current_slide_id` |
| `0017_ajudantes_e_alvos.sql` | `tokens.dono_id` (ajudantes; `anon` cria, move e apaga só esses), tamanho 6, `habilidades.invocacao`/`efeito_em`/`efeito_tamanho`, imagem e projétil sem área, descrição até 1000 |
| `0018_magias_tuk.sql` | dados: 33 magias do Tuk e as melhorias que faltavam na Bola de Fogo |
| `0019_resumo.sql` | `habilidades.resumo` (texto da lista) e o resumo das 34 magias do Tuk |
| `0020_auras.sql` | tabela `auras` (efeitos ativos nos tokens), RLS, Realtime; `habilidades.aura`, `efeito_em` = `varios`; aura e alvos nas magias do Tuk |
| `0021_tipos_de_dano.sql` | `habilidades.danos` e `rolls.danos` (tipos de dano) e os tipos das magias do Tuk |
| `0022_pv_pm_npcs.sql` | `npcs.hp_max`/`mp_max`; tabela `npc_vitals` (PV/PM de cada token de NPC, só o mestre), RLS, Realtime e gatilhos |
| `0023_poder_de_magia.sql` | `characters.poder_magia` (metade dos PM, bônus e dados de dano) e o valor do Tuk |
| `0024_magia_acelerada.sql` | melhoria "Magia Acelerada" (+4 PM, sem outro efeito) em todas as magias |
| `0025_turnos.sql` | tabela `turnos` (ordem, vez e turno de cada cena), RLS, Realtime e o gatilho que põe a iniciativa na ordem |
| `0026_playlists.sql` | tabelas `playlists` e `playlist_tracks` (só o mestre), `music_state.playlist_id`, `tracks.compressed`; a lista antiga vira a playlist "Geral" |
| `0027_grimorio.sql` | tabela `magias` (biblioteca, todos leem), RLS, Realtime; `habilidades.circulo` e `magia_id`; as magias de Tuk e Somni entram na biblioteca e viram o grimório deles |
| `0028_magias_dos_livros.sql` | mais 213 magias na biblioteca; tipo, escola, alcance etc. das 36 que já existiam; Consagrar e Cólera de Azgher completas |
| `0029_parceiros.sql` | tabelas `parceiros` (catálogo, só o mestre) e `personagem_parceiros` (nas fichas, todos leem), RLS, gatilho `copiar_parceiro`, Realtime da segunda. Os dados do catálogo são um arquivo à parte (3.4.1) |
| `0030_inventario.sql` | tabelas `itens` e `bolsas` (T$), `character_id` nulo = inventário geral; funções `mexer_tibares` e `mexer_quantidade`, RLS, Realtime |

Para mudar o banco, **crie um arquivo novo** (`0031_...sql`) em vez de editar os antigos, e rode-o no SQL Editor.
Lembre de: habilitar RLS em tabela nova, criar as policies, ajustar os GRANTs do `anon` e adicionar a tabela
à publicação `supabase_realtime` se ela precisar atualizar ao vivo.
O banco usa o motor **OrioleDB** (1.10), que tem um defeito: um `update` que muda uma coluna **indexada** numa linha grande (como as
habilidades com `melhorias`) derruba o banco por alguns segundos. Não indexe colunas que mudam em `habilidades` e `magias`, e
teste migrações antes com `docker run orioledb/orioledb:latest-pg17`.

Relações principais:
- `tokens.scene_id` → `scenes` (apagar cena apaga tokens)
- `tokens.character_id` → `characters` (apagar personagem apaga tokens)
- `tokens.npc_id` → `npcs` (apagar NPC deixa nulo)
- `tokens.dono_id` → `characters` (apagar personagem apaga os ajudantes dele)
- `npc_vitals.token_id` → `tokens`, `npc_vitals.scene_id` → `scenes` (apagar qualquer um apaga o PV/PM)
- `turnos.scene_id` → `scenes` (apagar cena apaga os turnos)
- `playlist_tracks` → `playlists` e `tracks` (apagar qualquer um tira a música da playlist)
- `music_state.playlist_id` → `playlists` (apagar playlist deixa nulo)
- `scenes.session_id` → `sessions` (apagar sessão deixa nulo; a interface apaga as cenas antes)
- `rolls.character_id` → `characters` (apagar personagem deixa nulo)
- `areas.scene_id` → `scenes` (apagar cena apaga áreas)
- `areas.character_id` → `characters` (apagar personagem deixa nulo)
- `scene_images.scene_id` → `scenes` (apagar cena apaga as imagens)
- `auras.token_id` → `tokens`, `auras.scene_id` → `scenes`, `auras.character_id` → `characters` (apagar qualquer um apaga a aura)
- `habilidades.character_id` → `characters` (apagar personagem apaga as habilidades dele)
- `personagem_parceiros.character_id` → `characters` (apagar personagem apaga os parceiros dele)
- `personagem_parceiros.parceiro_id` → `parceiros` (apagar do catálogo deixa nulo; o da ficha continua)
- `itens.character_id` e `bolsas.character_id` → `characters` (apagar personagem apaga os itens e os T$ dele)
- `habilidades.magia_id` → `magias` (apagar a magia da biblioteca deixa nulo; a do grimório continua)

Storage: bucket público `musicas` (pasta `faixas/`; só o mestre envia; MP3, OGG e M4A até 50 MB).
Bucket público `assets`, com pastas `maps/` (mapas), `imagens/` (imagens livres) e `tokens/` (personagens e NPCs), onde só o mestre envia.
Bucket público `jogadores`, pastas `tokens/` (tokens) e `habilidades/` (imagens de área e projéteis), para as imagens que os jogadores enviam (só PNG, JPG, WebP e GIF, até 5 MB;
jogadores não alteram nem apagam arquivos). Imagens substituídas não são apagadas de nenhum bucket.

## 5. Mapa do código

```
src/
  App.tsx ................ escolhe entre tela inicial e mesa; guarda o papel em localStorage
  main.tsx ............... ponto de entrada
  index.css .............. todo o estilo (tema escuro)
  vendor.d.ts ............ tipos da biblioteca de dados 3D
  lib/
    supabase.ts .......... cliente Supabase, upload de imagens e de músicas
    musicCache.ts ........ cópia local das músicas (Cache Storage), download com progresso, Blob URLs
    musicCompress.ts ..... compactador: converte para Opus no navegador do mestre antes do envio
    musicEngine.ts ....... motor de áudio: reprodução, ajuste de deriva e fades/crossfade
    types.ts ............. tipos das tabelas
    dice.ts .............. interpretador e sorteio das expressões de dados
    diceAnim.ts .......... converte o detalhe da rolagem em notação para a animação
    areas.ts ............. regras de área de efeito: casas de esfera, cone, linha e quadrado
    sheet.ts ............. ficha para testes: listas de atributos e perícias, testes preenchidos
    danos.ts ............. tipos de dano: junta, separa e soma os dados de cada tipo
    habilidades.ts ....... tipo Habilidade, validação, textos e o que vai para o mapa ao usar
    sprites.ts ........... padrão das folhas (projétil de 9 quadros, faixa da imagem de área)
    mapa.ts .............. tamanho do tabuleiro sem imagem e o meio do tabuleiro
    texto.ts ............. comparação de textos em buscas (sem acentos)
    ajudantes.ts ......... tokens conjurados e de NPCs: tamanhos, numeração e casas livres perto de um ponto
    turnos.ts ............ ordem dos turnos: quem está na cena, passar a vez e mudar de lugar
    racas.ts ............. raças: modificadores, benefícios, escolhas e a conta dos atributos
    classes.ts ........... classes e variantes: PV, PM, perícias e habilidades
    origens.ts ........... origens e benefícios
    distincoes.ts ........ distinções: marca e poderes
    opcionais.ts ......... idades e complicações
    atributos.ts ......... pontos e rolagens dos atributos na criação
    poderes.ts ........... poderes gerais, pré-requisitos
    deuses.ts ............ devoções: crenças, obrigações, dogmas e quem pode ser devoto
    gastos.ts ............ o que gasta PM nos livros e quanto
    poderesClasse.ts ..... poderes de classe
    personagem.ts ........ contas da criação: treinos, PV, PM, perícias e pré-requisitos
    evolucao.ts .......... subir de nível e trocar escolhas: muda a ficha pela diferença
    parceiros.ts ......... parceiros e montarias: tipos e o que a criação dá (sem os textos, que só ficam no banco)
    inventario.ts ........ tipos do inventário, escrever e ler valores em T$
    livros.ts ............ livros citados e a etiqueta "livro, página"
    vitals.ts ............ PV/PM temporários: perdas e gastos saem primeiro do temporário
  hooks/
    useTable.ts .......... lê uma tabela e relê a cada mudança vinda do Realtime
    useCatalogoParceiros.ts  lê o catálogo de parceiros (só mestre)
    useInventario.ts ..... itens e Tibares de todos os inventários e as ações
    useSession.ts ........ sessão de login do mestre
    useMusic.ts .......... música: biblioteca, playlists, envio e compressão, estado, relógio do servidor, downloads, motor e comandos do mestre
    useSpellEffects.ts ... projéteis de habilidades em andamento, enviados a todos pelo Broadcast do Realtime
  components/
    Home.tsx ............. escolha de personagem, botão de criar e login do mestre
    CreateCharacter.tsx .. janela de criar personagem (só mestre): etapas e gravação
    Escolher*.tsx ........ seções da janela: atributos, raça, classe, origem, divindade, idade e complicações, perícias, distinções, poderes e parceiros
    Multiclasse.tsx ...... outras classes: lista, nível e escolhas de cada uma
    EvoluirPersonagem.tsx  janela de subir de nível e editar escolhas, e os botões dela na ficha
    CriarPartes.tsx ...... peças dessas seções: lista com busca, botões de escolha e etiqueta do livro
    PersonagemResumo.tsx . raça, classes, origem, devoção, idade, distinções e poderes na ficha
    ParceirosDaFicha.tsx . parceiros e montarias na ficha (mestre edita, jogador lê)
    ParceiroLibrary.tsx .. janela do catálogo de parceiros e montarias (só mestre)
    ParceiroTextos.tsx ... benefícios por nível
    RacaResumo.tsx ....... raça e benefícios na ficha
    Table.tsx ............ tela da mesa: estado geral, abas, cena ativa x em edição, gravação do grid
    MapView.tsx .......... mapa, grid, imagens livres, tokens, áreas, zoom e pan (react-konva)
    AreaToolbar.tsx ...... barra de ferramentas: mãozinha/ponteiro e áreas (forma, tamanho, unidade)
    MagiaLibrary.tsx ..... janela da biblioteca de magias (busca, filtros, texto completo, adicionar ao grimório)
    PoderLibrary.tsx ..... janela das habilidades dos livros que gastam PM
    HabilidadesPanel.tsx . aba Habilidades: grimório e outras, lista, formulário (com envio das imagens) e Usar
    SpellEffectNode.tsx .. animação do projétil e da imagem no alvo
    DicePanel.tsx ........ chat de rolagens: histórico Todos/Minhas, modos teste/comum, campo de rolagem
    DiceOverlay.tsx ...... animação 3D sobre o mapa
    GmPanel.tsx .......... abas do mestre: SessionsTab, SceneTab, CharactersTab (com SheetEditor)
    PlayerPanel.tsx ...... aba Personagem do jogador: imagem e tamanho do token, ficha (reusa SheetEditor)
    Inventario.tsx ....... inventário e Tibares: aba do jogador e lista usada também na aba Personagens
    VitalsPanel.tsx ...... box à esquerda do mapa com PV e PM dos personagens
    NpcVitalsPanel.tsx ... box dos NPCs à esquerda do mapa: PV e PM dos que estão na cena e botão da biblioteca (só mestre)
    NpcLibrary.tsx ....... janela da biblioteca de NPCs (busca, adicionar na cena) e janela de criar/editar
    TurnosPanel.tsx ...... box de turnos à esquerda do mapa (ações só para o mestre)
    MusicPlayer.tsx ...... player fixo no topo do painel: completo (mestre) ou só volume (jogador)
    MusicTab.tsx ......... aba Música do mestre: biblioteca e playlists numa lista só, envio, compressão, transição
    MusicLoader.tsx ...... tela cheia de download das músicas ao entrar
    Section.tsx .......... seção recolhível do painel
    Avatar.tsx ........... miniatura de personagem/NPC
supabase/migrations/ ..... SQL do banco
```

### Como os dados ficam ao vivo

`useTable` faz a leitura inicial e assina o Realtime da tabela. A cada mudança, **relê a tabela inteira**
(com 60 ms de espera para juntar mudanças seguidas). É simples e barato para 5 pessoas.
Para mudanças feitas pela própria pessoa (mover token, editar personagem), a tela atualiza antes (otimista)
e desfaz relendo o banco se der erro.

### Chaves do localStorage

| Chave | Uso |
| --- | --- |
| `rpg.me` | papel escolhido (mestre ou personagem do jogador) |
| `rpg.gmScene` | cena que o mestre está editando |
| `rpg.sections` | seções recolhidas |
| `rpg.npcBox` | box dos NPCs aberta ou recolhida |
| `rpg.turnosBox` | box de turnos aberta ou recolhida |
| `rpg.pvPmBox` | box de PV e PM dos personagens aberto ou recolhido |
| `rpg.diceAnim` | animação 3D ligada/desligada |
| `rpg.diceMode` | modo do chat de rolagens: teste de perícia/atributo ou rolagem comum |
| `rpg.volume` | volume da música neste navegador (0 a 1) |
| `rpg.areaTool` | tamanho de cada forma de área, unidade (metros/quadrados), cor escolhida e mãozinha/ponteiro |

## 6. Configuração e ambiente

- `.env.local` (fora do git): `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (aceita a chave *publishable*).
  Nunca coloque a chave secreta/service_role no front.
- Plano gratuito do Supabase: o projeto pausa após 7 dias sem uso; reative pelo painel.
- Comandos: `npm run dev` (desenvolvimento), `npm run build` (checa tipos e gera `dist/`), `npm run lint`.
- Publicação: Cloudflare Workers com assets estáticos (plano gratuito), Worker `mesa-tormenta20`, no ar em
  https://mesa-tormenta20.giovanni-sbussola.workers.dev. Configuração em `wrangler.jsonc` (pasta `dist/`, fallback de SPA).
  Para publicar de novo: `npm run build` e depois `npx wrangler@latest deploy` (as `VITE_` do `.env.local` entram no build).
  O login do mestre é por e-mail e senha, então o Supabase Auth não precisa de Site URL nem Redirect URLs para o site.

## 7. Limitações conhecidas e ideias

- Rolagens calculadas no cliente (ver 3.1).
- Movimento de token não é transmitido durante o arraste, só ao soltar.
- Não há tokens escondidos (névoa ou monstros ocultos): tudo que está na cena ativa é visto pelos jogadores.
  Prepare os NPCs numa cena em edição e mostre quando quiser.
- Fora da criação de personagem: equipamento, veículos e bases dos livros (o inventário é texto livre), as dádivas de quem vira deus menor
  (Deuses de Arton, p. 233) e a superação de complicação no 11º nível (Heróis de Arton, p. 287).
- Editar um NPC da biblioteca não atualiza tokens já colocados (só o PV e o PM).
- O bundle principal tem ~800 KB (react-konva e Supabase); dá para dividir se o carregamento ficar lento.
