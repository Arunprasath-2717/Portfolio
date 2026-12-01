import {projectSummary,projectEvidenceSummary} from '../lib/discoverability';
import {CLAIMS,claimSource,claimStatus} from '../components/ClaimChip';
import ProjectCover from '../components/ProjectCover';
import {useEffect,useRef} from 'react';
import {rise,type MotionControl} from '../lib/motionFX';
import {ClaimChip,claimForFact} from '../components/ClaimChip';
import {FLAGSHIPS,INK_LABEL,type Flagship} from '../content';
import {DEMOS} from '../demos/Demos';
import {useMeta} from '../lib/meta';
import {Link} from '../lib/router';
import {JournalHead,TraceExperiment} from './HomeEditorial';

export default function CaseStudy({project:f}:{project:Flagship}){
 const idx=FLAGSHIPS.findIndex(p=>p.slug===f.slug),next=FLAGSHIPS[(idx+1)%FLAGSHIPS.length],demo=DEMOS[f.slug],number=String(idx+1).padStart(2,'0');
 const opening=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=opening.current,media=matchMedia('(prefers-reduced-motion: reduce)');if(!el||media.matches||typeof HTMLElement.prototype.animate!=='function')return;
  const animations:MotionControl[]=[];let started=false,frame=0;
  const play=()=>{if(started||media.matches||document.querySelector('.project-film'))return;started=true;observer.disconnect();
   frame=requestAnimationFrame(()=>{if(media.matches)return;el.querySelectorAll<HTMLElement>('.journal-case-hero h1,.journal-case-lede,.standalone-project-cover').forEach((child,i)=>animations.push(rise(child,i===2?28:20,.52,i*.075)));});};
  const observer=new MutationObserver(play);observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});play();
  const stop=()=>{cancelAnimationFrame(frame);observer.disconnect();animations.forEach(a=>a.cancel());};const change=()=>{if(media.matches)stop();};media.addEventListener('change',change);
  return()=>{stop();media.removeEventListener('change',change);};
 },[f.slug]);
 useMeta(f.name+': '+f.tagline+' | Arun Prasath P',f.name+': '+f.problem,'/work/'+f.slug);
 return <main id="main" className="editorial-case e-case-page" tabIndex={-1}>
  <div ref={opening} className="journal-section journal-case-opening">
   <nav className="journal-breadcrumb" aria-label="Breadcrumb"><Link to="/#flagships">Selected work</Link><span>/</span><span>{f.name}</span></nav>
   <header className="journal-case-hero">
    <div className="journal-index"><span>{number} / {String(FLAGSHIPS.length).padStart(2,'0')}</span><span>{INK_LABEL[f.ink]} · {f.year}</span></div>
    <h1 id="case-h">{f.name}</h1>
    <div className="journal-case-lede"><p>{f.tagline}</p><div><p>{projectSummary(f)}</p><p>{f.problem}</p><div className="journal-links"><Link to={f.repo}>GitHub ↗</Link>{f.live&&<Link to={f.live}>Live ↗</Link>}</div></div></div>
   </header>
   <figure className="standalone-project-cover"><ProjectCover slug={f.slug} alt={f.name+' application interface screenshot'} caseStudy/><figcaption>{f.slug==='cadastravision'?'Actual frontend screenshot — local build':'Actual interface screenshot — public deployment'} · Displayed UI values are not independently verified metrics.</figcaption></figure>
   <div className="journal-case-architecture" aria-label="System overview">
    <div><span className="journal-mono">01 / INPUT</span><p>{f.intake}</p></div>
    <div><span className="journal-mono">02 / PROCESS</span><p>{f.built[0]}</p></div>
    <div><span className="journal-mono">03 / OUTPUT</span><p>{f.decides}</p></div>
   </div>
   <p className="journal-case-stack"><span className="journal-mono">STACK</span>{f.stack.join(' / ')}</p>
  </div>
  <section className="journal-section journal-case-build" aria-labelledby="built-h"><JournalHead number="01" label="Implementation" title="What I built." id="built-h"/><ol className="journal-build-list">{f.built.map((s,i)=><li key={s}><span>0{i+1}</span><p>{s}</p></li>)}</ol></section>
  {demo&&<section className="journal-case-experiment e-case-demo" aria-labelledby="demo-h"><div className="journal-section"><JournalHead number="02" label="Interactive example" title={demo.title} id="demo-h" detail={demo.note}/><div className="journal-demo-body"><demo.C/></div></div></section>}
  {f.slug==='atlox-ai'&&<section className="journal-section studio-lab standalone-trace" aria-labelledby="dedup-h"><h2 id="dedup-h">Try the deduplication decision.</h2><TraceExperiment/></section>}
  <section className="journal-section journal-case-decisions" aria-labelledby="dec-h"><JournalHead number="03" label="Trade-offs" title="Decisions worth defending." id="dec-h"/><div className="journal-decision-list">{f.decisions.map((d,i)=><article key={d.title}><span className="journal-mono">0{i+1}</span><h3>{d.title}</h3><p>{d.body}</p></article>)}</div></section>
  <section className="journal-section journal-case-evidence" aria-labelledby="facts-h"><JournalHead number="04" label="Evidence" title="From the repository." id="facts-h" detail="Documented metrics — select a value to inspect its source."/><dl className="journal-case-facts">{f.facts.map(fact=><div key={fact.k}><dt>{fact.k}</dt><dd><ClaimChip id={claimForFact(f.slug,fact.k)} fallback={fact.v}/></dd></div>)}</dl><p className="evidence-context">{projectEvidenceSummary(f.slug)}</p><p className="evidence-context">These figures describe documented configurations and historical test results, not current production performance. Source dates and links are available below.</p><details className="evidence-sources"><summary>View evidence sources</summary><ul>{CLAIMS.filter(c=>c.project===f.slug).map(c=><li key={c.id}><a href={claimSource(c)} target="_blank" rel="noopener noreferrer">{c.claim}: {c.value} ↗</a><span>{claimStatus(c)} · Source checked {c.last_verified}</span></li>)}</ul></details><div className="journal-links"><Link to={f.repo}>Inspect repository ↗</Link></div></section>
  <div className="journal-section journal-case-next"><Link to={'/work/'+next.slug}><span className="journal-mono">NEXT PROJECT / {next.code}</span><div><h2>{next.name}</h2><span aria-hidden="true">↗</span></div><p>{next.tagline}</p></Link></div>
 </main>;
}
