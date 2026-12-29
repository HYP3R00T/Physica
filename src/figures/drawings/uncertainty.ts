import { box, type Drawing, dot, panel, path, through, word } from "./ink.ts"

/** Six readings of one time. Their mean is 1.24 s. */
export const TIMES = [1.17, 1.31, 1.22, 1.28, 1.19, 1.27]

const clock = (y: number, step: number, name: string, small: string) => {
  const at = (t: number) => 170 + ((t - 0.4) / 1.2) * 460
  return [
    path(`M170 ${y}H640`, "thin"),
    word(name, 0, y - 4),
    word(small, 0, y + 28, "q i"),
    ...TIMES.map((time) => {
      const read = Math.round(time / step) * step
      return box(at(read - step / 2), y - 24, Math.max(3, (step * 460) / 1.2), 20, step < 0.1 ? "fill" : "veil")
    }),
  ]
}

const speed = () => {
  const X = (t: number) => 70 + t * 330
  const Y = (d: number) => 300 - d * 150
  const [d, t, dd, dt] = [1.5, 1.24, 0.03, 0.05]
  const far = (k: number, d: number, t: number): [number, number] => [X(t * k), Y(d * k)]
  return panel(
    660,
    376,
    path(`M70 20V300H640`),
    [0.5, 1, 1.5].map((s) => path(`M${X(s)} 300v6`) + word(s.toFixed(1), X(s), 328, "mid q")),
    [0.5, 1, 1.5].map((m) => path(`M70 ${Y(m)}h-6`) + word(m.toFixed(1), 56, Y(m) + 6, "end q")),
    path(through([far(0, d + dd, t - dt), far(1.12, d + dd, t - dt)]), "thin dash"),
    path(through([far(0, d - dd, t + dt), far(1.12, d - dd, t + dt)]), "thin dash"),
    path(through([far(0, d, t), far(1, d, t)]), "red"),
    box(X(t - dt), Y(d + dd), 2 * dt * 330, 2 * dd * 150, "blue"),
    dot(X(t), Y(d), 4),
    word("distance, m", 82, 32, "i q"),
    word("time, s", 640, 370, "i q end"),
    word("steepest", 498, 40, "end q"),
    word("flattest", 552, 58, "q"),
  )
}

export const uncertainty: Record<string, Drawing> = {
  "six-times": {
    description: "Six dots on a line of times, scattered between 1.17 and 1.31 seconds.",
    panels: [
      panel(
        270,
        116,
        path("M10 60H260"),
        [1.1, 1.2, 1.3, 1.4].map(
          (t) => path(`M${10 + (t - 1.05) * 625} 60v6`) + word(t.toFixed(1), 10 + (t - 1.05) * 625, 84, "mid q"),
        ),
        TIMES.map((t) => dot(10 + (t - 1.05) * 625, 48, 4.5, "fill-red")),
        word("time, s", 260, 111, "i q end"),
      ),
    ],
  },
  "three-clocks": {
    description:
      "The same six times on three clocks. A clock that shows whole seconds gives one wide block for all of them. One with tenths gives two narrower blocks. One with hundredths gives six thin marks.",
    panels: [
      panel(
        660,
        290,
        clock(44, 1, "seconds", "all read 1 s"),
        clock(130, 0.1, "tenths", "1.2 s or 1.3 s"),
        clock(216, 0.01, "hundredths", "all different"),
        [0.5, 1, 1.5].map((t) => word(`${t.toFixed(1)} s`, 170 + ((t - 0.4) / 1.2) * 460, 276, "mid q")),
      ),
    ],
  },
  "one-millimetre": {
    description:
      "A grain of rice and a pencil, each with the same uncertainty of one millimetre at its end. On the grain it is a large share of the length, on the pencil it can hardly be seen.",
    panels: [
      panel(
        270,
        130,
        word("6 mm ± 1 mm", 6, 22),
        box(6, 33, 9, 18, "wash"),
        box(6 + 7.5, 27, 3, 30, "fill-red"),
        word("170 mm ± 1 mm", 6, 86),
        box(6, 98, 255, 18, "wash"),
        box(6 + 253.5, 92, 3, 30, "fill-red"),
      ),
    ],
  },
  "speed-box": {
    description:
      "A graph of distance against time. The measurement lies in a small box around 1.24 seconds and 1.50 metres. Dashed lines from zero through two opposite corners of the box are the steepest and the flattest that it allows.",
    panels: [speed()],
  },
}
