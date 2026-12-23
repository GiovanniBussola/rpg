-- Box de turnos e iniciativa. Aplicar depois do 0024_magia_acelerada.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- Uma linha por cena. Quem participa vem dos tokens (personagens na cena, mais o Mestre); aqui fica só a ordem.

create table public.turnos (
  scene_id uuid primary key references public.scenes (id) on delete cascade,
  -- Lista de {quem, roll, valor}: quem = id do personagem ou 'mestre'; valor nulo com roll preenchido = rolagem escondida.
  ordem jsonb not null default '[]'::jsonb check (jsonb_typeof(ordem) = 'array'),
  -- De quem é a vez. Nulo = o combate não começou.
  vez text,
  rodada integer not null default 1 check (rodada >= 1),
  -- Ligado pelo botão Iniciativa: as próximas rolagens de iniciativa entram na ordem.
  coletando boolean not null default false
);

alter table public.turnos enable row level security;
revoke all on public.turnos from anon;
grant select on public.turnos to anon;
grant all on public.turnos to authenticated;
create policy "todos leem os turnos" on public.turnos for select to anon using (true);
create policy "mestre gerencia os turnos" on public.turnos for all to authenticated using (true) with check (true);

alter publication supabase_realtime add table public.turnos;

-- Rolagem de iniciativa = a descrição começa com "Iniciativa" (é assim que o teste da ficha é gravado).
-- A do jogador vale para o personagem dele. A do mestre vale para o Mestre, a não ser que ele tenha usado a ficha de um
-- personagem ("Iniciativa · Tuk"). Só a primeira de cada um conta. Quando a última chega, a vez passa para o primeiro.
-- Roda como dono da tabela porque os jogadores não podem alterar turnos.
create function public.turnos_iniciativa() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  t public.turnos;
  autor text;
  entrada jsonb;
  pos integer;
  falta boolean;
begin
  for t in select * from public.turnos where coletando for update loop
    autor := new.character_id::text;
    if autor is null then
      select c.id::text into autor
      from public.characters c
      join public.tokens k on k.character_id = c.id and k.scene_id = t.scene_id
      where c.name = split_part(new.label, ' · ', 2)
      limit 1;
      autor := coalesce(autor, 'mestre');
    elsif not exists (select 1 from public.tokens k where k.scene_id = t.scene_id and k.character_id = new.character_id) then
      continue;
    end if;
    continue when exists (select 1 from jsonb_array_elements(t.ordem) e where e ->> 'quem' = autor);

    entrada := jsonb_build_object('quem', autor, 'roll', new.id, 'valor', case when new.is_hidden then null else new.total end);
    -- Entra antes do primeiro com valor menor; no empate, quem rolou antes fica na frente.
    -- O valor de uma rolagem escondida não vai para a tabela (os jogadores a leem): é buscado em rolls.
    select min(e.i) into pos
    from jsonb_array_elements(t.ordem) with ordinality e (item, i)
    where coalesce((e.item ->> 'valor')::integer, (select r.total from public.rolls r where r.id = (e.item ->> 'roll')::uuid), -9999) < new.total;
    t.ordem := case when pos is null then t.ordem || jsonb_build_array(entrada)
                    else jsonb_insert(t.ordem, array[(pos - 1)::text], entrada) end;

    select exists (
      select k.character_id::text from public.tokens k where k.scene_id = t.scene_id and k.character_id is not null
      union select 'mestre'
      except select e ->> 'quem' from jsonb_array_elements(t.ordem) e
    ) into falta;

    update public.turnos
    set ordem = t.ordem, coletando = falta, vez = case when falta then null else t.ordem -> 0 ->> 'quem' end
    where scene_id = t.scene_id;
  end loop;
  return null;
end $$;

revoke execute on function public.turnos_iniciativa() from public, anon, authenticated;

create trigger rolls_iniciativa after insert on public.rolls
  for each row when (new.label ~* '^\s*iniciativa\M') execute function public.turnos_iniciativa();

notify pgrst, 'reload schema';
