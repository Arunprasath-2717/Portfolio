import {useEffect,useRef,useState} from 'react';
import {Tabs,TabsList,TabsTrigger,TabsContent} from './ui/tabs';
import {rise} from '../lib/motionFX';
import {FLAGSHIPS} from '../content';
import {Link} from '../lib/router';
type Stage={label:string;title:string;detail:string};
const flows:Record<string,Stage[]> = {
 'verifai':[
  {label:'Input',title:'An AI-generated answer',detail:'Extract individual claims so an entire response does not receive a single misleading verdict.'},
  {label:'Process',title:'Retrieve and judge evidence',detail:'Search the local knowledge base and web evidence, then compare independent judge outputs.'},
  {label:'Decision',title:'Traceable verdict',detail:'Return claim-level decisions, supporting evidence and an explicit unknown state when evidence is insufficient.'}
 ],
 'atlox-ai':[
  {label:'Input',title:'News APIs and RSS feeds',detail:'Ingest news coverage from multiple sources into a processing queue.'},
  {label:'Process',title:'Find related coverage',detail:'Use NLP, similarity-based deduplication and density clustering to group articles by event.'},
  {label:'Decision',title:'Event intelligence',detail:'Present clustered events, sentiment and anomaly signals in a dashboard.'}
 ],
 'cadastravision':[
  {label:'Input',title:'Parcel geometry and edits',detail:'Receive spatial records and proposed boundary changes through the API.'},
  {label:'Process',title:'Validate and authorize',detail:'Validate geometry with PostGIS and enforce server-side role permissions.'},
  {label:'Decision',title:'Auditable land records',detail:'Persist accepted changes with a hash-linked audit history.'}
 ]
};
export default function EngineeringFlow(){
 const [slug,setSlug]=useState(FLAGSHIPS[0].slug),[stage,setStage]=useState(1);
 const current=FLAGSHIPS.find(p=>p.slug===slug)??FLAGSHIPS[0],steps=flows[current.slug];
 const detail=useRef<HTMLParagraphElement>(null),previous=useRef(slug+':'+stage);
 useEffect(()=>{const key=slug+':'+stage;if(previous.current===key)return;previous.current=key;if(!detail.current||matchMedia('(prefers-reduced-motion: reduce)').matches||!HTMLElement.prototype.animate)return;const animation=rise(detail.current,5,.23);return()=>animation.cancel();},[slug,stage]);
 return <div className="engineering-flow" aria-labelledby="engineering-flow-title">
  <Tabs value={slug} onValueChange={value=>{setSlug(value);setStage(1);}}>
   <div className="engineering-flow-head"><div><p className="studio-meta">Under the hood</p><h3 id="engineering-flow-title">From input to decision.</h3></div><TabsList className="engineering-flow-switch" aria-label="Choose a project">{FLAGSHIPS.map(p=><TabsTrigger value={p.slug} key={p.slug}>{p.name}</TabsTrigger>)}</TabsList></div>
   <TabsContent value={slug} key={slug}>
    <div className="engineering-steps" role="group" aria-label="Explore the workflow">{steps.map((s,i)=><button type="button" key={s.label} aria-pressed={stage===i} onClick={()=>setStage(i)}><span className="engineering-node"><i aria-hidden="true"/>{s.label}</span><strong>{s.title}</strong>{i<steps.length-1&&<span className="engineering-arrow" aria-hidden="true">→</span>}</button>)}</div>
    <div className="engineering-flow-detail"><p ref={detail} aria-live="polite">{steps[stage].detail}</p><Link to={'/work/'+current.slug+'.html'}>Read case study ↗</Link></div>
   </TabsContent>
  </Tabs>
  <p className="engineering-flow-note">Conceptual architecture · Select a project or a stage.</p>
 </div>;
}
