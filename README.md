# dsh-valuz-genui

## Maintained fork / 维护分支

Version 0.2.11 targets DSH 0.4.0-alpha.1 source Web. The build inlines the fixed Valuz dependencies in the Host and browser bundles. The Markdown adapter follows the A2UI Web Core version used by the renderer.

0.2.11 面向 DSH 0.4.0-alpha.1 源码 Web。宿主和浏览器产物内联固定的 Valuz 依赖，Markdown 适配器与渲染器使用的 A2UI Web Core 版本匹配。

Version 0.2.7 retries the on-demand renderer chunk once after a failed load.

0.2.7 会在首次加载渲染资源失败后自动重试一次。

Version 0.2.6 registers the Conversation node and slots at startup. When a live or settled surface is displayed, the maintained source-Web host loads the A2UI renderer and its stylesheet from the plugin's revisioned `lib/client.surface.js`. Verify this file alongside `lib/index.js` and `lib/client.js` after Git installation.

0.2.6 在启动时注册会话节点和插槽。首次展示生成中的界面或已完成的卡片时，源码 Web 宿主按插件版本加载 `lib/client.surface.js` 中的 A2UI 渲染器及样式。Git 安装后请同时核对该文件、`lib/index.js` 和 `lib/client.js`。

Version 0.2.5 also admits the maintained source-Web host's exact Cordis 4.0.6-alpha.2 dependency. Its production code is unchanged from 0.2.4. Git installations require approval for the exact archive's `prepare` build; skipping that build leaves the declared Host and Client entry files absent. Verify both built files and the `generate_ui` tool after installation.

0.2.5 补充接纳维护中源码 Web 宿主的精确 Cordis 4.0.6-alpha.2 依赖，生产代码沿用 0.2.4。Git 安装必须批准该固定归档的 `prepare` 构建；跳过构建会缺少声明的宿主与客户端入口文件。安装后须核对两个编译文件及 `generate_ui` 工具实际生效。

Version 0.2.4 targets the maintained Windows source-Web environment: DSH 0.2.2-rc.1 and Cordis 4.1.0 on Node 24.15.0. The tool test uses the current native batch executor. See [tested-environment.json](tested-environment.json) for candidate and formal status; this declaration does not establish a formal installation.

0.2.4 面向当前维护的 Windows 源码 Web 环境：DSH 0.2.2-rc.1、Cordis 4.1.0、Node 24.15.0。工具测试使用当前原生批量执行器。[tested-environment.json](tested-environment.json) 区分候选与正式状态；此声明不代表已经实装。

This fork retains the upstream UI behavior. Version 0.2.3 fixes Windows CSS build paths and pins pnpm 11.28.5 so Git installs can prepare both plugin bundles. Install a full commit from this fork through the DSH plugin manager; do not use a local directory as the shared installation source. See [release notes](RELEASES.md).

本维护分支沿用上游交互功能。0.2.3 修复 Windows CSS 构建路径，并固定 pnpm 11.28.5，确保 Git 安装能够构建宿主与浏览器产物。通过 DSH 插件管理器安装本分支的完整提交，不使用本地目录作为共享安装来源。详见[版本记录](RELEASES.md)。

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that gives the model a `generate_ui` tool: the **model itself authors** an [A2UI](https://a2ui.org) v0.9.1 document and passes it to `generate_ui`, and the browser renders it as an **interactive surface inline in the chat** — charts, KPI cards, tables, forms, dashboards — **streaming as the model writes the call**, and whose interactions come back to the model.

There is **no nested model call**: the UI is the model's own streamed output, so it appears live (like a fenced block), costs one model turn, and can't fail with a mid-stream error from a second request. It builds on the provider-agnostic [valuz-genui](https://github.com/valuz-ai/valuz-genui) core (76-component A2UI catalog, streaming sanitizer, React renderer).

## How it works

- **Authoring guide (system prompt + skill).** The plugin teaches the model to author A2UI and deliver it by calling `generate_ui` with `messages` (the array of A2UI message objects). When the host supports skills, a compact guide (component names + purposes + message contract) is always on and the full field-signature catalog loads on demand via the `genui` skill; otherwise the full guide stays in the system prompt.
- **Streaming render.** As the model writes the `generate_ui` arguments, each `tool-call-delta` reaches the browser as a transient `assistant/live-chunk` *before the tool runs*. A conversation node keyed by the `generate_ui` call id folds those deltas, extracts the complete A2UI messages authored so far, and renders them with the valuz `<A2UIRenderer>` — which keeps the last good surface while the tail is still being written. So the surface builds up component by component, live.
- **Settle + replay.** When `generate_ui` executes (milliseconds — it only validates and never calls a model), it persists the canonical document to `tool/result.meta`. The node adopts that authoritative document. Live chunks are process-local and disappear when the model attempt settles, so after settling and on reload the node rebuilds from the durable `tool/call` arguments and `tool/result.meta`.
- **Turn end.** When the turn completes, its settled surfaces render again after the final reply, outside dsh's collapsed process view, and the in-process copy shrinks to a one-line reference.
- **Interactions.** A click/submit on a rendered surface is sent back to the model as an ordinary user message: `<ui_action surface="…" component="…" name="…">{context}</ui_action>` (model-visible ⟺ logged). The model answers in text or calls `generate_ui` again with the updated document.

## Install

### Compatibility

| Plugin | DeepSeek Harness |
|---|---|
| 0.2.x | 0.2.x (from 0.2.0-rc.2) |
| 0.1.x | 0.1.0-rc.6 to 0.1.1 |

dsh 0.2 replaced the client Conversation APIs that 0.1.x uses, so 0.1.x fails to load there with `pending (waiting for service: conversationEvents)`. dsh checks a plugin's declared peer ranges at install and startup, so an incompatible pairing is refused before it loads.

Into an existing profile that already has a model configured:

```sh
dsh plugin --profile web add @valuz/dsh-valuz-genui
```

The npm package ships a prebuilt `lib/`, so no build step or `allowBuilds` entry is needed. To pin an unreleased commit instead, install from git — pnpm ≥ 10 then blocks the git dependency's `prepare` build until you allow it; the first `add` fails and prints the exact key to copy into the profile's `pnpm-workspace.yaml`:

```sh
dsh plugin --profile web add github:valuz-ai/dsh-valuz-genui#<commit-sha>
```

```yaml
allowBuilds:
  '@valuz/dsh-valuz-genui@https://codeload.github.com/valuz-ai/dsh-valuz-genui/tar.gz/<commit-sha>': true
```

Then restart `dsh web` and hard-refresh. Ask the model for a chart or dashboard to verify. **No extra configuration is needed** — the model authors the UI through whatever model the session is using.

### Local development

The generation core and renderer come from npm (`@valuz/genui-core`, `@valuz/a2ui`, from [valuz-ai/valuz-genui](https://github.com/valuz-ai/valuz-genui)). Install the frozen build dependencies before rebuilding the Host and browser bundles:

```sh
git clone https://github.com/valuz-ai/dsh-valuz-genui.git
cd dsh-valuz-genui && pnpm install --frozen-lockfile && pnpm run check
# install into a profile (rebuild lib/ first with pnpm run build)
dsh plugin --profile web add /absolute/path/to/dsh-valuz-genui
```

Restart `dsh web` and hard-refresh after each rebuild.

## The tool

`generate_ui(messages, title?)`

- `messages` — the array of A2UI v0.9.1 message objects the model authored: `createSurface` first, then `updateComponents` / `updateDataModel`; exactly one component has id `"root"`. Written as native JSON (not a stringified blob), so it streams and validates cleanly.
- `title` — optional short surface title.

The tool validates the document, pins the catalog id, drops schema-invalid components (siblings survive), and persists everything to `tool/result.meta`. The model receives a one-line receipt.

## Configuration

Override the `valuz-genui` row by id in your profile's `cordis.patch.yml`:

| Key | Default | Meaning |
|---|---|---|
| `maxDocumentBytes` | 262144 | Inclusive byte cap on the serialized A2UI document. |
| `alwaysOnFullGuide` | false | Keep the full field-signature catalog in the system prompt instead of the on-demand `genui` skill. |

## Known Limitations and Deferred Work

- **Placement inside completed turns.** dsh folds a completed turn's process (skill load, reasoning, tool calls) into a collapsed "Completed in Ns" disclosure. The plugin therefore shows a completed turn's settled surfaces at the end of the turn, after the final reply, through dsh's `conversation.chat.turnTail` slot, and replaces each surface inside the process with a one-line reference. A later surface with the same title counts as a revision, so only the latest one appears at the turn's end; surfaces with different titles all appear. A surface that never settled (for example, an interrupted call) stays inside the process.
- **Always-on prompt cost.** Where the host supports skills (`ctx.skills`, e.g. the web profile), only a compact guide (~3.1k tokens: component names + one-line purposes + the message contract) stays always on, and the full field-signature catalog (~9k tokens) loads on demand through the `genui` skill. Where no skill capability exists (or `alwaysOnFullGuide: true`), the full guide stays in the system prompt. Both are stable prefixes (KV-cache-friendly). The model is told to load the `genui` skill before authoring; guessing fields drops components.
- **Authoring quality depends on the model.** A2UI's 76-component graph is richer — and harder to author inline — than a compact DSL. Complex dashboards may need prompt tuning; the sanitizer tolerates and drops malformed components rather than failing the whole surface.
- **Client bundle is large (~3.5 MB).** recharts, the A2UI renderer, and markdown-it are inlined. Phase 2 splits the chart engine into a lazily loaded plugin-served asset.
- **Theme bridge is coarse.** The renderer follows light/dark but does not yet map A2UI `--va2-*` tokens onto the host `--dsw-alias-*` scale. Core semantic tokens (background, text, border, accent) can be mapped through a registered a2ui theme extension; chart palettes live in JS and need renderer support.
- **Interactions round-trip through the model.** Every `<ui_action>` becomes a user message; there is no local-only handling yet.
- **No surface under the PTC (Code Mode) preset.** With `tool-presentation: mode: code` the model may only call `run_code`; `generate_ui` runs from inside the program, so the model streams TypeScript rather than `messages` (no live rendering), and the nested result is logged as `tool/ptc-dispatch` — which carries `content` but no `meta` — so the settled surface never appears either; only run_code's text receipt does. Use the Standard preset, or copy a preset with `mode: both` so `generate_ui` can still be called directly. Rendering under `code` would need this node to match `tool/ptc-dispatch` and dsh to carry `presentationMeta` on that event.
- **No plugin-owned session events.** Everything persisted goes through platform events (`tool/call` for the authored call, `user/message` for actions, `tool/result.meta` for the settled document), which is enough for the model-driven loop. Ephemeral surface state (form drafts, tab selection) is not model-visible and would belong in client-side storage, not the log. Only a surface update that no tool call produces (live data, host-pushed panels) would need plugin events, and dsh's `Session.append` has no way to mark an event `ignorable`, and dsh rejected event-type registration for third-party plugins.
- **Host-contract hardening.** The client bundle mirrors dsh's platform module list (`PLATFORM_MODULES` in `packages/client/web/src/platform.ts`) by hand, so a host that changes it can break loading. The dsh peer ranges are capped to one minor line (`>=0.2.0-rc.2 <0.3.0`), so a new dsh minor needs a plugin release. Planned: run `check` against the latest dsh release in CI and add a recorded-session replay snapshot that pins the streaming node end to end.

## License

MIT
