import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { about } from "../../src/figures/about.ts"
import { drawings } from "../../src/figures/drawings/index.ts"
import { opened, still } from "../../src/figures/kit/still.ts"
import { scenes } from "../../src/figures/scenes.ts"

test("every scene has words, and every word belongs to a scene", () => {
  expect(Object.keys(about).sort()).toEqual(Object.keys(scenes).sort())
  for (const [name, scene] of Object.entries(scenes)) {
    expect(Object.keys(about[name].views).sort()).toEqual(Object.keys(scene.views).sort())
    expect(Object.keys(about[name].readouts).sort()).toEqual(Object.keys(scene.readouts ?? {}).sort())
    for (const [control, { press }] of Object.entries(about[name].controls)) {
      expect(press ? "flat" in scene && scene.press : scene.values).toHaveProperty(control)
    }
    if ("flat" in scene) {
      expect(Object.keys(about[name].tasks ?? {}).sort()).toEqual(Object.keys(scene.tasks ?? {}).sort())
      continue
    }
    for (const { other } of Object.values(scene.views)) if (other) expect(scene.views).toHaveProperty(other)
  }
})

test("a page can load every scene", () => {
  const code = readFileSync(new URL("../../src/figures/lesson.ts", import.meta.url), "utf8")
  for (const name of Object.keys(scenes)) expect(code).toContain(`import("./${name}/scene.ts")`)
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

test("every number of a flat figure can be read in every view", () => {
  for (const [name, scene] of Object.entries(scenes)) {
    if (!("flat" in scene)) continue
    for (const view of Object.keys(scene.views)) {
      const state = opened(scene, view)
      for (const [readout, read] of Object.entries(scene.readouts ?? {})) {
        expect(read(state.values, state.memory, state), `${name}, ${view}, ${readout}`).toMatch(
          /^(?!.*(?:NaN|undefined|Infinity)).+/,
        )
      }
      for (const task of Object.values(scene.tasks ?? {})) expect(task(state).done).toBe(false)
    }
  }
})

test("every still drawing is whole and has a description", () => {
  for (const [name, { description, panels }] of Object.entries(drawings)) {
    expect(description, name).toMatch(/\.$/)
    for (const panel of panels) {
      expect(panel, name).toMatch(/^<svg .*<\/svg>$/s)
      expect(panel, name).not.toMatch(/NaN|undefined|Infinity|,\[/)
    }
  }
})
