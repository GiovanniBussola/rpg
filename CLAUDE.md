# Mesa de Tormenta20

Leia `docs/DOCUMENTACAO.md` antes de mudar algo: ali estão as regras de negócio, o modelo de acesso e o mapa do código.

- Comunicação e textos da interface em português (PT-BR).
- Fichas são físicas: não adicionar PV/PM, atributos ou fichas sem pedido explícito.
- Permissões ficam no banco (RLS/GRANT). Mudanças de banco vão em uma migração nova em `supabase/migrations/`
  (nunca editar as antigas) e precisam ser rodadas no SQL Editor do Supabase pelo Giovanni.
- Ao mudar uma regra de negócio, atualize `docs/DOCUMENTACAO.md` no mesmo commit.
- Verifique com `npm run build` antes de commitar.
