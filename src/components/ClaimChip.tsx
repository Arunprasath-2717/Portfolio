import {createPortal} from 'react-dom';
import PROJECTS from '../data/projects.json';
import {useEffect,useLayoutEffect,useId,useRef,useState} from 'react';
import claims from '../data/claims.json';
export const CLAIMS=claims;
type Claim=typeof claims[number];
export const claimSource=(c:Claim)=>c.project in PROJECTS&&c.source_url.includes('/blob/')?PROJECTS[c.project as keyof typeof PROJECTS].repo+'/blob/'+c.source_url.split('/blob/')[1]:c.source_url;
export const claimStatus=(c:Claim)=>c.status==='stale'?'Review required':c.status==='historical'?'Historical reported result':c.status==='self-reported'?'Résumé-reported':c.status==='conceptual'?'Conceptual architecture':'Documented configuration';
const ids:Record<string,string>={'verifai:Pipeline stages':'verifai-stages','verifai:Backend regression':'verifai-tests','atlox-ai:AI stages':'atlox-stages','atlox-ai:Data APIs':'atlox-apis','atlox-ai:RSS feeds':'atlox-feeds','atlox-ai:Dedup threshold':'atlox-threshold','cadastravision:Backend tests':'cad-tests','cadastravision:Security tests':'cad-security','cadastravision:E2E smoke':'cad-e2e','cadastravision:Audit chain':'cad-chain'};
export function claimForFact(project:string,label:string){return ids[project+':'+label];}
export function ClaimChip({id,fallback}:{id?:string;fallback?:string}){
 const c=CLAIMS.find(c=>c.id===id),uid=useId(),root=useRef<HTMLSpanElement>(null),button=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),[open,setOpen]=useState(false);
 useLayoutEffect(()=>{
  if(!open)return;
  const el=panel.current,anchor=button.current;if(!el||!anchor)return;
  let frame=0;
  const place=()=>{
   frame=0;const r=anchor.getBoundingClientRect(),gap=10,pad=12,vw=document.documentElement.clientWidth,vh=window.innerHeight;
   if(r.bottom<0||r.top>vh){setOpen(false);return;}
   const w=el.offsetWidth,h=el.offsetHeight;
   const x=Math.max(pad,Math.min(r.left,vw-w-pad));
   const below=r.bottom+gap,above=r.top-h-gap;
   const y=below+h<=vh-pad?below:above>=pad?above:Math.max(pad,Math.min(below,vh-h-pad));
   el.style.left=x+'px';el.style.top=y+'px';el.style.visibility='visible';
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(place);};
  place();const ro=new ResizeObserver(schedule);ro.observe(el);ro.observe(anchor);
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  // Put the evidence link in the natural keyboard focus sequence of the opened panel.
  el.querySelector('a')?.focus({preventScroll:true});
  return()=>{cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{const target=e.target as Node;if(!root.current?.contains(target)&&!panel.current?.contains(target))setOpen(false);};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();setOpen(false);button.current?.focus({preventScroll:true});}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};
 },[open]);
 if(!c)return <>{fallback??'Not measured'}</>;
 return <span className="claim-chip-wrap" ref={root}><button ref={button} type="button" className="claim-chip" aria-expanded={open} aria-controls={open?uid:undefined} onClick={()=>setOpen(v=>!v)}><span className="claim-value">{c.value}</span><small aria-hidden="true">↗</small></button>{open&&createPortal(<div ref={panel} id={uid} className="claim-popover claim-evidence-panel" role="region" aria-label={c.claim+' evidence'} style={{visibility:'hidden'}}><div className="claim-panel-heading"><h3>{c.claim}</h3><button type="button" aria-label="Close evidence" onClick={()=>{setOpen(false);button.current?.focus({preventScroll:true});}}>×</button></div><p>{c.status==='stale'?'Source assertion changed; review required.':c.status==='historical'?'Historical reported result; not a current test run.':c.status==='self-reported'?'Résumé-reported; not independently certified.':c.status==='conceptual'?'Conceptual architecture, not a measured result.':'Documented configuration or design.'}</p><p className="claim-source-date">Source checked <time dateTime={c.last_verified}>{c.last_verified}</time></p><a href={claimSource(c)} target="_blank" rel="noopener noreferrer">Open evidence <span aria-hidden="true">↗</span></a></div>,document.body)}</span>;
}
