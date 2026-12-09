// Fails if any page refers to a local file or #fragment that does not exist.
// Run with: node scripts/check.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, normalize } from 'node:path';

const SITE = 'site';
const pages = readdirSync(SITE).filter((f) => f.endsWith('.html'));
const problems = [];

for (const page of pages) {
  const html = readFileSync(join(SITE, page), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^[a-z]+:/.test(ref)) continue; // https:, mailto:, sidestore: …
    const [path, frag] = ref.split('#');
    if (!path) {
      if (frag && !ids.has(frag)) problems.push(`${page}: no element with id "${frag}"`);
      continue;
    }
    const file = normalize(join(SITE, path === './' || path === '/' ? 'index.html' : path));
    if (!existsSync(file)) problems.push(`${page}: missing file ${ref}`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked ${pages.length} pages: every local link resolves.`);

// announcements.json is edited by hand on GitHub, and every K app reads it.
// A mistake stops the deploy here, so the last good file stays online.
const APPS = ['Kultr', 'KTube', 'Kinema', 'KultrDL', 'KSocial', 'Klean'];
const PLATFORMS = ['ios', 'android', 'web', 'desktop'];
const KEYS = ['id', 'title', 'body', 'link', 'button', 'apps', 'platforms', 'versionFrom', 'versionBelow'];
const announcementProblems = [];
let feed;
try {
  feed = JSON.parse(readFileSync(join(SITE, 'announcements.json'), 'utf8'));
} catch (error) {
  announcementProblems.push(`announcements.json is not valid JSON: ${error.message}`);
}
if (feed) {
  const list = feed.announcements;
  if (!Array.isArray(list)) announcementProblems.push('announcements.json needs a list called "announcements"');
  const seen = new Set();
  for (const [i, item] of (Array.isArray(list) ? list : []).entries()) {
    const at = `announcement ${i + 1}${item && item.id ? ` ("${item.id}")` : ''}`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      announcementProblems.push(`${at}: should be { … }`);
      continue;
    }
    for (const key of Object.keys(item)) {
      if (!KEYS.includes(key)) announcementProblems.push(`${at}: unknown field "${key}" (known: ${KEYS.join(', ')})`);
    }
    if (typeof item.id !== 'string' || !item.id.trim()) announcementProblems.push(`${at}: needs an "id"`);
    else if (seen.has(item.id)) announcementProblems.push(`${at}: the id "${item.id}" is used twice`);
    else seen.add(item.id);
    if (typeof item.title !== 'string' || !item.title.trim()) announcementProblems.push(`${at}: needs a "title"`);
    for (const key of ['body', 'button', 'link', 'versionFrom', 'versionBelow']) {
      if (key in item && typeof item[key] !== 'string') announcementProblems.push(`${at}: "${key}" should be text in quotes`);
    }
    if (typeof item.link === 'string' && !/^[a-z][a-z0-9+.-]*:/i.test(item.link)) {
      announcementProblems.push(`${at}: "link" should start with https:// (or another scheme)`);
    }
    for (const key of ['versionFrom', 'versionBelow']) {
      if (typeof item[key] === 'string' && !/^\d+(\.\d+)*$/.test(item[key])) {
        announcementProblems.push(`${at}: "${key}" should look like 1.6.0`);
      }
    }
    for (const [key, known] of [['apps', APPS], ['platforms', PLATFORMS]]) {
      if (!(key in item)) continue;
      if (!Array.isArray(item[key])) {
        announcementProblems.push(`${at}: "${key}" should be a list, like ["${known[0]}"]`);
        continue;
      }
      for (const name of item[key]) {
        if (typeof name !== 'string' || !known.some((k) => k.toLowerCase() === name.toLowerCase())) {
          announcementProblems.push(`${at}: "${name}" in "${key}" is not one of ${known.join(', ')}`);
        }
      }
    }
  }
}
if (announcementProblems.length) {
  console.error(announcementProblems.join('\n'));
  process.exit(1);
}
console.log(`announcements.json: ${feed.announcements.length} announcement(s), all fine.`);
