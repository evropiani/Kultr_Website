// The two JSON files the apps read from this site, and what makes them valid:
//
//   site/announcements.json  the cards every K app shows (ANNOUNCEMENTS.md)
//   site/apps.json           the iPhone source for AltStore, SideStore and
//                            FlareStore, copied in from the gist by the deploy
//
// scripts/check.mjs checks both before every deploy, so a broken file never
// replaces a good one online. On its own:
//   node scripts/feeds.mjs announcements site/announcements.json
//   node scripts/feeds.mjs source site/apps.json
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const APPS = ['Kultr', 'KTube', 'Kinema', 'KultrDL', 'KSocial', 'Klean'];
const PLATFORMS = ['ios', 'android', 'web', 'desktop'];
const KEYS = ['id', 'title', 'body', 'link', 'button', 'apps', 'platforms', 'versionFrom', 'versionBelow'];

/** What is wrong with an announcements file, or nothing. */
export function announcementProblems(text) {
  const problems = [];
  let feed;
  try {
    feed = JSON.parse(text);
  } catch (error) {
    return [`announcements.json is not valid JSON: ${error.message}`];
  }
  const list = feed && feed.announcements;
  if (!Array.isArray(list)) return ['announcements.json needs a list called "announcements"'];
  const seen = new Set();
  for (const [i, item] of list.entries()) {
    const at = `announcement ${i + 1}${item && item.id ? ` ("${item.id}")` : ''}`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      problems.push(`${at}: should be { … }`);
      continue;
    }
    for (const key of Object.keys(item)) {
      if (!KEYS.includes(key)) problems.push(`${at}: unknown field "${key}" (known: ${KEYS.join(', ')})`);
    }
    if (typeof item.id !== 'string' || !item.id.trim()) problems.push(`${at}: needs an "id"`);
    else if (seen.has(item.id)) problems.push(`${at}: the id "${item.id}" is used twice`);
    else seen.add(item.id);
    if (typeof item.title !== 'string' || !item.title.trim()) problems.push(`${at}: needs a "title"`);
    for (const key of ['body', 'button', 'link', 'versionFrom', 'versionBelow']) {
      if (key in item && typeof item[key] !== 'string') problems.push(`${at}: "${key}" should be text in quotes`);
    }
    if (typeof item.link === 'string' && !/^[a-z][a-z0-9+.-]*:/i.test(item.link)) {
      problems.push(`${at}: "link" should start with https:// (or another scheme)`);
    }
    for (const key of ['versionFrom', 'versionBelow']) {
      if (typeof item[key] === 'string' && !/^\d+(\.\d+)*$/.test(item[key])) {
        problems.push(`${at}: "${key}" should look like 1.6.0`);
      }
    }
    for (const [key, known] of [['apps', APPS], ['platforms', PLATFORMS]]) {
      if (!(key in item)) continue;
      if (!Array.isArray(item[key])) {
        problems.push(`${at}: "${key}" should be a list, like ["${known[0]}"]`);
        continue;
      }
      for (const name of item[key]) {
        if (typeof name !== 'string' || !known.some((k) => k.toLowerCase() === name.toLowerCase())) {
          problems.push(`${at}: "${name}" in "${key}" is not one of ${known.join(', ')}`);
        }
      }
    }
  }
  return problems;
}

/** What is wrong with an iPhone source, or nothing. Only what AltStore can't do without. */
export function sourceProblems(text) {
  let source;
  try {
    source = JSON.parse(text);
  } catch (error) {
    return [`apps.json is not valid JSON: ${error.message}`];
  }
  if (!source || typeof source !== 'object') return ['apps.json should be { … }'];
  const problems = [];
  if (source.identifier !== 'app.evropiani.source') problems.push('apps.json: "identifier" should be "app.evropiani.source"');
  if (typeof source.name !== 'string' || !source.name) problems.push('apps.json: needs a "name"');
  if (!Array.isArray(source.apps) || !source.apps.length) return [...problems, 'apps.json: needs a non-empty "apps" list'];
  for (const [i, app] of source.apps.entries()) {
    const at = `apps.json app ${i + 1}${app && app.name ? ` (${app.name})` : ''}`;
    if (!app || typeof app !== 'object') {
      problems.push(`${at}: should be { … }`);
      continue;
    }
    if (typeof app.bundleIdentifier !== 'string' || !app.bundleIdentifier) problems.push(`${at}: needs a "bundleIdentifier"`);
    if (!Array.isArray(app.versions) || !app.versions.length) problems.push(`${at}: needs a "versions" list`);
    for (const version of Array.isArray(app.versions) ? app.versions : []) {
      if (!version || typeof version.downloadURL !== 'string' || !/^https:\/\//.test(version.downloadURL)) {
        problems.push(`${at}: every version needs an https "downloadURL"`);
        break;
      }
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [kind, file] = process.argv.slice(2);
  const check = { announcements: announcementProblems, source: sourceProblems }[kind];
  if (!check || !file) {
    console.error('Usage: node scripts/feeds.mjs announcements|source FILE');
    process.exit(2);
  }
  const problems = check(readFileSync(file, 'utf8'));
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(`${file}: fine.`);
}
