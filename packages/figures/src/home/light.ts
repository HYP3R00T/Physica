// How a prism of dense flint glass (Schott's N-SF10) bends light, from the law of refraction.

export type Vector = [x: number, y: number]

const COLOURS = 22

/** Wavelengths from red to violet, in micrometres. */
export const WAVES = Array.from({ length: COLOURS }, (_, index) => 0.68 - (index / (COLOURS - 1)) * 0.26)

/** The glass's refractive index at a wavelength, by Sellmeier's formula with the maker's numbers. */
export const refractiveIndex = (wave: number) => {
  const square = wave ** 2
  const terms = [
    [1.62153902, 0.0122241457],
    [0.256287842, 0.0595736775],
    [1.64447552, 147.468793],
  ]
  return Math.sqrt(1 + terms.reduce((sum, [b, c]) => sum + (b * square) / (square - c), 0))
}

/** A ray's direction after a surface with this normal. `ratio` is the index before it over the index after it. Gives
    nothing when no light gets through. */
export function bend([x, y]: Vector, normal: Vector, ratio: number): Vector | undefined {
  const along = x * normal[0] + y * normal[1]
  const way = along > 0 ? -1 : 1
  const cosine = Math.abs(along)
  const rest = 1 - ratio ** 2 * (1 - cosine ** 2)
  if (rest < 0) return undefined
  const push = (ratio * cosine - Math.sqrt(rest)) * way
  return [ratio * x + push * normal[0], ratio * y + push * normal[1]]
}

/** Where a ray meets the side from `a` to `b`, and the direction square to that side. */
export function meet(from: Vector, way: Vector, a: Vector, b: Vector): { spot: Vector; normal: Vector } | undefined {
  const side: Vector = [b[0] - a[0], b[1] - a[1]]
  const across = way[0] * side[1] - way[1] * side[0]
  if (Math.abs(across) < 1e-9) return undefined
  const gap: Vector = [a[0] - from[0], a[1] - from[1]]
  const far = (gap[0] * side[1] - gap[1] * side[0]) / across
  const share = (gap[0] * way[1] - gap[1] * way[0]) / across
  if (far < 1e-6 || share < 0 || share > 1) return undefined
  const length = Math.hypot(...side)
  return { spot: [from[0] + way[0] * far, from[1] + way[1] * far], normal: [side[1] / length, -side[0] / length] }
}
