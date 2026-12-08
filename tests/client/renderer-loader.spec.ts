import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { ModuleKind, transpileModule } from 'typescript'
import { expect, it, vi } from 'vitest'

const source = readFileSync(new URL('../../src/client/renderer-loader.ts', import.meta.url), 'utf8')
const { outputText } = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS } })

it('retries once when the package renderer chunk fails to load', async () => {
  const renderer = () => null
  const load = vi.fn()
    .mockRejectedValueOnce(new Error('chunk download interrupted'))
    .mockResolvedValueOnce({ A2UIRenderer: renderer })
  const exports: Partial<typeof import('../../src/client/renderer-loader.ts')> = {}
  runInNewContext(outputText, { exports, require: { async: load } })

  await expect(exports.loadSurfaceRenderer!()).resolves.toEqual({ default: renderer })
  expect(load.mock.calls).toEqual([['./client.surface.js'], ['./client.surface.js']])
})
