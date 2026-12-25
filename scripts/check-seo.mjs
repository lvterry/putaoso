import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'parse5';
import sharp from 'sharp';
import ts from 'typescript';

const root = path.resolve('dist');
const origin = 'https://putaoso.com';
const read = (file) => readFile(path.join(root, file), 'utf8');
const attrs = (node) => Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
const text = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');
function nodes(node) {
  return [node, ...(node.childNodes ?? []).flatMap(nodes)];
}
function diskPath(url) {
  const pathname = decodeURIComponent(new URL(url, origin).pathname);
  return path.join(root, pathname === '/' ? 'index.html' : pathname.slice(1) + (path.extname(pathname) ? '' : '.html'));
}
function localTarget(url, context) {
  const target = new URL(url, origin);
  if (target.origin !== origin) return;
  assert(existsSync(diskPath(url)), `${context}: missing target ${url}`);
}

// Exercise alternate URL forms separately from the generated happy-path pages.
const seoSource = await readFile('src/utils/seo.ts', 'utf8');
const compiled = ts.transpileModule(seoSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { canonicalUrl, varietyDescription } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
for (const input of ['/riesling', '/riesling.html', '/riesling/', '/riesling.html?utm_source=test#flavors']) {
  assert.equal(canonicalUrl(input, origin), `${origin}/riesling`);
}
assert.equal(canonicalUrl('/index.html?utm_source=test', origin), `${origin}/`);
assert.equal(canonicalUrl('/grapes/red.html', origin), `${origin}/grapes/red`);

const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith('.html'));
const indexable = new Set();
const titles = new Set();
const descriptions = new Set();
const images = new Set();
const pages = new Map();

for (const file of files) {
  const all = nodes(parse(await read(file)));
  const elements = (tag) => all.filter((node) => node.tagName === tag);
  const meta = (key) => elements('meta').find((node) => attrs(node).name === key || attrs(node).property === key);
  const value = (key) => attrs(meta(key) ?? {}).content;
  const expected = canonicalUrl(`/${file}`, origin);
  const canonical = elements('link').filter((node) => attrs(node).rel === 'canonical');
  assert.equal(canonical.length, 1, `${file}: one canonical`);
  assert.equal(attrs(canonical[0]).href, expected, `${file}: canonical mismatch`);
  assert.equal(value('og:url'), expected, `${file}: OG URL mismatch`);
  assert.equal(elements('h1').length, 1, `${file}: one H1`);
  assert.equal(attrs(elements('html')[0]).lang, 'zh-CN');

  const title = text(elements('title')[0]);
  const description = value('description');
  assert(title && description, `${file}: title/description required`);
  assert(!titles.has(title), `${file}: duplicate title`);
  assert(!descriptions.has(description), `${file}: duplicate description`);
  assert(!description.includes('**'), `${file}: Markdown in description`);
  titles.add(title);
  descriptions.add(description);
  for (const key of ['og:title', 'twitter:title']) assert.equal(value(key), title, `${file}: ${key}`);
  for (const key of ['og:description', 'twitter:description']) assert.equal(value(key), description, `${file}: ${key}`);
  assert.equal(value('twitter:card'), 'summary_large_image');
  assert.equal(value('twitter:image'), value('og:image'));
  assert(value('og:image:alt') && value('twitter:image:alt'), `${file}: image labels`);
  images.add(value('og:image'));

  const noindex = value('robots')?.includes('noindex');
  if (file === '404.html') assert(noindex, '404 must not be indexed');
  else {
    assert(!noindex, `${file}: accidentally noindexed`);
    assert(value('robots').includes('max-image-preview:large'));
    indexable.add(expected);
  }

  const structured = elements('script')
    .filter((node) => attrs(node).type === 'application/ld+json')
    .flatMap((node) => JSON.parse(text(node)));
  assert(structured.length > 0, `${file}: missing JSON-LD`);
  for (const item of structured) assert.equal(item['@context'], 'https://schema.org');
  const breadcrumbs = structured.find((item) => item['@type'] === 'BreadcrumbList');
  breadcrumbs?.itemListElement.forEach((item, i) => {
    assert.equal(item.position, i + 1, `${file}: breadcrumb order`);
    localTarget(item.item, file);
  });
  const article = structured.find((item) => item['@type'] === 'Article');
  assert.equal(value('og:type'), article ? 'article' : 'website', `${file}: page type`);
  if (article) {
    assert.equal(article.url, expected);
    assert.equal(article.description, description);
    assert.equal(article.image, value('og:image'));
    assert.equal(article.mainEntityOfPage['@id'], `${expected}#webpage`);
    if (article.datePublished) {
      assert(Number.isFinite(Date.parse(article.datePublished)));
      assert.equal(value('article:published_time'), article.datePublished);
    }
  }

  const ids = new Set(all.map((node) => attrs(node).id).filter(Boolean));
  for (const link of elements('a')) {
    const href = attrs(link).href;
    if (href?.startsWith('#')) assert(ids.has(href.slice(1)), `${file}: missing anchor ${href}`);
    if (href?.startsWith('/')) localTarget(href, file);
  }
  for (const img of elements('img')) {
    const image = attrs(img);
    assert('alt' in image, `${file}: missing image alt attribute`);
    if (image.src.startsWith('/')) localTarget(image.src, file);
  }
  pages.set(expected, { structured, all, h1: text(elements('h1')[0]), description });
}

const sitemapIndex = await read('sitemap-index.xml');
const sitemapFiles = [...sitemapIndex.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname.slice(1));
// @astrojs/sitemap omits the root slash in file mode; URL.href normalizes that equivalent form.
const sitemapUrls = (await Promise.all(sitemapFiles.map(read))).flatMap((xml) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).href));
assert.equal(sitemapUrls.length, new Set(sitemapUrls).size, 'Duplicate sitemap URLs');
assert.deepEqual(new Set(sitemapUrls), indexable, 'Sitemap must exactly match indexable canonical pages');
assert((await read('robots.txt')).includes(`Sitemap: ${origin}/sitemap-index.xml`));

const live = JSON.parse(await read('api/varieties.json'));
assert(pages.get(`${origin}/`).structured.some((item) => item['@type'] === 'WebSite'), 'Homepage must identify the website');
const collection = (url) => pages.get(url).structured.find((item) => item['@type'] === 'CollectionPage').mainEntity;
assert.equal(collection(`${origin}/`).numberOfItems, live.length);
for (const type of ['red', 'white']) {
  const list = collection(`${origin}/grapes/${type}`);
  const varieties = live.filter((v) => v.type === type);
  assert.equal(list.numberOfItems, varieties.length);
  assert.deepEqual(new Set(list.itemListElement.map((item) => item.url)), new Set(varieties.map((v) => `${origin}/${v.slug}`)));
}
for (const variety of live) {
  const page = pages.get(`${origin}/${variety.slug}`);
  assert(page, `Missing live variety ${variety.slug}`);
  assert(page.h1.includes(variety.name_cn) && page.h1.replace(/\s+/g, ' ').includes(variety.name_en), `${variety.slug}: bilingual heading`);
  assert(page.description.includes(variety.name_cn) && page.description.includes(variety.name_en));
  assert(page.description.length <= 160, `${variety.slug}: overly long description`);
}
assert(varietyDescription({ ...live[0], card_tagline: '**test**'.repeat(100) }).length <= 160);

for (const image of images) {
  assert.equal(new URL(image).origin, origin, 'Social images must use the production origin');
  const metadata = await sharp(diskPath(image)).metadata();
  assert.equal(metadata.format, 'png', image);
  assert.equal(metadata.width, 1200, image);
  assert.equal(metadata.height, 630, image);
}
console.log(`SEO checks passed: ${indexable.size} indexable pages, ${live.length} variety guides, ${images.size} social images. Canonicals, sitemap, metadata, structured data and internal links are consistent.`);
