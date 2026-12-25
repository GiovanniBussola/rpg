# Mesa de Tormenta20

Leia `docs/DOCUMENTACAO.md` antes de mudar algo: ali estão as regras de negócio, o modelo de acesso e o mapa do código.

- Comunicação e textos da interface em português (PT-BR).
- Fichas são físicas. Existe só a ficha mínima (PV/PM máximos e valores totais de atributos, perícias e ofícios,
  informados pelo mestre ou pelo próprio jogador) e o PV/PM atuais no box à esquerda do mapa. As únicas contas pelas regras são as da
  criação de personagem e do subir de nível (atributos, PV, PM e perícias, `src/lib/personagem.ts` e `src/lib/evolucao.ts`). Não calcular
  mais nada pelas regras sem pedido explícito. O inventário é só texto, quantidade e valor, mais os Tibares: não calcula carga nem compra.
- Todo recurso de regra mostrado na criação ou na ficha diz o livro e a página (`src/lib/livros.ts`); textos são resumos próprios, nunca o do livro.
- Permissões ficam no banco (RLS/GRANT). Mudanças de banco vão em uma migração nova em `supabase/migrations/`
  (nunca editar as antigas) e precisam ser aplicadas no Supabase (SQL Editor ou Management API).
- Ao mudar uma regra de negócio, atualize `docs/DOCUMENTACAO.md` no mesmo commit.
- Verifique com `npm run build` antes de commitar.
