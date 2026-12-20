import SNAP from '../data/github.json';
import LC from '../data/leetcode.json';
import { PROFILE } from '../content';
import { Link } from '../lib/router';
import { Kinetic, Reveal } from '../motion/kinetic';

type Day = { date: string; count: number; level: number };
const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 28;
const TOP = 18;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_LABELS: [number, string][] = [
  [1, 'Mon'],
  [3, 'Wed'],
  [5, 'Fri'],
];

function stats(DAYS: Day[]) {
  const active = DAYS.filter((d) => d.count > 0).length;
  let best = 0;
  let run = 0;
  for (const d of DAYS) {
    run = d.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  let busiest = DAYS[0];
  for (const d of DAYS) if (d.count > busiest.count) busiest = d;
  return { active, best, busiest };
}

const fmt = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function Heatmap({ days, unit, label }: { days: Day[]; unit: string; label: string }) {
  const DAYS = days;
  const first = new Date(DAYS[0].date + 'T00:00:00Z').getUTCDay();
  const weeks = Math.ceil((DAYS.length + first) / 7);
  const monthMarks: { x: number; label: string }[] = [];
  let lastMonth = -1;
  DAYS.forEach((d, i) => {
    const w = Math.floor((i + first) / 7);
    const m = new Date(d.date + 'T00:00:00Z').getUTCMonth();
    if (m !== lastMonth && w * STEP + LEFT - (monthMarks[monthMarks.length - 1]?.x ?? -99) > 36) {
      monthMarks.push({ x: LEFT + w * STEP, label: MONTHS[m] });
      lastMonth = m;
    }
  });
  const width = LEFT + weeks * STEP;
  const height = TOP + 7 * STEP;
  return (
    <Reveal kind="cells" className="act">
      <div className="act-scroll">
        <svg className="act-svg" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={label}>
          {monthMarks.map((m) => (
            <text key={m.x} x={m.x} y={10} className="act-label">
              {m.label}
            </text>
          ))}
          {DAY_LABELS.map(([row, l]) => (
            <text key={l} x={0} y={TOP + row * STEP + CELL - 2} className="act-label">
              {l}
            </text>
          ))}
          {DAYS.map((d, i) => {
            const w = Math.floor((i + first) / 7);
            const r = (i + first) % 7;
            return (
              <rect
                key={d.date}
                className={'act-cell l' + d.level}
                x={LEFT + w * STEP}
                y={TOP + r * STEP}
                width={CELL}
                height={CELL}
                rx={2}
                style={{ ['--w' as string]: w }}
              >
                <title>{`${d.count === 0 ? 'No ' + unit + 's' : d.count + ' ' + unit + (d.count === 1 ? '' : 's')} on ${fmt(d.date)}`}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <div className="act-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} className={'act-cell l' + l} />
        ))}
        <span>More</span>
      </div>
    </Reveal>
  );
}

const GH = SNAP.days as Day[];
const LD = LC.days as Day[];

export default function Activity() {
  const g = stats(GH);
  const l = stats(LD);
  return (
    <section id="activity" className="activity" aria-labelledby="activity-heading">
      <header className="section-head">
        <Kinetic as="h2" id="activity-heading" className="section-title" variant="mark" text="Activity" />
        <Reveal as="p" className="section-intro" delay={0.1}>
          Public GitHub contributions and LeetCode submissions over the last year, snapshotted when this site was built on {fmt(SNAP.fetchedAt)}.
        </Reveal>
      </header>
      <div className="act-block">
        <h3 className="act-title">
          <Link to={PROFILE.github} className="u-link">GitHub ↗</Link>
        </h3>
        <Heatmap
          days={GH}
          unit="contribution"
          label={`${SNAP.total} public GitHub contributions between ${fmt(GH[0].date)} and ${fmt(GH[GH.length - 1].date)} on ${g.active} active days.`}
        />
        <dl className="act-stats">
          <div><dt>Contributions</dt><dd>{SNAP.total}</dd></div>
          <div><dt>Active days</dt><dd>{g.active}</dd></div>
          <div><dt>Longest streak</dt><dd>{g.best} days</dd></div>
          <div><dt>Busiest day</dt><dd>{g.busiest.count} on {fmt(g.busiest.date)}</dd></div>
        </dl>
      </div>
      <div className="act-block">
        <h3 className="act-title">
          <Link to={PROFILE.leetcode} className="u-link">LeetCode ↗</Link>
        </h3>
        <Heatmap
          days={LD}
          unit="submission"
          label={`${LC.total} LeetCode submissions between ${fmt(LD[0].date)} and ${fmt(LD[LD.length - 1].date)} on ${l.active} active days.`}
        />
        <dl className="act-stats">
          <div><dt>Submissions</dt><dd>{LC.total}</dd></div>
          <div><dt>Active days</dt><dd>{l.active}</dd></div>
          <div><dt>Longest streak</dt><dd>{l.best} days</dd></div>
          <div>
            <dt>Problems solved</dt>
            <dd>{LC.solved.all} <small>({LC.solved.easy} easy · {LC.solved.medium} medium · {LC.solved.hard} hard)</small></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
