// Build-time snapshot of the public GitHub contribution calendar.
// No token needed: it reads the same public markup the profile page shows.
// On any failure the previous snapshot is kept and the build continues.
import { readFileSync, writeFileSync } from 'node:fs';

const USER = 'Arunprasath-2717';
const OUT = new URL('../src/data/github.json', import.meta.url);

try {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 45000);
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    signal: ctl.signal,
    headers: { 'user-agent': 'portfolio-build-snapshot' },
  });
  clearTimeout(timer);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const html = await res.text();
  const counts = new Map();
  for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>\s*([^<]*?)\s*<\/tool-tip>/g)) {
    const n = /^No /i.test(m[2]) ? 0 : Number((m[2].match(/^([\d,]+)/) || [])[1]?.replace(/,/g, '') ?? NaN);
    counts.set(m[1], n);
  }
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const tag = m[0];
    const date = (tag.match(/data-date="([\d-]+)"/) || [])[1];
    const level = Number((tag.match(/data-level="(\d)"/) || [])[1]);
    const id = (tag.match(/id="(contribution-day-component-\d+-\d+)"/) || [])[1];
    const count = counts.get(id);
    if (date && Number.isFinite(level) && Number.isFinite(count)) days.push({ date, count, level });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 300) throw new Error('only parsed ' + days.length + ' days');
  const total = days.reduce((s, d) => s + d.count, 0);
  writeFileSync(OUT, JSON.stringify({ user: USER, fetchedAt: new Date().toISOString().slice(0, 10), total, days }) + '\n');
  console.log(`GitHub snapshot: ${days.length} days, ${total} contributions`);
} catch (e) {
  let kept = 'no previous snapshot';
  try {
    const old = JSON.parse(readFileSync(OUT, 'utf8'));
    kept = `kept snapshot from ${old.fetchedAt}`;
  } catch {}
  console.warn(`GitHub snapshot skipped (${e.message}); ${kept}`);
}
