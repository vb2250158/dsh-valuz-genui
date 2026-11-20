/** Load the surface renderer through the active client module revision. */
type RendererModule = typeof import('./renderer.ts')

declare const require: { async(path: './client.surface.js'): Promise<RendererModule> }

/** Resolve a React lazy component from the package's surface chunk. */
export async function loadSurfaceRenderer() {
  const { A2UIRenderer } = await require.async('./client.surface.js')
  return { default: A2UIRenderer }
}
