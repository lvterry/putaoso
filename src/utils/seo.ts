import type { CollectionEntry } from 'astro:content';

/** Match Cloudflare's extensionless, no-trailing-slash HTML routes. */
export function canonicalUrl(path: string, site: URL | string): string {
  const url = new URL(path, site);
  url.search = '';
  url.hash = '';
  url.pathname = url.pathname
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '') || '/';
  return url.href;
}

export function plainText(value: string): string {
  return value.replace(/\*\*/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function varietyDescription(data: CollectionEntry<'varieties'>['data']): string {
  const flavors = plainText(data.flavors_professional).split(/[。；]/)[0];
  const summary = `${data.name_cn}（${data.name_en}）：${data.card_tagline}。原产地：${data.origin}。典型风味：${flavors}。了解口感、代表产区、参考价格与餐酒搭配。`;
  const text = plainText(summary).replace(/。+/g, '。');
  return text.length > 160 ? `${text.slice(0, 159).replace(/[，、；：\s]+$/, '')}…` : text;
}

export const grapeCategories = {
  red: {
    name: '红葡萄品种',
    intro: '从赤霞珠、黑皮诺到马瑟兰，比较红葡萄的风味、酸度、单宁和酒体，了解代表产区与餐酒搭配。',
  },
  white: {
    name: '白葡萄品种',
    intro: '从霞多丽、长相思到雷司令，比较白葡萄的风味、酸度、甜度和酒体，了解代表产区与餐酒搭配。',
  },
} as const;
