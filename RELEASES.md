# Releases / 版本记录

## Unreleased

### 0.2.9

- Admit DSH 0.3.0-rc.2 and Cordis 4.2.0. Build the Host and browser from the same fixed Valuz dependency graph, with the Markdown adapter compatible with A2UI Web Core 0.10.
- 支持 DSH 0.3.0-rc.2 与 Cordis 4.2.0。宿主与浏览器使用同一套固定 Valuz 构建依赖，Markdown 适配器与 A2UI Web Core 0.10 匹配。

### 0.2.8

- Make browser bundles reproducible across build directories and keep local paths out of generated CSS modules. A2UI still loads its bundled stylesheet with the renderer.
- 浏览器产物在不同构建目录保持一致，生成的 CSS 模块不包含本机路径。A2UI 的样式仍随渲染器加载。

### 0.2.7

- Retry the renderer chunk once if loading fails, including when opening a saved card. A second failure still shows the card error.
- 渲染资源加载失败时自动重试一次，适用于新卡片和会话历史。再次失败时显示卡片错误。

### 0.2.6

- Load the A2UI renderer and its stylesheet when a generated surface is first displayed. Ordinary turns and collapsed references load only the plugin registration and local styles.
- 首次展示生成界面时加载 A2UI 渲染器及样式。普通回合和已折叠的引用只加载插件注册及局部样式。

### 0.2.5

- Admit the source-Web host's exact Cordis 4.0.6-alpha.2 peer while retaining the existing 4.1 range. Keep the tool and renderer unchanged; verify them against the declared current Core source.
- Explicitly require the fixed Git archive's prepare approval and installed Host/Client entry verification. A skipped build is not a usable installation.
- 补充接纳源码 Web 宿主的精确 Cordis 4.0.6-alpha.2 同级依赖，保留已有 4.1 范围。工具及渲染器行为不变，按声明的当前 Core 源码验收。
- 明确固定 Git 归档的 prepare 审批和安装后宿主、客户端入口验证；跳过构建不算安装可用。

### 0.2.4

- Admit the current Cordis 4.1 Host, align development packages with DSH 0.2.2-rc.1, and exercise tool results through the current native batch executor. Preserve the tool, prompt, streaming renderer, and interaction behavior.
- 允许当前 Cordis 4.1 宿主加载，开发依赖对齐 DSH 0.2.2-rc.1，通过当前原生批量执行器验证工具结果；保留工具、提示、流式渲染及交互行为。

### 0.2.3

- Resolve relative CSS imports as filesystem paths, preserving Windows drive letters and filenames. Use pnpm 11.28.5 instead of the unavailable 11.12.0 release when preparing Git dependencies.
- 相对 CSS 导入使用文件系统路径解析，保留 Windows 盘符与文件名。Git 依赖构建使用 pnpm 11.28.5，替换无法安装的 11.12.0。
