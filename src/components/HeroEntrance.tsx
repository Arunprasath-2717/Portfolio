import {useEffect} from 'react';
import {animate} from 'motion/mini';
import {easeOut,type MotionControl} from '../lib/motionFX';

export default function HeroEntrance(){
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');if(media.matches||!HTMLElement.prototype.animate)return;
  const hero=document.querySelector('.elite-hero');if(!hero)return;
  const animations:MotionControl[]=[];let played=false;
  const play=()=>{
   if(played||media.matches||document.documentElement.classList.contains('portfolio-boot'))return;
   played=true;gate.disconnect();
   if(hero.getBoundingClientRect().bottom<=0||location.hash)return;
   const items=hero.querySelectorAll<HTMLElement>('.recut-name,.elite-specialty,.recut-description,.recut-actions,.recut-footer');
   items.forEach((el,i)=>{const a=animate(el,{opacity:[.1,1],transform:['translate3d(0,'+(i===0?38:18)+'px,0)','translate3d(0,0,0)']},{duration:i===0?.72:.48,delay:i*.075,ease:easeOut});animations.push(a);void a.then(()=>a.cancel());});
  };
  const gate=new MutationObserver(play);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});play();
  const change=()=>{if(media.matches){gate.disconnect();animations.forEach(a=>a.cancel());}};
  media.addEventListener('change',change);
  return()=>{gate.disconnect();media.removeEventListener('change',change);animations.forEach(a=>a.cancel());};
 },[]);
 return null;
}
