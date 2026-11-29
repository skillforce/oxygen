import { execFileSync } from 'node:child_process';
import type { APIRoute } from 'astro';

// Two pages do not justify @astrojs/sitemap; keep this list in step with src/pages.
// `sources` are the files whose last commit marks the page as changed.
const pages = [
  { path: '/', sources: ['src/pages/index.astro', 'src/components', 'src/data/home.ts'] },
  { path: '/tour/', sources: ['src/pages/tour.astro', 'src/components/Tour360.astro', 'src/data/tour.ts'] },
];

// lastmod comes from git, not the build clock: a date that moves on every build
// teaches crawlers to ignore it. Without git (e.g. a tarball build) it is omitted.
function lastModified(sources: string[]): string | undefined {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...sources], { encoding: 'utf8' }).trim();
    return date || undefined;
  } catch {
    return undefined;
  }
}

export const GET: APIRoute = ({ site }) => {
  const urls = pages
    .map(({ path, sources }) => {
      const lastmod = lastModified(sources);
      return `  <url><loc>${new URL(path, site)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
