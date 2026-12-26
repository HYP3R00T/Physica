import { expect, test } from "vitest"
import { about } from "../src/about.ts"
import { still } from "../src/kit/still.ts"
import { scenes } from "../src/scenes.ts"

test("every scene has words, and every word belongs to a scene", () => {
  expect(Object.keys(about).sort()).toEqual(Object.keys(scenes).sort())
  for (const [name, scene] of Object.entries(scenes)) {
    expect(Object.keys(about[name].views).sort()).toEqual(Object.keys(scene.views).sort())
    expect(Object.keys(about[name].readouts).sort()).toEqual(Object.keys(scene.readouts ?? {}).sort())
    for (const control of Object.keys(about[name].controls)) expect(scene.values).toHaveProperty(control)
    for (const { other } of Object.values(scene.views)) if (other) expect(scene.views).toHaveProperty(other)
  }
})

test("every view has a still picture", () => {
  for (const scene of Object.values(scenes)) {
    for (const view of Object.keys(scene.views)) {
      const picture = still(scene, view, view)
      expect(picture).toMatch(/^<svg .*<\/svg>$/s)
      expect(picture).not.toMatch(/NaN|undefined|Infinity/)
    }
  }
})
