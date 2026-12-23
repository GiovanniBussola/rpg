/** Texto para comparar em buscas: sem acentos e em minúsculas. */
export const chave = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
