import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import {rise,type MotionControl} from '../lib/motionFX';
import './CardMotion.css';

// Only visible elements animate. No scroll-time JS transforms or hidden content.
const targets=[
 '.studio-heading-row .rb-type','.studio-heading-row>p','.studio-about-main .rb-type',
 '.studio-about-lead','.studio-about-purpose','.education-copy .rb-type',
 '.education-copy article','.education-metric','.work-gallery-item',
 '.engineering-flow-head','.engineering-steps','.studio-skill-group',
 '.studio-credentials h3','.studio-credentials li','.journal-archive-list>li',
 '.journey-milestone article','.journey-achievements article','.journey-next',
 '.studio-contact-layout>div','.journal-head .rb-type','.journal-case-architecture',
 '.journal-case-facts','.journal-case-experiment','.journal-build-list>li',
 '.journal-decision-list>article','.journal-case-next'
].join(',');
export default function CardMotion(){
 const {path}=useRouter();
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  if(media.matches||!('IntersectionObserver' in window)||!HTMLElement.prototype.animate)return;
  const animations=new Map<HTMLElement,MotionControl>(),small=matchMedia('(max-width: 740px)').matches;
  const io=new IntersectionObserver(entries=>{
   let index=0;
   for(const e of entries){
    if(!e.isIntersecting)continue;
    const el=e.target as HTMLElement;io.unobserve(el);
    if(media.matches||el.matches(':focus-within')||document.documentElement.classList.contains('portfolio-boot')||document.documentElement.classList.contains('sakura-project-active'))continue;
    const a=rise(el,small?7:14,small?.28:.42,small?0:Math.min(index++*.032,.08));
    animations.set(el,a);void a.then(()=>animations.delete(el));
   }
  },{threshold:.06,rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll<HTMLElement>(targets).forEach(el=>io.observe(el));
  // Reveal new filter results as well, without watching unrelated animation attributes.
  const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node instanceof HTMLElement){if(node.matches(targets))io.observe(node);node.querySelectorAll<HTMLElement>(targets).forEach(el=>io.observe(el));}});
  const scope=document.querySelector('.route-content');if(scope)observer.observe(scope,{childList:true,subtree:true});
  const cancel=(event:Event)=>{const target=event.target;if(!(target instanceof Node))return;for(const [el,a] of animations)if(el.contains(target)){a.cancel();animations.delete(el);}};
  const stop=()=>{io.disconnect();observer.disconnect();animations.forEach(a=>a.cancel());animations.clear();};
  const change=()=>{if(media.matches)stop();};media.addEventListener('change',change);
  document.addEventListener('focusin',cancel);document.addEventListener('pointerdown',cancel,{passive:true});
  return()=>{stop();media.removeEventListener('change',change);document.removeEventListener('focusin',cancel);document.removeEventListener('pointerdown',cancel);};
 },[path]);
 return null;
}
