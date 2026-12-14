/**
 * Two-target build:
 * - the Node host half (`lib/index.js`), with the Valuz catalog and stream code inlined;
 * - the browser registration module and its on-demand surface chunk. The
 *   chunk inlines A2UI and its styles and uses the shell's React runtime.
 *
 * `prepare` runs this after a git install, self-contained: the `@valuz/*`
 * packages install from npm like any dependency, so a consumer needs no
 * sibling checkout or extra build step.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { basename, dirname, relative, resolve as resolvePath } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type UserConfig } from 'tsdown'
import { bundle, transform } from 'lightningcss'

const resolve = createRequire(import.meta.url).resolve
const projectDir = dirname(fileURLToPath(import.meta.url))

const PLUGIN_ID = '@valuz/dsh-valuz-genui'

/**
 * Platform modules the dsh web shell shares; everything else inlines. Mirrors
 * `PLATFORM_MODULES` in deepseek-harness `packages/client/web/src/platform.ts`
 * (dsh 0.2.0-rc.2); re-check it when the supported dsh range changes.
 */
const CLIENT_EXTERNALS = [
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-dockkit',
]

const CSS_VIRTUAL_PREFIX = '\0genui-css:'
const CSS_VIRTUAL_SUFFIX = '.mjs'
const cssFiles = new Map<string, string>()

/** Compile a `.module.css` / `.css` import into an injecting module. */
const cssPlugin = {
  name: 'genui-css-inline',
  resolveId(source: string, importer: string | undefined): string | null {
    if (!source.endsWith('.css')) return null
    // Bare specifiers (`@valuz/a2ui/styles.css`) go through the package
    // exports map; relative ones resolve against the importer.
    const isRelative = importer !== undefined && source.startsWith('.')
    const file = isRelative
      ? resolvePath(dirname(importer), source)
      : resolve(source)
    // Build output exposes virtual IDs and CSS Modules hash their filenames.
    const filename = isRelative ? relative(projectDir, file).replaceAll('\\', '/') : source
    const id = CSS_VIRTUAL_PREFIX + filename + CSS_VIRTUAL_SUFFIX
    cssFiles.set(id, file)
    return id
  },
  async load(id: string): Promise<string | null> {
    const file = cssFiles.get(id)
    if (file === undefined) return null
    const filename = id.slice(CSS_VIRTUAL_PREFIX.length, -CSS_VIRTUAL_SUFFIX.length)
    const isModule = file.endsWith('.module.css')
    // Plain CSS may `@import` sibling files (the A2UI styles.css pulls in the
    // theme tokens and per-component sheets); bundle() inlines them from disk.
    // CSS Modules stay a single-file transform so the hashed class map is exact.
    const { code, exports: cssExports } = isModule
      ? transform({ filename, code: await readFile(file), cssModules: { pattern: '[hash]_[local]' }, minify: true })
      : bundle({ filename: file, minify: true })
    const classMap: Record<string, string> = {}
    const classes = Object.entries(cssExports ?? {}).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
    for (const [local, exp] of classes) classMap[local] = exp.name
    return [
      `const css = ${JSON.stringify(code.toString())};`,
      `const tagId = ${JSON.stringify(`${PLUGIN_ID}/${basename(file)}`)};`,
      "if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css=' + JSON.stringify(tagId) + ']') === null) {",
      "  const tag = document.createElement('style');",
      `  tag.dataset.plugin = ${JSON.stringify(PLUGIN_ID)};`,
      '  tag.dataset.pluginCss = tagId;',
      '  tag.textContent = css;',
      '  document.head.appendChild(tag);',
      '}',
      `export default ${JSON.stringify(classMap)};`,
    ].join('\n')
  },
}

const host: UserConfig = {
  entry: { index: 'src/index.ts' },
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  deps: { alwaysBundle: [/^@valuz\//] },
  target: 'es2022',
  fixedExtension: false,
  dts: false,
  clean: true,
}

function browserBundle(entry: string, name: string, chunk = false): UserConfig {
  return {
    entry: { [name]: entry },
    outDir: 'lib',
    format: 'cjs',
    platform: 'browser',
    target: 'es2022',
    dts: false,
    sourcemap: false,
    clean: false,
    external: CLIENT_EXTERNALS,
    noExternal: (id: string) => (CLIENT_EXTERNALS.includes(id) ? undefined : true),
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
      'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
      'import.meta.env': JSON.stringify({ MODE: process.env.NODE_ENV ?? 'production' }),
    },
    plugins: [cssPlugin],
    outputOptions: {
      entryFileNames: name + '.js',
      banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(PLUGIN_ID)}, ${chunk ? `chunk: ${JSON.stringify(name + '.js')}, ` : ''}factory: (require) => {`,
      footer: 'return module.exports; } });',
      intro: 'var module = { exports: {} }; var exports = module.exports;',
    },
  }
}

export default defineConfig([host, browserBundle('src/client/index.tsx', 'client'), browserBundle('src/client/renderer.ts', 'client.surface', true)])
