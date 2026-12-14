-- Imagem desenhada em cada casa da área (ex.: 'fogo' da Bola de Fogo). Nula = área comum.
alter table public.areas add column if not exists sprite text;
