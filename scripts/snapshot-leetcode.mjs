// Build-time snapshot of the public LeetCode submission calendar and solved counts.
// Uses the public GraphQL endpoint the profile page itself calls; no login or token.
// On any failure the previous snapshot is kept and the build continues.
import { readFileSync, writeFileSync } from 'node:fs';

const USER = '_Arun_Prasath_07_';
const OUT = new URL('../src/data/leetcode.json', import.meta.url);
const QUERY = `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}
userCalendar{submissionCalendar}}}`;

try {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 45000);
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    signal: ctl.signal,
    headers: { 'content-type': 'application/json', referer: 'https://leetcode.com/', 'user-agent': 'portfolio-build-snapshot' },
    body: JSON.stringify({ query: QUERY, variables: { u: USER } }),
  });
  clearTimeout(timer);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const u = (await res.json())?.data?.matchedUser;
  if (!u) throw new Error('no user in response');
  const cal = JSON.parse(u.userCalendar.submissionCalendar || '{}');
  const byDate = new Map();
  for (const [ts, n] of Object.entries(cal)) {
    const d = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
    byDate.set(d, (byDate.get(d) || 0) + Number(n));
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 864e5).toISOString().slice(0, 10);
    const count = byDate.get(d) || 0;
    days.push({ date: d, count, level: count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 6 ? 3 : 4 });
  }
  const solved = Object.fromEntries(u.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty.toLowerCase(), x.count]));
  const total = days.reduce((s, d) => s + d.count, 0);
  writeFileSync(OUT, JSON.stringify({ user: USER, fetchedAt: today.toISOString().slice(0, 10), total, solved, days }) + '\n');
  console.log(`LeetCode snapshot: ${total} submissions in the last year, ${solved.all} solved`);
} catch (e) {
  let kept = 'no previous snapshot';
  try {
    kept = `kept snapshot from ${JSON.parse(readFileSync(OUT, 'utf8')).fetchedAt}`;
  } catch {}
  console.warn(`LeetCode snapshot skipped (${e.message}); ${kept}`);
}
