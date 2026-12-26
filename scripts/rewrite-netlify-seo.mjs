import fs from 'node:fs';
import path from 'node:path';

const GH_BASE = 'https://merryrevolution.github.io/';
const NETLIFY_BASE = 'https://shujia.netlify.app/';

function parseDirArg(argv) {
  const idx = argv.indexOf('--dir');
  if (idx !== -1 && argv[idx + 1]) return path.resolve(argv[idx + 1]);
  return process.cwd();
}

function replaceExact(content, target, replacement, label) {
  if (!content.includes(target)) {
    throw new Error(`Expected string not found in ${label}: ${target}`);
  }
  return content.replaceAll(target, replacement);
}

const rootDir = parseDirArg(process.argv.slice(2));

// 1. Rewrite index.html SEO metadata only (preserve mirror links & inline script).
const indexPath = path.join(rootDir, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
indexHtml = replaceExact(
  indexHtml,
  `<meta property="og:url" content="${GH_BASE}">`,
  `<meta property="og:url" content="${NETLIFY_BASE}">`,
  'index.html (og:url)'
);
indexHtml = replaceExact(
  indexHtml,
  `<link rel="canonical" href="${GH_BASE}">`,
  `<link rel="canonical" href="${NETLIFY_BASE}">`,
  'index.html (canonical)'
);
indexHtml = replaceExact(
  indexHtml,
  `"url": "${GH_BASE}"`,
  `"url": "${NETLIFY_BASE}"`,
  'index.html (JSON-LD url)'
);
fs.writeFileSync(indexPath, indexHtml, 'utf8');

// 2. Overwrite robots.txt for Netlify domain.
const robotsPath = path.join(rootDir, 'robots.txt');
fs.writeFileSync(
  robotsPath,
  `User-agent: *\nAllow: /\n\nSitemap: ${NETLIFY_BASE}sitemap.xml\n`,
  'utf8'
);

// 3. Rewrite sitemap.xml for Netlify domain.
const sitemapPath = path.join(rootDir, 'sitemap.xml');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8').replaceAll(GH_BASE, NETLIFY_BASE);
fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');

console.log(`[rewrite-netlify-seo] Portal updated in ${rootDir}`);
