// A throw from the top of a very high mountain on an airless Earth. Lengths are in Earth radii. A speed is given as the
// square of its share of the speed that keeps a ball in a circle, which is the only number the path depends on.

/** The mountain's top, from the centre of the Earth. */
export const TOP = 1.17
const RADIUS_KM = 6371
/** Newton's constant times the mass of the Earth, in km³/s². */
const PULL = 398_600

/** The speed that keeps a ball at this height going round, in km/s. */
export const CIRCLE = Math.sqrt(PULL / (RADIUS_KM * TOP))

export type Throw = {
  push: number
  /** How far round the Earth it comes down, in radians. Without it, it never does. */
  lands?: number
  /** Points along the way, from the centre of the Earth, with y pointing down as on a screen. */
  path: [x: number, y: number][]
}

/** Every path is part of an ellipse with the centre of the Earth at one focus. */
export const reach = (push: number, angle: number) => (TOP * push) / (1 + (push - 1) * Math.cos(angle))

const STEPS = 160

export function throwAt(push: number): Throw {
  // The point opposite the start is as low as the path gets.
  const lowest = (TOP * push) / (2 - push)
  const lands = lowest < 1 ? Math.acos(Math.max(-1, Math.min(1, (TOP * push - 1) / (push - 1)))) : undefined
  const end = lands ?? Math.PI * 2
  const path = Array.from({ length: STEPS + 1 }, (_, step): [number, number] => {
    const angle = (end * step) / STEPS
    const away = reach(push, angle)
    return [away * Math.sin(angle), -away * Math.cos(angle)]
  })
  return { push, lands, path }
}

/** Where it lands, along the ground, in km. */
export const distance = (lands: number) => lands * RADIUS_KM

/** How fast the ball goes round, in radians for each unit of time: it sweeps equal areas in equal times. */
export const sweep = (push: number, angle: number) => Math.sqrt(TOP * push) / reach(push, angle) ** 2
