-- Jogadores editam o próprio personagem: ficha (atributos, perícias, ofícios), imagem do token e tamanho do token.
-- Aplicar depois do 0005_area_sprite.sql.
--
-- Jogadores não têm login, então o banco não sabe qual personagem é de quem: estas permissões valem para
-- QUALQUER personagem. A regra "só o próprio" é feita na interface, como no movimento de tokens.
-- O mestre (authenticated) não é afetado: as checagens abaixo ficam só na policy do anon.

-- characters: anon passa a alterar também a ficha e a imagem -----------------------------------------

grant update (sheet, image_url) on public.characters to anon;

drop policy "jogadores alteram PV/PM" on public.characters;
create policy "jogadores alteram o personagem" on public.characters for update to anon
  using (true)
  with check (
    -- Ficha: precisa ser um objeto JSON e ter tamanho razoável (uma ficha cheia tem ~1 KB).
    jsonb_typeof(sheet) = 'object'
    and pg_column_size(sheet) < 16384
    -- Imagem: só arquivos do Storage deste projeto (nada de links externos).
    and (image_url is null or image_url like '%/storage/v1/object/public/%')
  );

-- tokens: anon passa a alterar também o tamanho dos tokens de personagens -----------------------------

grant update (size) on public.tokens to anon;

drop policy "jogadores movem tokens de personagens" on public.tokens;
create policy "jogadores movem tokens de personagens" on public.tokens for update to anon
  using (character_id is not null)
  with check (character_id is not null and size in (0.5, 1, 2, 3, 4));

-- Storage: bucket separado para as imagens enviadas por jogadores --------------------------------------
-- Público para leitura, só imagens, até 5 MB. Jogadores só enviam arquivos novos (não alteram nem apagam).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jogadores', 'jogadores', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "jogadores enviam imagens de token" on storage.objects for insert to anon
  with check (bucket_id = 'jogadores' and (storage.foldername(name))[1] = 'tokens');
create policy "mestre gerencia imagens de jogadores" on storage.objects for all to authenticated
  using (bucket_id = 'jogadores') with check (bucket_id = 'jogadores');
