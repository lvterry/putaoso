# Putaoso

Static Astro grape guide plus a SwiftUI iOS app. Astro content is the source of truth.

## Commands

- Website: `npm run dev`, `npm run build`, `npm run preview`.
- `npm run check:seo` builds and validates metadata, JSON-LD, sitemap coverage, links, category cards, `llms.txt` and OG images.
- `npm run check:routes` verifies production redirects and 404s. For local checks, build, start `npx wrangler dev --local` and pass `-- http://127.0.0.1:8787` to the check. Astro preview skips Workers routing.
- iOS data: `npm run ios:data`; data and illustrations: `npm run ios:resources`.
- After editing `ios/project.yml`, run `npm run ios:generate` (XcodeGen).
- iOS UI tests live in `ios/PutaosoUITests/`; use Xcode or `xcodebuild`.

## Content invariants

- Varieties are frontmatter-only files in `src/content/varieties/*.md`; schema: `src/content/config.ts`.
- Each variety has exactly three `regions`, `bottles`, and `similar` entries.
- `live` creates clickable cards and detail pages. `draft` / `planned` show Coming Soon cards without detail pages.
- Red palate charts need `tannin`; white/rosé need `sweetness`, despite both fields being optional in the schema.
- The detail-page `md()` helper supports inline bold. Quote YAML strings starting with `**` or rephrase; leading `*` otherwise parses as an alias.
- `regions[].badge`: short English “The XXX” phrase, rendered through label mappings.
- `regions[].name_en` must match `src/data/region-coords.json` to appear on maps.
- `card_origin_short`: native place spelling, Chinese for Chinese regions. `aliases`: alternatives only; omit when absent.

## Shared implementation

- Content field changes used on both platforms must update the Astro schema, `scripts/export-ios-data.mjs`, and Swift Codable models together.
- `ios/Putaoso/Resources/varieties.json` and `Illustrations/*.jpg` are generated. Illustration export uses `qlmanage` and `sips`; Xcode pre-build runs both exports.
- Shared styles live in `src/styles/global.css`. The variety picker has global styles and `src/pages/grapes/[type].astro` has scoped styles.
- `/grapes/red` and `/grapes/white` list live varieties. Keep category links in `src/pages/llms.txt.ts` in sync.
- `src/pages/og/[slug].png.ts` generates 1200×630 OG images at build time with Sharp, using the variety SVG or `public/og-image.png` as fallback.
- `BaseLayout.astro` owns metadata/navigation; `HeroMap.astro` uses region coordinates; `Scene.astro` prefers `public/illustrations/{slug}.svg` with scene fallbacks.
- Comparison selection uses `/compare#slug,slug`; the picker exposes `window.openVarietyPicker()`.
- Astro emits HTML files. Cloudflare Workers serves `dist/` using `wrangler.jsonc`. Keep canonical paths extensionless with no trailing slash except `/`.
- For “No cached compile metadata found”, inspect the local Vite/Astro caches and restart the dev server; limit cleanup to those caches.
