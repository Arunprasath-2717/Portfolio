import {HOME_INTRO,projectEvidenceSummary} from '../lib/discoverability';
import ProjectCover from '../components/ProjectCover';
import EngineeringFlow from '../components/EngineeringFlow';
import {ClaimChip,claimForFact} from '../components/ClaimChip';
import ParticlePortrait from '../components/ParticlePortrait';
import {useState} from 'react';
import {CAPABILITIES,CERTS,FLAGSHIPS,INK_LABEL,JOURNAL,PROFILE,RAIL,WORKS,type Ink} from '../content';
import {Link} from '../lib/router';
import {ScrollFloat} from '../components/ScrollTypography';

export function JournalHead({number,label,title,id,detail}:{number:string;label:string;title:string;id:string;detail?:string}){
 return <header className="journal-head"><div className="journal-index"><span>{number}</span><span>{label}</span></div><div className="journal-heading"><ScrollFloat id={id}>{title}</ScrollFloat>{detail&&<p>{detail}</p>}</div></header>;
}

export function TraceExperiment(){
 const [sample,setSample]=useState(0),[ran,setRan]=useState(false);
 const c=JOURNAL.traceCases[sample],v=c.vector;
 const score=v[0]/Math.hypot(...v),matched=score>JOURNAL.traceThreshold;
 return <div className="journal-experiment">
  <div className="journal-experiment-top"><span className="journal-mono">ATLX / DEDUPLICATION</span><span>Illustrative experiment</span></div>
  <div className="journal-trace-grid">
   <div className="journal-trace-input">
    <fieldset><legend>01 — Choose an example</legend><div className="journal-options">{JOURNAL.traceCases.map((x,i)=><button key={x.label} type="button" aria-pressed={sample===i} onClick={()=>{setSample(i);setRan(false);}}>{x.label}</button>)}</div></fieldset>
    <div className="journal-headline-pair"><div><span>ARTICLE A</span><p>{c.a}</p></div><div><span>ARTICLE B</span><p>{c.b}</p></div></div>
    <button className="journal-run" type="button" onClick={()=>setRan(!ran)}>{ran?'Reset experiment':'Compare articles'} <span aria-hidden="true">{ran?'↺':'→'}</span></button>
   </div>
   <div className="journal-trace-output" aria-live="polite">
    <p className="journal-mono">02 — Cosine similarity</p>
    <strong className="journal-score">{ran?score.toFixed(3):'—'}</strong>
    <div className="journal-scale" aria-hidden="true"><i style={{width:ran?score*100+'%':'0%'}}/><b style={{left:JOURNAL.traceThreshold*100+'%'}}/></div>
    <div className="journal-scale-labels"><span>0.00</span><span>Threshold 0.95</span><span>1.00</span></div>
    <div className="journal-result"><span className="journal-mono">03 — Decision</span><h3>{ran?(matched?'Group into one event':'Keep as separate events'):'Ready to compare'}</h3><p>{ran?(matched?'Similarity exceeds 0.95.':'Similarity does not exceed 0.95.'):'Run the example to see the decision.'}</p></div>
   </div>
  </div>
  <p className="journal-note">Synthetic headlines and illustrative two-dimensional vectors, not actual model embeddings or live results. The cosine score is computed in your browser. <Link to="/work/atlox-ai">Full Atlox AI case study ↗</Link></p>
 </div>;
}

function Archive(){
 const [filter,setFilter]=useState<'all'|Ink>('all');
 const projects=WORKS.filter(p=>!p.route),filters=['all',...new Set(projects.map(p=>p.ink))] as ('all'|Ink)[];
 return <section id="work" className="studio-section studio-archive" aria-labelledby="other-work-heading">
  <div className="studio-section-top"><span>05 — Archive</span><span>More builds</span></div><div className="studio-heading-row"><ScrollFloat id="other-work-heading">Beyond the flagships.</ScrollFloat><p>Smaller applications, experiments and data studies.</p></div>
  <div className="archive-spread"><aside className="archive-rail"><p className="studio-meta">Repository index</p><strong className="archive-total">{String(projects.length).padStart(2,'0')}</strong><p>Additional builds and data experiments.</p><div className="journal-filter" role="group" aria-label="Filter projects">{filters.map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='all'?'All work':INK_LABEL[f]} <sup>{projects.filter(p=>f==='all'||p.ink===f).length}</sup></button>)}</div><Link className="archive-profile-link" to={PROFILE.github}>Browse GitHub ↗</Link></aside>
  <div className="archive-results"><p className="archive-result-count" aria-live="polite">{projects.filter(p=>filter==='all'||p.ink===filter).length} projects shown</p><div className="journal-table-head" aria-hidden="true"><span>PROJECT</span><span>STACK</span><span>LINKS</span></div>
  <ul className="journal-archive-list" role="list">{projects.filter(p=>filter==='all'||p.ink===filter).map(p=><li key={p.code}><div><h3>{p.name}</h3><p>{p.blurb}</p></div><p className="journal-stack">{p.stack.join(' / ')}</p><div className="journal-links"><Link to={p.href}>Code ↗</Link>{p.live&&<Link to={p.live}>Live ↗</Link>}</div></li>)}</ul></div></div>
 </section>;
}

const WORK_SUMMARIES:Record<string,string>={
 'atlox-ai':'Real-time news, organized into meaningful events.',
 'verifai':'Evidence-backed verification of AI-generated claims.',
 'cadastravision':'Spatial records, validated boundaries and auditable edits.'
};
const COVER_ALT:Record<string,string>={
 'atlox-ai':'Atlox AI global intelligence landing page screenshot',
 'verifai':'VerifAI live landing page screenshot',
 'cadastravision':'CadastraVision locally rendered landing page screenshot'
};
function ProjectShowcase(){
 return <section id="flagships" className="studio-section studio-work work-gallery" aria-labelledby="flagships-heading">
  <div className="studio-section-top"><span>03 — Projects</span><span>2026 / {FLAGSHIPS.length} featured</span></div>
  <div className="studio-heading-row"><ScrollFloat id="flagships-heading">Selected work.</ScrollFloat><p>Three systems exploring news intelligence, AI reliability and geospatial engineering.</p></div>
  <div className="work-gallery-grid">{FLAGSHIPS.map((p,i)=><article className={'work-gallery-item work-gallery-item-'+i} key={p.slug} id={'project-'+p.slug} data-slide={i%2?'right':'left'}>
   <Link className="work-cover-link" to={'/work/'+p.slug} aria-label={'Explore '+p.name}>
    <ProjectCover slug={p.slug} alt={COVER_ALT[p.slug]} featured={i===0}/>
    <span className="work-cover-index">0{i+1} / {String(FLAGSHIPS.length).padStart(2,'0')}</span><span className="work-cover-open" aria-hidden="true">↗</span>
   </Link>
   <div className="work-gallery-copy"><p className="studio-meta">{INK_LABEL[p.ink]} / {p.year}</p><h3><Link to={'/work/'+p.slug}>{p.name}</Link></h3><p>{WORK_SUMMARIES[p.slug]}</p><p className="project-evidence-summary">{projectEvidenceSummary(p.slug)}</p><dl className="gallery-evidence">{(p.slug==='cadastravision'?[p.facts[3],p.facts[0]]:p.facts.slice(0,2)).map(f=><div key={f.k}><dt>{f.k}</dt><dd><ClaimChip id={claimForFact(p.slug,f.k)} fallback={f.v}/></dd></div>)}</dl><div className="work-gallery-stack">{p.stack.slice(0,4).map(s=><span key={s}>{s}</span>)}</div><div className="studio-actions"><Link className="studio-primary" to={'/work/'+p.slug}>Explore project <span aria-hidden="true">↗</span></Link><Link to={p.repo}>GitHub ↗</Link>{p.live&&<Link to={p.live}>Live ↗</Link>}</div></div>
  </article>)}</div>
  <p className="work-cover-caption">Actual project interface screenshots · VerifAI and Atlox AI captured from live sites; CadastraVision rendered locally. UI values are not independently validated performance measurements.</p><EngineeringFlow/>
 </section>;
}

function SkillsStudio(){
 const groups=[{title:'Backend & APIs',names:['Backend','Languages'],lead:'Python · FastAPI'},{title:'AI & data',names:['Applied AI','Data'],lead:'Transformers · PostgreSQL'},{title:'Cloud & delivery',names:['Cloud','Tooling'],lead:'AWS · Docker · GitHub Actions'},{title:'Frontend & fundamentals',names:['Frontend','Core CS'],lead:'React · TypeScript'}];
 return <section id="skills" className="studio-section studio-skills" aria-labelledby="skills-heading">
  <div className="studio-section-top"><span>04 — Toolkit</span><span>Technical skills</span></div>
  <div className="studio-heading-row"><ScrollFloat id="skills-heading">My engineering stack.</ScrollFloat><p>Tools used across backend services, applied AI projects and deployment workflows.</p></div>
  <div className="studio-skill-grid">{groups.map((g,i)=><article key={g.title} className="studio-skill-group"><div className="studio-skill-top"><span>0{i+1}</span><span aria-hidden="true">{['{ }','∑','>_','⌘'][i]}</span></div><h3>{g.title}</h3><p>{g.lead}</p><ul>{CAPABILITIES.filter(c=>g.names.includes(c.title)).flatMap(c=>c.items).map(s=><li key={s}>{s}</li>)}</ul></article>)}</div>
  <div className="studio-credentials"><h3>Certifications</h3><ul>{CERTS.map(c=><li key={c.v}><span>{c.k}</span><strong>{c.v}</strong></li>)}</ul></div>
 </section>;
}

function Education(){
 const education=RAIL.filter(x=>x.kind==='edu');
 return <section id="education" className="studio-section education-section" aria-labelledby="education-heading">
  <div className="studio-section-top"><span>02 — Education</span><span>2024 — Present</span></div>
  <div className="education-layout" data-slide="left">
   <div className="education-copy"><ScrollFloat id="education-heading">Education.</ScrollFloat>{education.map(x=><article key={x.what}><h3>{x.what}</h3><p>{x.where}</p><p className="education-dates">2024 — <ClaimChip id="graduation"/></p></article>)}</div>
   <div className="education-metric"><span className="studio-meta">CGPA</span><strong><ClaimChip id="cgpa"/></strong></div>
  </div>
 </section>;
}

export default function HomeEditorial(){
 return <div className="editorial-content studio-content">
  <section id="about" className="studio-section studio-about" aria-labelledby="about-heading">
   <div className="studio-section-top"><span>01 — About</span><span>{PROFILE.base}</span></div>
   <div className="studio-about-layout portrait-about-layout"><div className="studio-about-main"><ScrollFloat id="about-heading">Engineering systems that work.</ScrollFloat><p className="studio-about-lead">{HOME_INTRO}</p><p className="studio-about-purpose">{PROFILE.statement}</p><div className="studio-actions"><Link className="studio-primary" to={PROFILE.github}>GitHub ↗</Link><Link to={PROFILE.linkedin}>LinkedIn ↗</Link><Link to={PROFILE.leetcode}>LeetCode ↗</Link></div></div>
    <div className="studio-about-aside"><ParticlePortrait/></div>
   </div>
  </section>
  <Education/>
  <ProjectShowcase/>
  <SkillsStudio/>
  <Archive/>
 </div>;
}
