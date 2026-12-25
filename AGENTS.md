# Putaoso

- Edit varieties in `src/content/varieties/*.md`. Regenerate mobile data with `npm run ios:data` and `npm run weapp:data`. Keep shared schema changes in sync with exporters and client models.
- Red grapes require `tannin`, white and rosé require `sweetness`. Include the matching `_label` even though the schema marks these fields optional.
- Match `regions[].name_en` to `src/data/region-coords.json` for map pins. Omit `aliases` when there are no alternative names.
- Run `npm run check:seo` for website changes. After deployment, run `npm run check:routes` against production. Astro preview skips Cloudflare redirects.
- After editing `ios/project.yml`, run `npm run ios:generate`.
