/** Load the surface renderer through the active client module revision. */
type RendererModule = typeof import('./renderer.ts')

declare const require: { async(path: './client.surface.js'): Promise<RendererModule> }

/** Resolve a React lazy component, retrying one failed chunk load before React caches the rejection. */
export async function loadSurfaceRenderer() {
  const load = () => require.async('./client.surface.js')
  const { A2UIRenderer } = await load().catch(load)
  return { default: A2UIRenderer }
}
