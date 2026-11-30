import {startPetalStorm} from '../lib/petalStorm';
import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import {scrollToTop,scrollToTarget,stopScroll,startScroll,ScrollTrigger} from '../lib/smooth';

export default function CinematicIntro(){
 const {path}=useRouter();
 useEffect(()=>{
  const html=document.documentElement,screen=document.getElementById('portfolio-opening'),root=document.getElementById('root');
  if(path!=='/'||!screen||!root||!html.classList.contains('portfolio-boot'))return;
  let alive=true;let timer=0,cap=0;let stopStorm=()=>{};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const bootStart=performance.now();
  const status=screen.querySelector<HTMLElement>('.opening-status');
  const setPhase=(phase:string,label:string)=>{screen.dataset.phase=phase;if(status)status.textContent=label;};
  root.inert=true;stopScroll();
  const finish=()=>{
   if(!alive)return;
   html.classList.remove('portfolio-boot','portfolio-reveal','cine-opening');
   window.removeEventListener('keydown',onKey);
   stopStorm();screen.hidden=true;root.inert=false;startScroll();ScrollTrigger.refresh();
   if(window.location.hash)scrollToTarget(window.location.hash);
   else scrollToTop();
  };
  const reveal=()=>{
   if(!alive)return;
   if(!window.location.hash)scrollToTop();
   html.classList.add('portfolio-reveal');html.classList.remove('cine-opening');
   setPhase('reveal','Ready');
   timer=window.setTimeout(finish,reduce.matches?30:950);
  };
  let started=false;
  const begin=()=>{
   if(!alive||started)return;started=true;clearTimeout(cap);
   timer=window.setTimeout(()=>{
    if(!alive)return;setPhase('intro','Portfolio ready');stopStorm=startPetalStorm(screen);
    timer=window.setTimeout(reveal,reduce.matches?550:3600);
   },Math.max(0,(reduce.matches?450:850)-(performance.now()-bootStart)));
  };
  // Mount is the readiness gate. Local font loading gets a bounded allowance.
  html.dataset.openingMounted='true';
  Promise.resolve(document.fonts?.ready).then(begin,begin);
  cap=window.setTimeout(begin,3500);
  // No session storage, skip button or scroll-to-dismiss behavior.
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Tab'||e.key==='Escape'||e.key===' '||e.key==='PageDown'||e.key==='PageUp'||e.key==='Home'||e.key==='End'||e.key.startsWith('Arrow'))e.preventDefault();};
  window.addEventListener('keydown',onKey);
  return()=>{alive=false;stopStorm();clearTimeout(timer);clearTimeout(cap);window.removeEventListener('keydown',onKey);};
 },[path]);
 return null;
}
