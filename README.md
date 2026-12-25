# 葡萄搜 · Putaoso

一本随手翻的葡萄品种图鉴。慢慢读，找到属于你的那一颗。

## 项目结构

```
putaoso/
├── src/
│   ├── content/
│   │   ├── config.ts                  # 内容 schema（Zod 校验）
│   │   └── varieties/                 # 每个品种一个 .md
│   │       ├── cabernet-sauvignon.md
│   │       ├── pinot-noir.md
│   │       ├── merlot.md
│   │       ├── riesling.md
│   │       └── (其他占位)
│   ├── components/
│   │   ├── Scene.astro                # 场景图路由
│   │   ├── Palate.astro               # 口感四维（红/白切换）
│   │   └── scenes/                    # 4 个独立 SVG 场景
│   ├── layouts/
│   │   └── BaseLayout.astro           # 公共布局
│   ├── pages/
│   │   ├── index.astro                # 首页
│   │   ├── grapes/[type].astro        # 红、白葡萄分类页
│   │   ├── compare.astro              # 品种对比
│   │   ├── llms.txt.ts                # 站点和分类页索引
│   │   ├── og/[slug].png.ts           # 构建时生成品种分享图
│   │   └── [slug].astro               # 品种页（动态路由）
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## 开发命令

```bash
npm install          # 安装依赖
npm run dev          # 本地开发服务器 → http://localhost:4321
npm run build        # 构建到 ./dist
npm run preview      # 预览构建产物
npm run check:seo    # 构建并检查所有页面的 SEO、站内链接和分享图
npm run check:routes # 检查生产站重定向和 404 状态
```

## 写一个新品种

复制任意已有的 `.md` 文件改字段。schema 强制要求所有必填字段都填写，错了 `npm run build` 会立刻报错。

最关键的字段决策：

- **`type`**：red / white / rose 三选一。决定第二个口感维度是 tannin 还是 sweetness。
- **`status`**：live / draft / planned。**只有 live 才会生成品种页**，draft/planned 在首页只显示为占位卡片。
- **`number`**：决定在首页索引中的排序。永远递增，不要复用。
- **`hero_scene`**：四选一（study-still-life / vineyard-dawn / chateau-sundown / slate-slope）。新场景需要先在 `src/components/scenes/` 增加 SVG 组件，并在 schema 的 enum 和 `Scene.astro` 路由器里都加上。

## 行内强调

`pairing_intro`、`caveat`、`history[]` 三个字段支持 `**xxx**` 加粗（会被渲染成酒红色 + 中字重的强调）。其他字段是纯文本。

## 部署

生产站由 Cloudflare Workers 托管 `./dist` 中的静态文件。`wrangler.jsonc` 通过 `drop-trailing-slash` 将带 `.html` 后缀或末尾斜杠的页面地址重定向到规范地址，通过 `404-page` 为未知路径返回 HTTP 404。

Astro 预览不模拟 Cloudflare 的重定向。构建后可用 `npx wrangler dev --local` 启动本地服务，在另一终端运行 `npm run check:routes -- http://127.0.0.1:8787`。部署后运行 `npm run check:routes`，确认生产站的 `/riesling.html` 和 `/riesling/` 都以 307 跳转到 `/riesling`，目标页返回 200，未知路径返回 404。

## SEO

生产域名由 `astro.config.mjs` 的 `site` 配置指定。canonical、结构化数据和站内链接统一使用无 `.html` 后缀、无末尾斜杠的页面地址（首页为 `/`）。

首页与红、白葡萄分类页的索引直接取自已上线的品种。品种页的标题、摘要、面包屑、Article / WebPage 数据和发布日期同样由内容生成，不需要手工维护。不要为 SEO 编造作者、发布日期或更新时间。

`src/pages/og/[slug].png.ts` 在构建时用 Sharp 将已有 SVG 插图转换为 1200×630 PNG 分享图，无需线上图片服务。通用封面 `public/og-image.png` 是现有 `og-image.svg` 的栅格版本，已嵌入 logo，避免分享平台依赖 SVG 外部资源或中文字体。修改通用封面设计时需要同步导出 PNG。

`npm run check:seo` 验证所有生成页面的 canonical、唯一标题和摘要、JSON-LD、面包屑、站内链接、图片尺寸，以及 sitemap 与可索引页面是否一致。发布后仍需在 Google Search Console 提交 `https://putaoso.com/sitemap-index.xml`，并用 URL Inspection / Rich Results Test 检查线上页面。构建检查不代表搜索引擎已经收录。
