# Mesa de Tormenta20

Mesa virtual simples para jogar Tormenta20 online: 1 mestre e até 4 jogadores, cada um no seu computador.

- Rolador de dados ao vivo com histórico (`1d20+5`, `2d6+1d4-1`, `2d20kh1`, `d%`…), destaque de 20 e 1 naturais e rolagens escondidas do mestre.
- Painel do grupo com PV e PM de cada personagem, atualizado ao vivo (clique na barra para digitar `-7`, `+3` ou um valor).
- Mapa com tokens arrastáveis, zoom e pan, e um grid desenhado por cima da imagem que o mestre ajusta (tamanho, deslocamento, cor, opacidade).
- Jogadores não fazem login: abrem o link e escolhem o personagem. Só o mestre tem conta.

Regras de negócio, arquitetura e mapa do código: [docs/DOCUMENTACAO.md](docs/DOCUMENTACAO.md).

Stack: React + Vite + TypeScript, react-konva para o mapa e Supabase (Postgres com RLS, Realtime, Storage e Auth).

## Configuração (uma vez)

1. **Banco:** no painel do Supabase, abra **SQL Editor**, cole o conteúdo de
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) e clique em **Run**. Depois faça o mesmo com
   [`0002_sessions_npcs.sql`](supabase/migrations/0002_sessions_npcs.sql).
2. **Conta do mestre:** em **Authentication > Users > Add user > Create new user**, crie seu usuário com e-mail e senha
   (marque "Auto Confirm User").
3. **Fechar cadastros:** em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**.
   Qualquer conta logada tem poder de mestre, então só a sua deve existir.
4. **Chaves:** copie `.env.example` para `.env.local` e preencha com a Project URL e a publishable key
   (Project Settings > API Keys). Nunca use a chave secreta/service_role no front.

## Rodando

```bash
npm install
npm run dev
```

Abra http://localhost:5173. O site publicado fica em https://mesa-tormenta20.giovanni-sbussola.workers.dev (Cloudflare). Para publicar uma nova versão: `npm run build` e `npx wrangler@latest deploy`.

## Preparando a sessão (mestre)

1. **Personagens:** crie os personagens do grupo (nome, cor e imagem do token).
2. **NPCs:** monte a biblioteca de NPCs (nome, tamanho e imagem) para reaproveitar em qualquer cena.
3. **Sessões:** crie uma sessão e adicione as cenas dela, cada uma com o seu mapa. Clicar no nome de uma cena abre ela para você preparar sem que os jogadores vejam.
4. **Cena:** ajuste o grid e coloque os tokens. Escolha um NPC e a quantidade para colocar vários de uma vez (ex.: 5 capangas). As posições ficam salvas na cena.
5. Na hora de jogar, clique em **Mostrar** na cena.

Cada jogador só arrasta o próprio token. O mestre arrasta todos.

## Observações

- As rolagens são feitas no navegador de quem rola (gerador criptográfico). Entre amigos isso basta.
- No plano gratuito o Supabase pausa o projeto após 7 dias sem uso; reative no painel com um clique.
