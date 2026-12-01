import {useLayoutEffect} from 'react';
import {animate} from 'motion/mini';
import {easeOut,type MotionControl} from '../lib/motionFX';

export default function HeroEntrance(){
 useLayoutEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');if(media.matches||!HTMLElement.prototype.animate)return;
  const hero=document.querySelector<HTMLElement>('.elite-hero');if(!hero)return;
  hero.dataset.entrance='motion';
  const animations:MotionControl[]=[];let played=false;
  const play=()=>{
   const root=document.documentElement;
   if(played||media.matches||(root.classList.contains('portfolio-boot')&&!root.classList.contains('portfolio-reveal')))return;
   played=true;gate.disconnect();
   if(hero.getBoundingClientRect().bottom<=0||location.hash)return;
   const items=hero.querySelectorAll<HTMLElement>('.recut-name,.elite-specialty,.recut-description,.recut-actions,.recut-footer');
   items.forEach((el,i)=>{const a=animate(el,{opacity:[.1,1],transform:['translate3d(0,'+(i===0?38:18)+'px,0)','translate3d(0,0,0)']},{duration:i===0?.72:.48,delay:i*.075,ease:easeOut});animations.push(a);void a.then(()=>a.cancel());});
  };
  const gate=new MutationObserver(play);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});play();
  const change=()=>{if(media.matches){gate.disconnect();animations.forEach(a=>a.cancel());}};
  media.addEventListener('change',change);
  return()=>{delete hero.dataset.entrance;gate.disconnect();media.removeEventListener('change',change);animations.forEach(a=>a.cancel());};
 },[]);
 return null;
}
