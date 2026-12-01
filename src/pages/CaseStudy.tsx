import {ClaimChip} from '../components/ClaimChip';
import {FLAGSHIPS,type Flagship} from '../content';
import {getStudy} from '../data/studies';
import {useMeta} from '../lib/meta';
import {Link} from '../lib/router';
import {DEMOS} from '../demos/Demos';
import {TraceExperiment} from './HomeEditorial';

const sections=[['problem','Problem & audience'],['constraints','Constraints'],['architecture','Architecture'],['decisions','Engineering decisions'],['failure','Failure & fix'],['evaluation','Evaluation'],['evidence','Evidence'],['next','Next steps']];
function Pipeline({nodes}:{nodes:string[]}){
 return <figure className="study-pipeline"><svg viewBox="0 0 1000 170" role="img" aria-label={'Pipeline: '+nodes.join(' → ')}><defs><marker id="pipeline-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#d89a2b"/></marker></defs>{nodes.map((n,i)=><g key={n}>{i>0&&<path d={'M'+(i*200-20)+' 76H'+(i*200+9)} stroke="#d89a2b" strokeWidth="2" markerEnd="url(#pipeline-arrow)" className="pipeline-flow"/>}<rect x={i*200+12} y="35" width="168" height="82" rx="8" fill="#10090a" stroke="#7a0c1e"/>{n.split(' ').reduce<string[]>((lines,w)=>{const last=lines.at(-1);if(last&&(last+' '+w).length<19)lines[lines.length-1]=last+' '+w;else lines.push(w);return lines;},[]).map((line,j)=><text key={j} x={i*200+96} y={66+j*22} fill="#f2f4f3" fontSize="15" textAnchor="middle">{line}</text>)}</g>)}</svg><ol className="pipeline-mobile">{nodes.map(n=><li key={n}>{n}</li>)}</ol><figcaption>Conceptual architecture based on repository documentation; not live telemetry.</figcaption></figure>;
}
export default function CaseStudy({project:f}:{project:Flagship}){
 const idx=FLAGSHIPS.findIndex(p=>p.slug===f.slug),next=FLAGSHIPS[(idx+1)%FLAGSHIPS.length],prev=FLAGSHIPS[(idx+FLAGSHIPS.length-1)%FLAGSHIPS.length],s=getStudy(f),demo=DEMOS[f.slug];
 useMeta(f.name+': '+f.tagline+' | Arun Prasath P',f.problem,'/work/'+f.slug);
 return <main id="main" className="editorial-case e-case-page study-page" tabIndex={-1}>
  <div className="journal-section journal-case-opening"><nav className="journal-breadcrumb" aria-label="Breadcrumb"><a href="/#flagships">Selected work</a><span>/</span><span>{f.name}</span></nav><header className="journal-case-hero"><h1>{f.name}</h1><p className="study-outcome">{f.decides}</p><p>{s.role} · {s.timeline}</p><p className="journal-case-stack">{f.stack.join(' / ')}</p><div className="journal-links"><Link to={f.repo}>GitHub ↗</Link>{f.live&&<Link to={f.live}>Live ↗</Link>}</div></header><figure className="standalone-project-cover"><img src={'/project-covers/'+f.slug+'.webp'} alt={f.name+' interface'} width={f.slug==='atlox-ai'?1906:1424} height={f.slug==='atlox-ai'?992:900} loading="eager" decoding="async"/><figcaption>Actual interface capture. Not an independent performance measurement.</figcaption></figure></div>
  <div className="study-shell"><aside className="study-toc"><nav aria-label="Case study contents"><strong>Contents</strong>{sections.map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav></aside><div className="study-body">
  <section id="problem"><h2>Problem & audience</h2><p>{f.problem}</p><p>{s.audience}</p></section>
  <section id="constraints"><h2>Constraints</h2><ul>{s.constraints.map(t=><li key={t}>{t}</li>)}</ul></section>
  <section id="architecture"><h2>Architecture</h2><Pipeline nodes={s.nodes}/><ul>{f.built.map(t=><li key={t}>{t}</li>)}</ul></section>
  <section id="decisions"><h2>Engineering decisions</h2>{s.decisions.map(d=><article className="study-decision" key={d.choice}><h3>{d.choice}</h3><p><strong>Alternative:</strong> {d.alternative}</p><p><strong>Why:</strong> {d.why}</p><a href={d.source} target="_blank" rel="noreferrer">Source ↗</a></article>)}</section>
  <section id="failure"><h2>What broke & how it was fixed</h2><p>{s.failure}</p>{s.failureSource&&<a href={s.failureSource} target="_blank" rel="noreferrer">Documented incident ↗</a>}</section>
  <section id="evaluation"><h2>Evaluation</h2><div className="study-table-wrap"><table><caption>Documented results and unmeasured metrics</caption><thead><tr>{['Metric','Result','Method','Dataset','Date'].map(t=><th key={t} scope="col">{t}</th>)}</tr></thead><tbody>{s.metrics.map(m=><tr key={m.label}><th scope="row">{m.label}</th><td>{m.claimId?<ClaimChip id={m.claimId} fallback={m.value}/>:m.value}</td><td>{m.method}</td><td>{m.dataset}</td><td>{m.date}</td></tr>)}</tbody></table></div></section>
  {demo&&<section><h2>{demo.title}</h2><p>{demo.note}</p><demo.C/></section>}{f.slug==='atlox-ai'&&<section><h2>Illustrative deduplication</h2><TraceExperiment/></section>}
  <section id="evidence"><h2>Evidence links</h2><ul>{s.links.map(l=><li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a></li>)}</ul></section>
  <section id="next"><h2>What I would do next</h2><ul>{s.next.map(t=><li key={t}>{t}</li>)}</ul></section>
  <nav className="study-pagination" aria-label="Project navigation"><Link to={'/work/'+prev.slug+'.html'}>← Previous: {prev.name}</Link><Link to={'/work/'+next.slug+'.html'}>Next: {next.name} →</Link></nav>
  </div></div>
 </main>;
}

