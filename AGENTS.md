# Putaoso

Static Astro grape guide plus a SwiftUI iOS app. Astro content is the source of truth.

## Commands

- Website: `npm run dev`, `npm run build`, `npm run preview`.
- iOS data: `npm run ios:data`; data and illustrations: `npm run ios:resources`.
- After editing `ios/project.yml`, run `npm run ios:generate` (XcodeGen).
- No npm tests/linter are configured. iOS UI tests live in `ios/PutaosoUITests/`; use Xcode or `xcodebuild`.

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
- Website styles live primarily in `src/styles/global.css`; the variety picker has global component styles.
- `BaseLayout.astro` owns metadata/navigation; `HeroMap.astro` uses region coordinates; `Scene.astro` prefers `public/illustrations/{slug}.svg` with scene fallbacks.
- Comparison selection uses `/compare#slug,slug`; the picker exposes `window.openVarietyPicker()`.
- `astro.config.mjs` uses file output (`compare.html`). Cloudflare `wrangler.jsonc` serves `dist/`; no SSR.
- For “No cached compile metadata found”, inspect the local Vite/Astro caches and restart the dev server; limit cleanup to those caches.
