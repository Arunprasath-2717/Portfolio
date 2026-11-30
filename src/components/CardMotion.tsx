import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import {gsap} from '../lib/smooth';
import './CardMotion.css';
export default function CardMotion(){
 const {path}=useRouter();
 useEffect(()=>{
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const targets=Array.from(document.querySelectorAll<HTMLElement>('[data-slide]'));
   const ctx=gsap.context(()=>{
    targets.forEach((el,i)=>{
     const sign=el.dataset.slide==='left'?-1:el.dataset.slide==='right'?1:i%2?1:-1;
     gsap.fromTo(el,{x:()=>sign*Math.min(innerWidth*.07,80),opacity:.24},{x:0,opacity:1,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 98%',end:'clamp(top 72%)',scrub:.55,invalidateOnRefresh:true}});
    });
   });
   return()=>ctx.revert();
  });
  return()=>mm.revert();
 },[path]);
 return null;
}
