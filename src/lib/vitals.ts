/** Valor atual e temporário de PV ou PM. */
export type Pool = { value: number | null; temp: number }

/**
 * Troca o valor atual por `next`, como o jogador digitou. Se for uma perda, ela sai primeiro dos
 * temporários; só o que sobrar diminui o atual. Ganhos vão para o atual (temporário não se recupera).
 * Ex.: 100 de PV e 50 temporários; digitar 80 (perdeu 20) deixa 100 de PV e 30 temporários.
 */
export function applyLoss(pool: Pool, next: number | null): Pool {
  const { value, temp } = pool
  if (next === null || value === null || next >= value) return { value: next, temp }
  const absorbed = Math.min(temp, value - next)
  return { value: next + absorbed, temp: temp - absorbed }
}

/** Gasta `cost` pontos: primeiro dos temporários, depois do atual, que pode ficar abaixo de zero (até o limite do banco). */
export function spend(pool: Pool, cost: number): Pool {
  if (pool.value === null) return pool
  return applyLoss(pool, Math.max(-9999 - pool.temp, pool.value - cost))
}

/** Recupera `amount` pontos do atual, até o máximo. Quem já está acima do máximo continua como está. */
export function recover(pool: Pool, amount: number, max: number | null): Pool {
  if (pool.value === null) return pool
  const cheio = max === null ? Infinity : Math.max(max, pool.value)
  return { ...pool, value: Math.min(cheio, pool.value + amount) }
}

/** Pontos disponíveis para gastar (atual + temporários). Nulo se o atual não foi preenchido. */
export function available(pool: Pool): number | null {
  return pool.value === null ? null : pool.value + pool.temp
}
