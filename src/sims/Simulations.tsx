import type { CSSProperties, JSX, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../motion/scroll';

/* Step-by-step simulations of each flagship's pipeline. Every stage named
   here is one the repository documents; the inputs, scores and positions are
   illustrative stand-ins, and the page says so. */

type Step = { stage: number; title: string; body: string };

/** Plays steps on a timer once the simulation is on screen; pauses off screen and under reduced motion. */
function useStepper(n: number, ms = 2600) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting);
      if (e.isIntersecting && !prefersReducedMotion()) setPlaying((p) => p || !el.dataset.touched);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !seen) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % n), i === n - 1 ? ms * 1.6 : ms);
    return () => clearTimeout(t);
  }, [playing, seen, i, n, ms]);
  const touch = () => root.current && (root.current.dataset.touched = '1');
  return {
    root,
    i,
    playing,
    go: (x: number) => {
      touch();
      setPlaying(false);
      setI(((x % n) + n) % n);
    },
    toggle: () => {
      touch();
      setPlaying((p) => !p);
    },
  };
}

function SimShell({ label, stages, steps, s, children }: { label: string; stages: string[]; steps: Step[]; s: ReturnType<typeof useStepper>; children: ReactNode }) {
  const step = steps[s.i];
  return (
    <div className="sim" ref={s.root} data-step={s.i}>
      <ol className="sim-stages" aria-label={label + ' stages'}>
        {stages.map((name, k) => (
          <li key={name} data-state={k < step.stage ? 'done' : k === step.stage ? 'on' : undefined}>
            <button type="button" onClick={() => s.go(steps.findIndex((x) => x.stage === k))}>
              <span className="sim-stage-n">{k + 1}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>
      <div className="sim-body">
        <div className="sim-view" aria-hidden="true">
          {children}
        </div>
        <div className="sim-side">
          <p className="sim-count">
            Step {s.i + 1} of {steps.length}
          </p>
          <div className="sim-caption" aria-live="polite" key={s.i}>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
          <div className="sim-controls">
            <button type="button" onClick={() => s.go(s.i - 1)} aria-label="Previous step">
              ←
            </button>
            <button type="button" className="sim-play" onClick={s.toggle}>
              {s.playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => s.go(s.i + 1)} aria-label="Next step">
              →
            </button>
          </div>
          <div className="sim-progress" aria-hidden="true">
            {steps.map((_, k) => (
              <i key={k} data-on={k <= s.i || undefined} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── VerifAI: an answer becomes claims, each judged on its own ─────────── */
const V_STAGES = ['Extract', 'Classify', 'Retrieve', 'Judge', 'Decide'];
const V_STEPS: Step[] = [
  { stage: 0, title: 'An answer arrives', body: 'The Chrome extension intercepts a chatbot reply. On its own it is one paragraph, true and invented statements mixed together.' },
  { stage: 0, title: 'Split into claims', body: 'Claim extraction breaks the paragraph into separate, checkable statements, so one bad sentence cannot hide behind good ones.' },
  { stage: 1, title: 'Classify each claim', body: 'A taxonomy step labels what kind of claim each one is, which decides how it should be checked.' },
  { stage: 2, title: 'Private knowledge base first', body: 'Retrieval searches the local knowledge base (BM25) before anything else. Two claims find evidence here.' },
  { stage: 2, title: 'Cascade to the web', body: 'The third claim has no local evidence, so retrieval cascades to live web search. If that is unreachable, local fallbacks keep it running.' },
  { stage: 3, title: 'Two independent judges', body: 'A rule-based judge and a semantic judge score every claim against its evidence, separately.' },
  { stage: 4, title: 'Arbitrate a verdict', body: 'The decision engine only commits when the judges agree. Where they disagree, the claim stays unverified instead of guessing.' },
];
const V_CLAIMS = [
  { text: 'Water boils at 100 °C at sea level.', kind: 'Scientific', src: 'Knowledge base', rule: 0.94, sem: 0.9, v: 'supported' },
  { text: 'The Eiffel Tower stands in Berlin.', kind: 'Geographic', src: 'Knowledge base', rule: 0.08, sem: 0.12, v: 'contradicted' },
  { text: 'The library shipped version 4 last week.', kind: 'Temporal', src: 'Web search', rule: 0.71, sem: 0.33, v: 'unverified' },
];

export function VerifaiSim() {
  const s = useStepper(V_STEPS.length);
  const i = s.i;
  return (
    <SimShell label="VerifAI" stages={V_STAGES} steps={V_STEPS} s={s}>
      <div className="vsim">
        <p className="vsim-answer" data-split={i >= 1 || undefined}>
          {V_CLAIMS.map((c, k) => (
            <span key={k} style={{ ['--k' as string]: k }}>
              {c.text}{' '}
            </span>
          ))}
        </p>
        <ol className="vsim-claims">
          {V_CLAIMS.map((c, k) => {
            const web = k === 2;
            const found = i >= 4 || (i >= 3 && !web);
            return (
              <li key={k} data-in={i >= 1 || undefined} style={{ ['--k' as string]: k }} data-v={i >= 6 ? c.v : undefined}>
                <span className="vsim-id">C{k + 1}</span>
                <span className="vsim-text">{c.text}</span>
                <span className="vsim-chip" data-in={i >= 2 || undefined}>
                  {c.kind}
                </span>
                <span className="vsim-src" data-in={i >= 3 || undefined} data-state={found ? 'found' : i >= 3 ? 'miss' : undefined}>
                  {found ? c.src : i >= 3 ? 'No local match…' : ''}
                </span>
                <span className="vsim-judges" data-in={i >= 5 || undefined}>
                  <span className="vsim-bar">
                    <em>Rule</em>
                    <i style={{ transform: `scaleX(${i >= 5 ? c.rule : 0})` }} />
                  </span>
                  <span className="vsim-bar">
                    <em>Semantic</em>
                    <i style={{ transform: `scaleX(${i >= 5 ? c.sem : 0})` }} />
                  </span>
                </span>
                <span className="vsim-verdict">{i >= 6 ? c.v : ''}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </SimShell>
  );
}

/* ── Atlox AI: a stream of articles becomes a few events ───────────────── */
const A_STAGES = ['Collect', 'Embed', 'Deduplicate', 'Cluster', 'Score'];
const A_STEPS: Step[] = [
  { stage: 0, title: 'Articles stream in', body: 'News APIs and RSS feeds push articles into a Redis queue (with an in-memory fallback when Redis is down).' },
  { stage: 1, title: 'Each article becomes a vector', body: 'A transformer turns every article into an embedding, so articles about the same thing land close together.' },
  { stage: 2, title: 'Merge near-duplicates', body: 'Pairs with cosine similarity above 0.95 are the same story syndicated twice. They collapse into one.' },
  { stage: 3, title: 'Group into events', body: 'HDBSCAN finds dense groups without being told how many events happened today. The outlier stays on its own.' },
  { stage: 4, title: 'Score and stage each event', body: 'Importance is credibility-weighted coverage with exponential time decay, which places each event in its lifecycle: Emerging, Trending, Peak or Declining.' },
];
// x,y on the embedding plane (0..100); dup = merges into that index at stage 2; g = event group (-1 = outlier)
const A_ARTICLES = [
  { src: 'Reuters', x: 22, y: 30, g: 0 },
  { src: 'BBC', x: 28, y: 22, g: 0 },
  { src: 'Wire copy', x: 23, y: 31, g: 0, dup: 0 },
  { src: 'Bloomberg', x: 70, y: 28, g: 1 },
  { src: 'Reuters', x: 76, y: 36, g: 1 },
  { src: 'Blog', x: 66, y: 38, g: 1 },
  { src: 'BBC', x: 42, y: 74, g: 2 },
  { src: 'Syndicated', x: 43, y: 75, g: 2, dup: 6 },
  { src: 'Blog', x: 88, y: 80, g: -1 },
];
const A_EVENTS = [
  { x: 24, y: 27, r: 15, stage: 'Trending', w: 0.82 },
  { x: 71, y: 34, r: 15, stage: 'Peak', w: 1 },
  { x: 43, y: 75, r: 11, stage: 'Emerging', w: 0.45 },
];

export function AtloxSim() {
  const s = useStepper(A_STEPS.length);
  const i = s.i;
  return (
    <SimShell label="Atlox AI" stages={A_STAGES} steps={A_STEPS} s={s}>
      <div className="asim">
        <div className="asim-queue">
          <span>Feeds</span>
          <span>Queue</span>
        </div>
        <div className="asim-plane" data-on={i >= 1 || undefined}>
          {A_EVENTS.map((e, k) => (
            <span
              key={k}
              className="asim-event"
              data-in={i >= 3 || undefined}
              style={{ left: e.x + '%', top: e.y + '%', ['--r' as string]: e.r, ['--w' as string]: e.w, ['--k' as string]: k }}
            >
              <b data-in={i >= 4 || undefined}>{e.stage}</b>
            </span>
          ))}
          {A_ARTICLES.map((a, k) => {
            const target = a.dup !== undefined && i >= 2 ? A_ARTICLES[a.dup] : a;
            const queued = i === 0;
            const x = queued ? -8 - (k % 3) * 5 : target.x;
            const y = queued ? 14 + k * 9 : target.y;
            return (
              <span
                key={k}
                className="asim-dot"
                data-g={a.g}
                data-dup={(a.dup !== undefined && i >= 2) || undefined}
                data-out={(a.g === -1 && i >= 3) || undefined}
                data-grouped={(i >= 3 && a.g >= 0) || undefined}
                style={{ left: x + '%', top: y + '%', ['--k' as string]: k }}
              >
                <em>{a.src}</em>
              </span>
            );
          })}
          <span className="asim-merge" data-in={i === 2 || undefined} style={{ left: '23%', top: '31%' }}>
            cos 0.98
          </span>
          <span className="asim-merge" data-in={i === 2 || undefined} style={{ left: '43%', top: '75%' }}>
            cos 0.97
          </span>
        </div>
        <p className="asim-tally">
          {i < 2 ? '9 articles' : i < 3 ? '7 unique articles' : '3 events + 1 outlier'}
        </p>
      </div>
    </SimShell>
  );
}

/* ── CadastraVision: an edit is checked, validated, chained, or refused ── */
const C_STAGES = ['Edit', 'Authorize', 'Validate', 'Audit', 'Enforce'];
const C_STEPS: Step[] = [
  { stage: 0, title: 'An analyst moves a boundary', body: 'On the Mapbox GL map, an analyst drags the east edge of parcel 114 and saves. The client sends GeoJSON to the API.' },
  { stage: 1, title: 'The server checks the role', body: 'Permissions live in the API, not the client. The analyst role may edit parcels, so the request goes on.' },
  { stage: 2, title: 'PostGIS finds an overlap', body: 'The new shape crosses into parcel 115. The geometry check flags the conflict instead of silently saving it.' },
  { stage: 2, title: 'The analyst resolves it', body: 'The boundary is corrected to the shared edge. The geometry is valid and the parcels no longer overlap.' },
  { stage: 3, title: 'A chained audit entry', body: 'The edit is written to the audit log. Each entry hashes the one before it (SHA-256), so rewriting history breaks the chain.' },
  { stage: 4, title: 'A viewer tries the same', body: 'A viewer account sends an edit to parcel 116. The API rejects it, whatever the client shows, and the map does not change.' },
];
const P114 = ['M20 20 H60 V70 H20 Z', 'M20 20 H74 V70 H20 Z', 'M20 20 H74 V70 H20 Z', 'M20 20 H60 V70 H20 Z', 'M20 20 H60 V70 H20 Z', 'M20 20 H60 V70 H20 Z'];

export function CadastraSim() {
  const s = useStepper(C_STEPS.length);
  const i = s.i;
  const log = [
    { t: 'PATCH /parcels/114', who: 'analyst', ok: true, at: 0 },
    { t: '→ role analyst: allowed', who: 'api', ok: true, at: 1 },
    { t: '→ ST_Overlaps(114, 115): true', who: 'postgis', ok: false, at: 2 },
    { t: '→ geometry valid, no overlap', who: 'postgis', ok: true, at: 3 },
    { t: 'audit #42  prev 9f3a…c1  hash 51be…7d', who: 'audit', ok: true, at: 4 },
    { t: 'PATCH /parcels/116  role viewer: 403', who: 'api', ok: false, at: 5 },
  ];
  return (
    <SimShell label="CadastraVision" stages={C_STAGES} steps={C_STEPS} s={s}>
      <div className="csim">
        <svg className="csim-map" viewBox="0 12 160 66" role="presentation">
          <defs>
            <pattern id="csim-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="currentColor" strokeWidth="0.2" />
            </pattern>
          </defs>
          <rect width="160" height="90" fill="url(#csim-grid)" className="csim-gridbg" />
          <path className="csim-parcel" d="M60 20 H100 V70 H60 Z" data-hit={i === 2 || undefined} />
          <path className="csim-parcel" d="M100 20 H140 V70 H100 Z" data-locked={i === 5 || undefined} />
          <path className="csim-parcel csim-edit" style={{ d: `path("${P114[i]}")` } as CSSProperties} data-moving={(i >= 0 && i <= 3) || undefined} />
          <rect className="csim-overlap" x="60" y="20" width="14" height="50" data-in={i === 2 || undefined} />
          <text x="40" y="47">114</text>
          <text x="80" y="47">115</text>
          <text x="120" y="47">116</text>
          <g className="csim-stamp" data-in={i === 5 || undefined}>
            <rect x="104" y="52" width="32" height="12" rx="2" />
            <text x="120" y="60.5">403</text>
          </g>
        </svg>
        <ol className="csim-log">
          {log.map((l, k) => (
            <li key={k} data-in={i >= l.at || undefined} data-ok={l.ok} data-who={l.who}>
              {l.t}
            </li>
          ))}
        </ol>
      </div>
    </SimShell>
  );
}

export const SIMS: Record<string, { title: string; note: string; C: () => JSX.Element }> = {
  verifai: { title: 'Watch a claim get checked', note: 'Simulation: the stages are the documented pipeline; the sentences and scores are illustrative.', C: VerifaiSim },
  'atlox-ai': { title: 'Watch a news stream become events', note: 'Simulation: the stages, the 0.95 threshold and HDBSCAN are documented; the articles and positions are illustrative.', C: AtloxSim },
  cadastravision: { title: 'Watch an edit go through the system', note: 'Simulation: the checks are the documented ones; parcels, log lines and hashes are illustrative.', C: CadastraSim },
};
