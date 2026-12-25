import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export async function getStaticPaths() {
  const live = await getCollection('varieties', ({ data }) => data.status === 'live');
  return live.map(({ slug }) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  let source: Buffer;
  try {
    source = await readFile(path.resolve('public/illustrations', `${params.slug}.svg`));
  } catch (error) {
    // Future live varieties may use a scene component instead of an SVG file.
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    source = await readFile(path.resolve('public/og-image.png'));
  }
  const png = await sharp(source).resize(1200, 630, { fit: 'cover' }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
