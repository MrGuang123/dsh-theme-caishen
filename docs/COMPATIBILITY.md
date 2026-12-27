# 宿主兼容与复验

主题 `0.2.8` 的宿主范围为 `>=0.2.1-rc.5 <0.3.0-0 || >=0.3.0-rc.1 <0.4.0-0 || >=0.4.0-0 <0.5.0-0`，覆盖 `0.2.1-rc.5` 起的 `0.2.x`、`0.3.x` 与整条 `0.4.x` 版本线。已验证 DSH `0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.3.0-rc.1`、`0.3.0-rc.2` 与 `0.4.0-rc.1`。使用 DSH `0.2.1-rc.2` 时请安装主题 `0.2.1`。各版本的静态契约、浏览器夹具与隔离 Web 实装结果见 [验证记录](VALIDATION.md)。

## 适配边界

- `src/client/adapter/host.cjs` 集中维护十个插槽（原九个加正式 `settings.section`）、composer DOM 标记和工作区映射。输入读取 `useInput`，写入只使用捕获 `draftRev` 后的 `inputActions.insertText`；失败不调用 DOM 写入或整段替换。
- 根 hook `useWorkspaces` 的 `items[].workspaceId` 是项目持久 ID，`sessionIds` 为会话归属；只有唯一匹配且 ID 合法时才开放项目库。不能从目录名、路径或会话标题猜 ID。未取得身份时全局库仍可用。
- 宿主私有 CSS 类名片段全部集中在 `styles/host-adapter.css`，其余样式维护主题自身类名；这些片段没有稳定 API 承诺，升级必须复验。侧栏根节点不再使用 CSS module 哈希，改为稳定插槽出口 `[data-slot="sidebar"] > div`；`data-slot` 由宿主 slot 渲染器提供，主题只依赖该公开 DOM 契约。
- 已有会话的输入卡片布局读取宿主 `--dsh-chat-content-width`（缺失时回退 `--dsh-composer-card-max-width`）和 `--dsh-composer-side-clearance`（缺失时回退 0），财神以 `[data-conversation-content]` 为缩放边界；缺少该边界时退回 `[data-conversation-region="composer"]`。
- `scripts/check-host.mjs` 从指定的 `app.asar` 或 npm 安装目录读取宿主版本、十个插槽、slot 出口、输入、工作区、快捷键、主题与 9 个 CSS 类名片段，并校验 composer 布局变量和 `data-conversation-content`。它同时检查私有类选择器是否都放在 `host-adapter.css`。
- DSH `0.2.2-rc.1` 的十个插槽、`ui-slots` 注册与选举语义、`inputActions`、`theme.overrideTokens` 均与 `0.2.1-rc.5` 一致；标准 props 只新增可选 `useContextMenu`，locale 只新增可选语言。composer 变成 sticky 合成层后，主题弹窗继续使用原生 `<dialog>.showModal()` 顶层渲染，不依赖 `position: fixed`。
- 浏览器夹具从宿主 composer CSS 读取 CSS module 前缀。它支持 `0.2.x` 前端 bundle 中的 React 18 和 `0.3.x` / `0.4.x` 及更新宿主的独立 React 19 包，并在浏览器验收结果中记录实际版本。

## 可复现组件浏览器

离线构建及测试无需安装依赖：

```bash
npm run build
npm run check:release
npm run check:host -- '/path/to/DeepSeek Harness.app/Contents/Resources/app.asar'
npm run check:host -- /path/to/dsh-npm-prefix
```

浏览器验收需要外部 Playwright、Chrome 与目标 DSH 的前端运行时，不增加插件的生产依赖：

```bash
CAISHEN_QA_RUNTIME=/path/to/runtime/package.json \
CAISHEN_HOST_ASAR='/path/to/DeepSeek Harness.app/Contents/Resources/app.asar' \
CAISHEN_CHROME='/path/to/Chrome' \
npm run check:browser
```

`CAISHEN_QA_RUNTIME` 指向可解析已安装 `playwright` 的包清单。使用 Playwright 自带 Chromium 时可省略 `CAISHEN_CHROME`。验证 npm 版时，将 `CAISHEN_HOST_ASAR` 换成 `CAISHEN_HOST_DIR`，填写包含 `node_modules/@deepseek-ai/dsh` 的 npm 安装前缀。夹具使用宿主的 React、ReactDOM 和输入工具栏 CSS，加上本项目当前的 `lib/`。

全部页面与静态资源在新的隔离浏览器上下文中拦截到 loopback origin，Web Locks 与 localStorage 为原生浏览器实现；剪贴板为隔离适配器，异常配额由夹具模拟。代表性矩阵包括空白/已有会话、浅/深色、中/英文、1280×900、400×600、1280×500、540×720 与 200% 根字号。截图和机器记录输出到 Git 忽略的 `assets/previews/development/phase56/`。这是组件和契约验证，不称为安装截图。

## 真实安装复验顺序

1. 用独立的 `DSH_HOME`、`DSH_AGENTS_HOME`、profile、包缓存和浏览器上下文，安装本次 `npm pack` 的 `.tgz`；核对安装后的 JS/CSS 哈希与当前构建一致。同版本反复验收时使用不同的包路径，避免包管理器复用旧内容。
2. 启动目标版本。确认主题、图片和 CSS 加载；用两个同名临时目录创建工作区，验证稳定 ID 隔离、全局旧库及实际 composer 填入与焦点恢复。不开启真实模型请求。
3. 在同一浏览器上下文的两个页面检验功德并发累计、确认重置；检查外观预览/取消。切换浅深色、窄窗和低高度复核弹窗；从宿主设置左侧进入主题外观，验证保存、取消和离开回滚。
4. 在插件详情关闭整包的“启用 财神打工版”，再启用；确认主题属性、样式 link 与插槽卸载/恢复。仅停用内层 `theme-caishen` 不算整包停用。
5. 从插件管理器卸载整个包，确认官方品牌恢复、主题入口/属性/样式释放，持久数据仍留存；按宿主要求刷新或重启复核。卸载不清除 localStorage。
6. 写清实测结果和未测边界，再决定是否扩大版本范围。完整桌面原生窗口、所有操作系统、读屏与付费模型流程需要各自的环境和授权，不能从 Web profile 结果推定。

本轮使用安装版 app.asar 启动真实 Web profile，桌面程序文件只读。无桌面验收的目录选择使用宿主自带 browse 路径，不改日常 profile；遥测在测试实例关闭。精选截图的来源见 [截图索引](../assets/previews/documentation/README.md)。
