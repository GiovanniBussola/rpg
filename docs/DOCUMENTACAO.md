# Mesa de Tormenta20: documentação

Este documento descreve o que o sistema faz, as regras de negócio e onde cada coisa está no código.
O objetivo é facilitar ajustes futuros. Para instalar e rodar, veja o [README](../README.md).

## 1. Visão geral

Mesa virtual para jogar Tormenta20 online com **1 mestre e até 4 jogadores**, cada um no seu computador.
As fichas continuam físicas: o sistema **não** controla inventário e **não calcula** nada pelas regras.
Cada personagem tem só uma **ficha mínima**: PV e PM máximos e os valores totais de atributos e perícias, informados pelo mestre ou pelo próprio jogador.
Na aba Mesa cada um anota o PV e o PM atuais, com o máximo ao lado.
O foco é rolar dados à vista de todos e mover tokens num mapa com grid.

| Parte | O que faz |
| --- | --- |
| Dados | Testes de perícia/atributo pela ficha, rolagem por expressão, histórico ao vivo, animação 3D, rolagens escondidas do mestre |
| Mapa | Imagem da cena, grid ajustável, tokens arrastáveis, zoom e pan |
| Áreas de efeito | Esfera, cone, linha e quadrado no grid, seguindo os modelos do livro |
| Sessões | Grupos de cenas preparadas com antecedência |
| NPCs | Biblioteca de NPCs reutilizáveis (nome, tamanho, foto, cor) |
| Personagens | Os personagens dos jogadores (nome, cor, foto), a ficha mínima (PV/PM máximos e testes) e o PV/PM atuais |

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
- Não faz login. Abre o site, escolhe um personagem na tela inicial e entra.
- A escolha fica no `localStorage` do navegador (`rpg.me`). "Sair" apaga a escolha.
- Não há trava contra dois jogadores escolherem o mesmo personagem. Entre amigos isso foi considerado aceitável.
- Se o personagem escolhido for apagado pelo mestre, o jogador volta para a tela de escolha.
- Na aba **Personagem** (`src/components/PlayerPanel.tsx`) o jogador edita o próprio personagem:
  - **Imagem do token**: envia uma imagem (PNG, JPG, WebP ou GIF, até 5 MB) ou remove a atual. É a mesma imagem do
    personagem que o mestre define em Personagens, usada pelos tokens dele em todas as cenas.
  - **Tamanho do token**: 0,5 a 4 quadrados. Muda os tokens do personagem em **todas as cenas**; quando o mestre coloca o
    personagem numa cena nova, o token já entra com esse tamanho. Só aparece quando o token está na cena atual.
  - **Ficha**: o mesmo editor do mestre (ver 3.4), sem o botão Fechar.
- Na aba **Mesa**, acima dos dados, o jogador edita o **PV atual** e o **PM atual** do próprio personagem (ver 3.4).

### O que o banco permite para jogadores (papel `anon`)

| Tabela | Ler | Criar | Alterar | Apagar |
| --- | --- | --- | --- | --- |
| characters | tudo (inclui `sheet`) | não | só `sheet`, `image_url`, `hp`, `hp_max`, `mp` e `mp_max`. A ficha precisa ser um objeto JSON de até 16 KB e a imagem um arquivo do Storage do projeto | não |
| scenes | tudo | não | não | não |
| tokens | tudo | não | só `x`, `y` e `size` (0,5, 1, 2, 3 ou 4), e só de tokens com `character_id` | não |
| rolls | só `is_hidden = false` | só com `is_hidden = false` | não | não |
| areas | tudo | sim | não | sim (qualquer uma; a interface limita às próprias) |
| sessions | não | não | não | não |
| npcs | não | não | não | não |
| função `set_active_scene` | não executa | | | |
| storage `assets` | leitura pública por URL | não | não | não |
| storage `jogadores` | leitura pública por URL | sim, só na pasta `tokens/`, só imagens até 5 MB | não | não |

Observação: o banco deixa um jogador mover e redimensionar o token de **qualquer** personagem, editar a ficha e a imagem de
**qualquer** personagem e apagar qualquer área. A restrição ao próprio personagem é feita na interface (`MapView` e aba
Personagem), porque jogadores não têm identidade no banco. Quem tiver o endereço do site consegue, com conhecimento técnico,
alterar a ficha de outro personagem pela API. Entre amigos isso foi considerado aceitável; se deixar de ser, a saída é dar a cada
personagem um código secreto e validar as alterações numa função do banco.

## 3. Regras de negócio

### 3.1 Dados

A seção Dados tem dois modos, escolhidos nas abas do topo (a escolha fica salva no navegador, `rpg.diceMode`):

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

**Rolagem comum:** o campo de expressão e os botões rápidos descritos abaixo, como antes.

**Expressões aceitas** (`src/lib/dice.ts`, função `rollExpression`):

| Exemplo | Significado |
| --- | --- |
| `1d20+5` | um d20 mais 5 |
| `2d6+1d4-1` | vários grupos e modificadores somados ou subtraídos |
| `d20` | quantidade omitida vale 1 |
| `d%` | d100 |
| `2d20kh1` | rola 2d20 e fica com o maior (`kh` = keep highest; `k` sozinho também) |
| `2d20kl1` | rola 2d20 e fica com o menor |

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

**Botões rápidos:** d4, d6, d8, d10, d12, d20 e d100 rolam `1dN` somando o valor do campo "mod".

**Descrição:** texto opcional (ex.: "Ataque") gravado na coluna `label`.

**Autor:** jogadores rolam com o nome do personagem e o `character_id`. O mestre rola como "Mestre" e sem `character_id`.

**Rolagem escondida:** só o mestre tem a opção. Fica gravada com `is_hidden = true` e o banco não a entrega
para jogadores, nem na leitura nem pelo Realtime. Na tela do mestre aparece tracejada com o selo "escondida".

**Histórico:** mostra as 150 rolagens mais recentes, da mais nova para a mais antiga, com duas abas:
- **Todos:** todas as rolagens que a pessoa pode ver.
- **Minhas:** para jogadores, as rolagens do seu personagem; para o mestre, as rolagens feitas como "Mestre".

**Limpar histórico:** botão só do mestre; apaga todas as rolagens.

### 3.2 Animação 3D dos dados

Arquivos: `src/components/DiceOverlay.tsx` e `src/lib/diceAnim.ts`. Biblioteca: `@3d-dice/dice-box-threejs`.

- Toda rolagem **nova** que chega ao histórico é animada em todas as telas que a recebem.
  As rolagens que já existiam quando a página abriu não são animadas.
- Os dados param **nos valores reais** da rolagem (notação predeterminada `2d20+1d6@17,4,3`).
  Todos veem o mesmo resultado; a animação não sorteia nada.
- Só são animados d4, d6, d8, d10, d12, d20 e d100, até 20 dados por rolagem. Outros dados (ex.: d3) e
  rolagens maiores aparecem só no histórico.
- Os dados saem na cor do personagem que rolou; as rolagens do mestre usam vermelho.
- Os dados aparecem **apenas sobre a área do mapa** (incluindo as faixas pretas laterais), nunca sobre o painel.
- Ao parar, aparece um destaque com quem rolou, a descrição e o total; tudo some depois de cerca de 2,2 s.
- Se chegar uma rolagem nova durante uma animação, a anterior é interrompida.
- Cada pessoa pode desligar a animação na seção Dados ("Animação 3D dos dados"), salvo no navegador (`rpg.diceAnim`).
- A biblioteca (~140 KB comprimidos) só é baixada na primeira animação.

### 3.3 Mapa, grid e tokens

Arquivo: `src/components/MapView.tsx`.

**Mapa**
- A imagem da cena é desenhada no tamanho original; as coordenadas de tudo são em **pixels da imagem**.
- Cena sem imagem usa uma área cinza de 2100 × 1400.
- Ao abrir uma cena, o mapa é enquadrado inteiro na tela.
- Roda do mouse dá zoom (de 5% a 800%) em torno do cursor; arrastar o fundo move o mapa.
  Zoom e posição são de cada pessoa e não são sincronizados.

**Grid** (configurado por cena)
- `grid_size`: tamanho da célula em pixels da imagem (10 a 300, passo 0,5).
- `grid_offset_x` / `grid_offset_y`: deslocamento para alinhar as linhas ao desenho (0 até o tamanho da célula).
- `grid_color`, `grid_opacity` e `grid_visible`.
- As linhas têm sempre 1 pixel na tela, independente do zoom.
- Fluxo recomendado: ajustar primeiro o tamanho, depois o deslocamento.
- Os ajustes aparecem na hora para o mestre e são gravados após 300 ms sem mexer (`Table.tsx`, `updateGrid`).

**Tokens**
- Posição `x`, `y` = canto superior esquerdo do token, em pixels da imagem.
- Tamanho em quadrados: 0,5, 1, 2, 3 ou 4 (ex.: 2 = ocupa 2×2). O mestre muda qualquer token na aba Cena; o jogador muda o do
  próprio personagem na aba Personagem (em todas as cenas). Um personagem colocado numa cena nova entra com o tamanho dos
  outros tokens dele.
- Ao soltar um token, ele **encaixa no grid** (arredonda para a célula mais próxima).
- Quem pode arrastar: o mestre arrasta todos; o jogador só o token do próprio personagem.
- Visual: com imagem, a imagem é desenhada **inteira, sem borda nem recorte**, mantendo a proporção
  (as artes já têm moldura). Sem imagem, um círculo na cor com as iniciais. O nome aparece abaixo.
- Token selecionado pelo mestre ganha um contorno amarelo tracejado.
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
- Apagar um personagem apaga os tokens dele em todas as cenas; as rolagens antigas ficam, sem vínculo.
- **PV e PM** (colunas `hp_max`/`mp_max` para os máximos e `hp`/`mp` para os atuais; nulo = não preenchido):
  - Os **máximos** ficam na ficha (seção "Pontos de vida e de mana"), gravados junto com ela no "Salvar ficha".
    Inteiros de 0 a 9999, copiados da ficha física; nada é calculado.
  - Os **atuais** ficam na aba **Mesa** (`src/components/VitalsPanel.tsx`), num campo com o máximo ao lado
    (ex.: `12 / 20`) e uma barra que mostra a proporção. Gravam ao sair do campo ou com Enter; Esc desfaz.
    Aceitam negativos (de -9999 a 9999), porque em Tormenta20 o PV pode ficar abaixo de 0.
    O atual não é limitado pelo máximo (PV temporário, por exemplo). Sem máximo preenchido aparece `/ ?`.
  - O jogador vê e edita só o próprio personagem; o mestre vê e edita todos, com nome e imagem.
  - Todos recebem as mudanças ao vivo pelo Realtime da tabela `characters`.

**Ficha** (botão "Ficha" em cada personagem; listas em `src/lib/sheet.ts`)
- O mestre preenche aqui; o jogador preenche a do próprio personagem na aba **Personagem**. Os dois editam a mesma ficha
  (quem salvar por último vale). Os valores são os **totais** que já estão na ficha física (ex.: SAB 6, Fortitude 15);
  o sistema não soma atributo, nível nem treinamento.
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

### 3.5 NPCs (biblioteca)

Aba **NPCs** (`NpcsTab`). Tabela `npcs`.
- Cada NPC salvo tem nome, tamanho, foto (opcional) e cor (usada quando não há foto).
- Colocar um NPC numa cena **copia** nome, tamanho, foto e cor para o token, que guarda o vínculo em `npc_id`.
  **Mudar o NPC depois não altera os tokens já colocados.**
- Apagar um NPC da biblioteca não apaga os tokens já colocados (`npc_id` vira nulo).
- Só o mestre vê a biblioteca.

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
- Para NPCs: escolher o NPC, a quantidade (1 a 30) e clicar em "Colocar".
- Numeração: se houver mais de um token do mesmo NPC na cena, eles recebem números em sequência
  (Capanga 1, Capanga 2…), continuando a partir dos que já existem.
- Posição inicial: as próximas casas livres do grid, da esquerda para a direita (12 colunas), de cima para baixo,
  começando na coluna 1, linha 1. NPCs maiores pulam casas conforme o tamanho.
- ⧉ duplica um token de NPC (segue a numeração); ✕ tira o token da cena; "Tirar todos os NPCs" remove todos os
  tokens que não são de personagens.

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
- A barra fica no canto superior esquerdo do mapa: seta (sem área), esfera, cone, linha e quadrado.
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

### 3.8 Magias

Arquivos: `src/lib/spells.ts` (lista de magias, fixa no código), `src/lib/sprites.ts` (folhas de sprite),
`src/components/SpellsPanel.tsx` (aba), `src/components/SpellEffectNode.tsx` (animação) e
`src/hooks/useSpellEffects.ts` (envio a todos).

- Aba **Magias** no painel lateral, para jogadores e mestre. Por enquanto só existe **Bola de Fogo**
  (esfera de 6 m de raio). O sistema não calcula dano nem gasta PM (fichas são físicas).
- Quem lança: o jogador usa o token do próprio personagem na cena (sem token, o botão "Lançar" fica
  desabilitado). O mestre usa o token selecionado no mapa e pode escolher a magia antes: com a mira ativa,
  clicar num token só o seleciona como quem lança (não lança); clicar no mapa vazio lança e não desfaz a seleção.
- "Lançar" ativa a mira: a esfera aparece tracejada seguindo o mouse (mesma regra da esfera de área, centro na
  interseção) **só na tela de quem lança**. Esc ou "Cancelar" desiste. Escolher uma ferramenta de área também cancela.
- No clique, o projétil sai do centro do token de quem lança e voa até o centro da esfera, usando o quadro do
  sprite que aponta para o sentido do movimento (8 direções). Ao chegar, só some aos poucos (0,25 s), sem crescer e sem brilho na área.
- A animação aparece para todos na mesma cena pelo **Broadcast** do Supabase Realtime (canal `efeitos:<cena>`).
- A tela de quem lança grava a área em `areas` (com `sprite = 'fogo'`) já no lançamento, com id gerado ali e
  enviado junto no Broadcast. Todas as telas mantêm essa área escondida até o projétil chegar, então o fogo aparece
  no mesmo instante em que o projétil some, sem esperar o banco. A imagem de fogo é repetida em cada casa afetada, acima do mapa e **abaixo dos tokens**
  (personagens e NPCs); o projétil é desenhado **acima** dos tokens. Apaga-se como qualquer área (botão direito,
  "Apagar minhas", "Apagar todas").

**Imagens de área**: PNG em `public/sprites/areas/`, registrado em `AREA_SPRITES` (`src/lib/sprites.ts`) e usado
no campo `areaSprite` da magia. É uma faixa horizontal de quadros quadrados (lado = altura da imagem), tocada em
loop a cada `frameMs` (`frames = 1` = imagem parada). É desenhado uma vez por casa afetada; todas as áreas com a
mesma imagem ficam sincronizadas. Origem do fogo: GIF "fire field" (Tenor), convertido em faixa de 128 px com fundo
transparente.

**Padrão das folhas de sprite direcionais** (todas as próximas devem seguir o mesmo da Bola de Fogo):
- PNG com fundo transparente, uma linha com **9 quadros quadrados**; o lado do quadro é a altura da imagem
  (288×32 = 9 quadros de 32×32).
- Os 9 quadros são uma grade 3×3 lida da esquerda para a direita e de cima para baixo, com o **meio vazio**:

  | Índice | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | Sentido | ↖ NO | ↑ N | ↗ NE | ← O | (vazio) | → L | ↙ SO | ↓ S | ↘ SE |

  O sentido é para onde o projétil vai (a cabeça; o rastro fica do lado oposto).
- Para adicionar: salve em `public/sprites/projeteis/<nome>.png`, registre em `SPRITES` (`src/lib/sprites.ts`)
  com `frame` = altura da imagem, e use o id no campo `projectile` da magia em `SPELLS`. Se uma folha vier em
  outra ordem, ajuste só o `frames` dela.
- Desenhado sem suavização (pixel art), com cerca de 1,2 quadrado de lado.

### 3.9 Interface

- Painel lateral à direita com 380 px; em telas com menos de 900 px o painel vai para baixo do mapa.
- Abas do mestre: **Mesa** (dados), **Magias**, **Sessões**, **Cena**, **NPCs**, **Personagens**. Jogadores veem **Mesa**, **Magias** e **Personagem**.
- Seções com título podem ser recolhidas; o estado fica salvo no navegador (`rpg.sections`).

## 4. Banco de dados

Migrações em `supabase/migrations/`, aplicadas no Supabase **em ordem** (pelo SQL Editor ou pela Management API):

| Arquivo | Conteúdo |
| --- | --- |
| `0001_init.sql` | characters, scenes, tokens, rolls, RLS, função `set_active_scene`, bucket `assets`, Realtime |
| `0002_sessions_npcs.sql` | sessions, npcs, `scenes.session_id`, `scenes.sort`, `tokens.npc_id`, RLS, Realtime |
| `0003_areas.sql` | areas (áreas de efeito), RLS, Realtime |
| `0004_fichas.sql` | `characters.sheet` (ficha mínima para testes) |
| `0005_area_sprite.sql` | `areas.sprite` (imagem da área, ex.: fogo da Bola de Fogo) |
| `0006_jogadores_editam.sql` | jogadores editam ficha, imagem e tamanho do token; bucket `jogadores` |
| `0007_pv_pm.sql` | PV/PM passam a aceitar nulo (valores de exemplo apagados), limites, `anon` altera `hp_max`/`mp_max` |

Para mudar o banco, **crie um arquivo novo** (`0007_...sql`) em vez de editar os antigos, e rode-o no SQL Editor.
Lembre de: habilitar RLS em tabela nova, criar as policies, ajustar os GRANTs do `anon` e adicionar a tabela
à publicação `supabase_realtime` se ela precisar atualizar ao vivo.

Relações principais:
- `tokens.scene_id` → `scenes` (apagar cena apaga tokens)
- `tokens.character_id` → `characters` (apagar personagem apaga tokens)
- `tokens.npc_id` → `npcs` (apagar NPC deixa nulo)
- `scenes.session_id` → `sessions` (apagar sessão deixa nulo; a interface apaga as cenas antes)
- `rolls.character_id` → `characters` (apagar personagem deixa nulo)
- `areas.scene_id` → `scenes` (apagar cena apaga áreas)
- `areas.character_id` → `characters` (apagar personagem deixa nulo)

Storage: bucket público `assets`, com pastas `maps/` (mapas) e `tokens/` (personagens e NPCs), onde só o mestre envia.
Bucket público `jogadores`, pasta `tokens/`, para as imagens que os jogadores enviam (só PNG, JPG, WebP e GIF, até 5 MB;
jogadores não alteram nem apagam arquivos). Imagens substituídas não são apagadas de nenhum bucket.

## 5. Mapa do código

```
src/
  App.tsx ................ escolhe entre tela inicial e mesa; guarda o papel em localStorage
  main.tsx ............... ponto de entrada
  index.css .............. todo o estilo (tema escuro)
  vendor.d.ts ............ tipos da biblioteca de dados 3D
  lib/
    supabase.ts .......... cliente Supabase e upload de imagens
    types.ts ............. tipos das tabelas
    dice.ts .............. interpretador e sorteio das expressões de dados
    diceAnim.ts .......... converte o detalhe da rolagem em notação para a animação
    areas.ts ............. regras de área de efeito: casas de esfera, cone, linha e quadrado
    sheet.ts ............. ficha para testes: listas de atributos e perícias, testes preenchidos
    spells.ts ............ magias pré-definidas (Bola de Fogo)
    sprites.ts ........... folhas de sprite direcionais e o padrão dos 9 quadros
  hooks/
    useTable.ts .......... lê uma tabela e relê a cada mudança vinda do Realtime
    useSession.ts ........ sessão de login do mestre
    useSpellEffects.ts ... magias em andamento, enviadas a todos pelo Broadcast do Realtime
  components/
    Home.tsx ............. escolha de personagem e login do mestre
    Table.tsx ............ tela da mesa: estado geral, abas, cena ativa x em edição, gravação do grid
    MapView.tsx .......... mapa, grid, tokens, áreas, zoom e pan (react-konva)
    AreaToolbar.tsx ...... barra de ferramentas de áreas (forma, tamanho, unidade)
    SpellsPanel.tsx ...... aba Magias: lista e botão Lançar
    SpellEffectNode.tsx .. animação do projétil e do brilho da área
    DicePanel.tsx ........ modos teste/comum, campo de rolagem, botões rápidos, histórico Minhas/Todos
    DiceOverlay.tsx ...... animação 3D sobre o mapa
    GmPanel.tsx .......... abas do mestre: SessionsTab, SceneTab, NpcsTab, CharactersTab (com SheetEditor)
    PlayerPanel.tsx ...... aba Personagem do jogador: imagem e tamanho do token, ficha (reusa SheetEditor)
    VitalsPanel.tsx ...... PV e PM atuais na aba Mesa, com o máximo da ficha ao lado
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
| `rpg.diceAnim` | animação 3D ligada/desligada |
| `rpg.diceMode` | modo da seção Dados: teste de perícia/atributo ou rolagem comum |
| `rpg.areaTool` | tamanho de cada forma de área, unidade (metros/quadrados) e cor escolhida |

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
- Editar um NPC da biblioteca não atualiza tokens já colocados.
- O bundle principal tem ~800 KB (react-konva e Supabase); dá para dividir se o carregamento ficar lento.
