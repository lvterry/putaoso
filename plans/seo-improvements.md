# SEO improvements

Implemented for the static Astro website. The shared schema is unchanged. The Riesling alias correction also applies to the iOS and Mini Program data.

## Completed

- Unified canonical URLs with extensionless internal links and sitemap URLs. Cloudflare serves the same no-trailing-slash URLs and a real 404 page.
- Added descriptive, bilingual page titles and content-derived variety descriptions across metadata and structured data.
- Added linked red and white grape collection pages, populated only from live varieties.
- Connected WebSite, CollectionPage, WebPage, Article and BreadcrumbList data with stable IDs. Publication dates use existing `publishedAt` values only.
- Added a checked-in PNG brand cover and build-time 1200×630 PNG previews from existing variety illustrations. Open Graph and Twitter metadata include image descriptions.
- Corrected Open Graph types: articles for variety guides; website for collections, comparison and errors.
- Added bilingual H1s, semantic region/bottle H3s, an in-page contents menu, image dimensions and labelled fallback illustrations.
- Added static introductory content and crawlable category links to the comparison page, including a no-JavaScript explanation.
- Added `npm run check:seo` to build and validate metadata, structured data, sitemap coverage, internal links and image dimensions.

## After deployment

- Check `/`, `/riesling`, `/grapes/red`, `/grapes/white` and `/compare` on desktop and mobile.
- Run `npm run check:routes` against production to confirm both Riesling URL variants redirect with HTTP 307 and an unknown URL returns HTTP 404.
- Check `robots.txt`, `sitemap-index.xml` and a variety PNG preview over HTTPS.
- Submit `https://putaoso.com/sitemap-index.xml` in Google Search Console and inspect a representative variety and category URL.
- Run Google Rich Results Test on a variety page and verify social previews in the target sharing platforms.
- Monitor indexing, search impressions and clicks after deployment. Structured markup and successful build checks do not guarantee rich results or rankings.

## References

- [Google: canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google: breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- [Cloudflare: static asset HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/)
