import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRoute, sanitizeText, isSafeHref } from '../src/utils/security.js';
import { PROFILE, SKILLS, PROJECTS, LABS, CREDENTIALS, CERTIFICATES } from '../src/data/portfolioData.js';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../src/data/blogData.js';

// 1. Routing & malformed URI safety tests
assert.deepEqual(parseRoute('/'), { view: 'home', slug: null, pathname: '/' });
assert.deepEqual(parseRoute('/blog/'), { view: 'blog', slug: null, pathname: '/blog' });
assert.deepEqual(parseRoute('/blog/wireshark-tcp-handshake-and-anomaly-inspection'), {
  view: 'blog',
  slug: 'wireshark-tcp-handshake-and-anomaly-inspection',
  pathname: '/blog/wireshark-tcp-handshake-and-anomaly-inspection',
});
assert.deepEqual(parseRoute('/blog/%E0%A4%A'), {
  view: 'notfound',
  slug: null,
  pathname: '/blog/%E0%A4%A',
});
assert.deepEqual(parseRoute('/nonexistent-route'), {
  view: 'notfound',
  slug: null,
  pathname: '/nonexistent-route',
});

// 2. Input sanitization & URL safety tests
assert.equal(sanitizeText('  Sanjeev\r\nKhatri\x00 ', 50), 'SanjeevKhatri');
assert.equal(sanitizeText('Line1\nLine2', 50, true), 'Line1\nLine2');
assert.equal(isSafeHref('https://github.com/Azroril'), true);
assert.equal(isSafeHref('mailto:kcsanjeev2998@gmail.com'), true);
assert.equal(isSafeHref('/blog'), true);
assert.equal(isSafeHref('javascript:alert(1)'), false);
assert.equal(isSafeHref('//evil.example/steal'), false);

// 3. Portfolio & Blog data integrity checks
assert.equal(PROFILE.brand, 'Azroril');
assert.equal('phone' in PROFILE, false, 'Personal phone number must not be present in PROFILE');
assert.equal(SKILLS.length, 9);
assert.equal(PROJECTS.length, 4);
assert.equal(LABS.length, 4);
assert.equal(CREDENTIALS.length, 2);
assert.equal(CERTIFICATES.length, 10);
assert.ok(BLOG_CATEGORIES.includes('All'));
assert.equal(BLOG_POSTS.length, 5);

// 4. Verify all referenced certificate images and public files exist
for (const cert of CERTIFICATES) {
  assert.ok(isSafeHref(cert.url), `Unsafe certificate URL: ${cert.url}`);
  if (cert.image) {
    const publicPath = join('public', cert.image.replace(/^\/+/, ''));
    assert.ok(existsSync(publicPath), `Missing certificate image: ${publicPath}`);
  }
}

assert.ok(existsSync('public/azroril-logo.png'), 'Missing public/azroril-logo.png');
assert.ok(existsSync('public/favicon.png'), 'Missing public/favicon.png');
assert.ok(existsSync('public/_headers'), 'Missing public/_headers');
assert.ok(existsSync('public/_redirects'), 'Missing public/_redirects');
assert.ok(existsSync('public/robots.txt'), 'Missing public/robots.txt');
assert.ok(existsSync('public/sitemap.xml'), 'Missing public/sitemap.xml');

// 4b. Validate sitemap.xml tag pairing and blog post coverage
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
assert.ok(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
assert.ok(sitemap.includes('</urlset>'));
const urlBlocks = sitemap.match(/<url>[\s\S]*?<\/url>/g) || [];
assert.ok(urlBlocks.length >= 2 + BLOG_POSTS.length, 'Expected home, blog, and all blog post URLs in sitemap.xml');
for (const block of urlBlocks) {
  assert.match(block, /<loc>https:\/\/[^<]+<\/loc>/);
  assert.match(block, /<changefreq>(always|hourly|daily|weekly|monthly|yearly|never)<\/changefreq>/);
  assert.match(block, /<priority>(0(\.\d+)?|1(\.0)?)<\/priority>/);
}
for (const post of BLOG_POSTS) {
  assert.ok(sitemap.includes(`/blog/${post.slug}</loc>`), `Missing blog post in sitemap.xml: ${post.slug}`);
}

// 5. Scan src and public text files for accidental secrets or phone leaks
const forbiddenPatterns = [
  /(?:\+?977[-\s]?)?9\d{9}/,
  /BEGIN (RSA|OPENSSH|EC) PRIVATE KEY/,
  /ghp_[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
];

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(js|jsx|css|html|json|txt|xml|webmanifest)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

for (const file of [
  ...walk('src'),
  ...walk('public'),
  'index.html',
  'README.md',
  'SECURITY.md',
  'SECURITY_AUDIT.md',
  'DEPLOYMENT.md',
  'DEPLOYMENT_CHECKLIST.md',
  'CONTRIBUTING.md',
]) {
  const content = readFileSync(file, 'utf8');
  for (const pat of forbiddenPatterns) {
    assert.equal(pat.test(content), false, `Forbidden pattern ${pat} matched in ${file}`);
  }
}

// 5b. Verify README screenshots exist on disk
const readme = readFileSync('README.md', 'utf8');
const imgRefs = readme.match(/docs\/images\/[a-zA-Z0-9._-]+\.png/g) || [];
assert.ok(imgRefs.length >= 6, 'Expected README.md to reference screenshots in docs/images/');
for (const imgPath of imgRefs) {
  assert.ok(existsSync(imgPath), `Missing README screenshot: ${imgPath}`);
}

// 6. Verify built dist artifacts if present
if (existsSync('dist')) {
  assert.ok(existsSync('dist/404.html'), 'Missing dist/404.html');
  assert.ok(existsSync('dist/_headers'), 'Missing dist/_headers');
  assert.ok(existsSync('dist/_redirects'), 'Missing dist/_redirects');
  const distMaps = walk('dist').filter((f) => f.endsWith('.map'));
  assert.equal(distMaps.length, 0, 'Source maps must not be emitted in dist');
}

console.log('All security, routing, data, and asset checks passed.');
