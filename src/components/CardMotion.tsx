import {useEffect} from 'react';
import {animate} from 'motion/mini';
import {useRouter} from '../lib/router';
import {easeOut,type MotionControl} from '../lib/motionFX';
import './CardMotion.css';

// One viewport observer for all reveals. A bounded batch avoids promoting the
// entire page to compositor layers. Nothing is hidden before JS initializes.
const heading='.rb-type';
const covers='.work-cover-link';
const groups='.work-gallery-copy,.studio-skill-group,.journal-build-list>li,.journal-decision-list>article,.journey-milestone article,.journey-achievements article,.education-metric,.studio-credentials li,.journal-archive-list>li,.engineering-flow-head,.engineering-steps,.journal-case-architecture,.journal-case-facts,.journal-case-experiment,.journal-case-next,.journey-next,.studio-contact-layout>div';
const copy='.studio-heading-row>p,.studio-about-lead,.studio-about-purpose,.education-copy article,.studio-credentials h3,.journey-date,.studio-section-top,.journal-head>.journal-index';
const extra='.portrait-feature,.studio-actions,.engineering-steps>button,.work-gallery-stack,.journal-case-stack,.journal-case-facts>div,.journey-skills,.journal-links,.archive-rail,.journal-demo-body';
const targets=[heading,covers,groups,copy,extra].join(',');
export default function CardMotion(){
 const {path}=useRouter();
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  if(media.matches||!('IntersectionObserver' in window)||!HTMLElement.prototype.animate)return;
  const root=document.documentElement,small=matchMedia('(max-width: 740px)').matches;
  const ordinals=new WeakMap<HTMLElement,number>();let nextOrdinal=0;
  const active=new Map<HTMLElement,MotionControl[]>(),seen=new WeakSet<HTMLElement>(),waiting=new Set<HTMLElement>();
  let frame=0,disposed=false,used=0;
  const limit=small?14:22;
  const blocked=()=>root.classList.contains('portfolio-boot')||root.classList.contains('sakura-project-active');
  const visible=(el:HTMLElement)=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight*.96&&r.width>0&&r.height>0;};
  const release=(el:HTMLElement)=>{const list=active.get(el);if(!list)return;active.delete(el);used-=list.length;list.forEach(a=>a.cancel());};
  const reveal=(el:HTMLElement,index:number)=>{
   const list:MotionControl[]=[];
   const direction=(n:number)=>['left','right','bottom','top'][n%4];
   const run=(node:HTMLElement,dir:string,distance:number,opacity:number,duration:number,delay:number,scale=1)=>{
    const x=dir==='left'?-distance:dir==='right'?distance:0;
    const y=dir==='top'?-distance:dir==='bottom'?distance:0;
    list.push(animate(node,{opacity:[opacity,1],transform:['translate3d('+x+'px,'+y+'px,0) scale('+scale+')','translate3d(0,0,0) scale(1)']},{duration,delay,ease:easeOut}));
   };
   const delay=small?Math.min(index*.018,.07):Math.min(index*.032,.14);
   const ordinal=ordinals.get(el)??0;
   let dir=direction(ordinal);
   if(el.matches(heading)){
    const words=[...el.querySelectorAll<HTMLElement>('.rb-word')],available=limit-used;
    dir='bottom';
    if(words.length&&words.length<=Math.min(8,available)){
     words.forEach((word,i)=>run(word,i%2?'top':'bottom',small?16:38,.25,small?.4:.66,delay+i*(small?.025:.045)));
    }else run(el,'bottom',small?18:36,.4,small?.4:.6,delay);
   }else if(el.matches(covers)){
    dir=el.closest('.work-gallery-item-1')?'left':'right';
    run(el,dir,small?14:56,.48,small?.4:.72,delay,.985);
   }else if(el.matches('.work-gallery-copy')){
    dir=el.closest('.work-gallery-item-1')?'right':'left';
    run(el,dir,small?16:48,.4,small?.4:.65,delay);
   }else if(el.matches('.portrait-feature')){
    // Animate the figure, never the interactive particle canvas itself.
    dir='right';run(el,dir,small?12:42,.55,small?.38:.68,delay);
   }else if(el.matches(groups)){
    run(el,dir,small?16:42,.45,small?.38:.6,delay,.99);
   }else run(el,dir,small?9:24,.48,small?.32:.46,delay);
   el.dataset.revealDirection=dir;
   used+=list.length;active.set(el,list);el.dataset.revealed='true';
   Promise.all(list.map(a=>Promise.resolve(a))).then(()=>release(el),()=>release(el));
  };
  const drain=()=>{
   frame=0;if(disposed||media.matches||blocked()||document.hidden)return;
   const batch=[...waiting].filter(el=>el.isConnected&&visible(el)).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
   waiting.clear();let index=0;
   for(const el of batch){
    if(seen.has(el))continue;seen.add(el);io.unobserve(el);
    // Fast scroll or keyboard navigation should never leave hidden content.
    if(el.matches(':focus-within')||used>=limit)continue;
    if([...active.keys()].some(parent=>parent.contains(el)||el.contains(parent)))continue;
    reveal(el,index++);
   }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(drain);};
  const io=new IntersectionObserver(entries=>{for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting&&!seen.has(el))waiting.add(el);else waiting.delete(el);}schedule();},{threshold:.03,rootMargin:'0px 0px -4% 0px'});
  const observe=(el:HTMLElement)=>{if(!ordinals.has(el))ordinals.set(el,nextOrdinal++);if(!seen.has(el))io.observe(el);};
  document.querySelectorAll<HTMLElement>(targets).forEach(observe);
  const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node instanceof HTMLElement){if(node.matches(targets))observe(node);node.querySelectorAll<HTMLElement>(targets).forEach(observe);}});
  const scope=document.querySelector('.route-content');if(scope)observer.observe(scope,{childList:true,subtree:true});
  const gate=new MutationObserver(()=>{if(!blocked())schedule();});gate.observe(root,{attributes:true,attributeFilter:['class']});
  const interact=(e:Event)=>{const target=e.target;if(!(target instanceof Node))return;for(const el of active.keys())if(el.contains(target))release(el);};
  const stop=()=>{cancelAnimationFrame(frame);frame=0;io.disconnect();observer.disconnect();gate.disconnect();waiting.clear();for(const el of active.keys())release(el);};
  const change=()=>{if(media.matches)stop();};
  media.addEventListener('change',change);document.addEventListener('focusin',interact);document.addEventListener('pointerdown',interact,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  return()=>{disposed=true;stop();media.removeEventListener('change',change);document.removeEventListener('focusin',interact);document.removeEventListener('pointerdown',interact);document.removeEventListener('visibilitychange',schedule);};
 },[path]);
 return null;
}
