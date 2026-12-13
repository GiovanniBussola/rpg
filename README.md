# Mesa de Tormenta20

Mesa virtual simples para jogar Tormenta20 online: 1 mestre e até 4 jogadores, cada um no seu computador.

- Rolador de dados ao vivo com histórico (`1d20+5`, `2d6+1d4-1`, `2d20kh1`, `d%`…), destaque de 20 e 1 naturais e rolagens escondidas do mestre.
- Painel do grupo com PV e PM de cada personagem, atualizado ao vivo (clique na barra para digitar `-7`, `+3` ou um valor).
- Mapa com tokens arrastáveis, zoom e pan, e um grid desenhado por cima da imagem que o mestre ajusta (tamanho, deslocamento, cor, opacidade).
- Jogadores não fazem login: abrem o link e escolhem o personagem. Só o mestre tem conta.

Stack: React + Vite + TypeScript, react-konva para o mapa e Supabase (Postgres com RLS, Realtime, Storage e Auth).

## Configuração (uma vez)

1. **Banco:** no painel do Supabase, abra **SQL Editor**, cole o conteúdo de
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) e clique em **Run**.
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

Abra http://localhost:5173. Para outras pessoas entrarem é preciso publicar o site (Vercel ou Cloudflare Pages), que é o próximo passo.

## Preparando a sessão (mestre)

1. Entre como mestre e abra a aba **Mestre**.
2. Em **Personagens**, crie os personagens do grupo (nome, cor, PV/PM máximos e uma imagem opcional para o token).
3. Em **Cenas**, crie uma cena enviando a imagem do mapa. Ela já aparece para todos.
4. Em **Grid**, ajuste o tamanho da célula até bater com o desenho e depois o deslocamento X/Y.
5. Em **Tokens nesta cena**, coloque os personagens no mapa e adicione NPCs e monstros.

Cada jogador só arrasta o próprio token. O mestre arrasta todos.

## Observações

- As rolagens são feitas no navegador de quem rola (gerador criptográfico). Entre amigos isso basta.
- No plano gratuito o Supabase pausa o projeto após 7 dias sem uso; reative no painel com um clique.
