/** Livros de onde vêm os recursos da criação de personagem. "Livro base" é o Tormenta20 Edição Jogo do Ano. */
export const LIVROS = ['Livro base', 'Ameaças de Arton', 'Heróis de Arton', 'Deuses de Arton', 'Bestiário de Arton', 'Atlas de Arton'] as const
export type Livro = (typeof LIVROS)[number]

export type Fonte = { livro: Livro; pagina: number }

/** "Livro base, p. 41". */
export const fonteTexto = (f: Fonte) => `${f.livro}, p. ${f.pagina}`

/** Identificador estável a partir do nome (o que a ficha guarda): "Fúria Divina" → "furia-divina". */
export function idDe(nome: string) {
  return nome
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
