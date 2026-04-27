/**
 * Convert a win probability (0-1) to various odds formats.
 */
export function probabilityToOdds(probability) {
  if (probability <= 0 || probability >= 1) return null

  const decimal = 1 / probability
  const american = probability >= 0.5
    ? Math.round(-probability / (1 - probability) * 100)
    : Math.round((1 - probability) / probability * 100)

  const fractionDecimal = decimal - 1
  const fraction = toSimpleFraction(fractionDecimal)

  return {
    decimal: parseFloat(decimal.toFixed(2)),
    american: probability >= 0.5 ? american : `+${american}`,
    fractional: fraction,
    impliedProbability: parseFloat((probability * 100).toFixed(1)),
  }
}

/**
 * Convert decimal odds to American moneyline format.
 */
export function decimalToAmerican(decimal) {
  if (decimal >= 2.0) {
    return `+${Math.round((decimal - 1) * 100)}`
  }
  return `${Math.round(-100 / (decimal - 1))}`
}

/**
 * Convert American odds to implied probability.
 */
export function americanToImplied(american) {
  const n = parseInt(String(american).replace('+', ''))
  if (n > 0) return 100 / (n + 100)
  return Math.abs(n) / (Math.abs(n) + 100)
}

function toSimpleFraction(decimal) {
  const tolerance = 1.0e-6
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1
  let b = decimal
  do {
    const a = Math.floor(b)
    let aux = h1
    h1 = a * h1 + h2
    h2 = aux
    aux = k1
    k1 = a * k1 + k2
    k2 = aux
    b = 1 / (b - a)
  } while (Math.abs(decimal - h1 / k1) > decimal * tolerance && k1 < 20)

  return `${h1}/${k1}`
}

export function formatKelly(fraction) {
  if (fraction <= 0) return '0%'
  return `${(fraction * 100).toFixed(1)}%`
}

export function formatEV(ev) {
  if (ev > 0) return `+${ev.toFixed(2)}`
  return ev.toFixed(2)
}
