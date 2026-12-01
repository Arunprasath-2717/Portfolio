import {roleHashTarget} from '../lib/role';
import {startPetalStorm} from '../lib/petalStorm';
import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import {scrollToTop,scrollToTarget,stopScroll,startScroll,ScrollTrigger} from '../lib/smooth';

export default function CinematicIntro(){
 const {path}=useRouter();
 useEffect(()=>{
  const html=document.documentElement,screen=document.getElementById('portfolio-opening'),root=document.getElementById('root');
  if(path!=='/'||!screen||!root||!html.classList.contains('portfolio-boot'))return;
  let alive=true;let timer=0,cap=0,readyCap=0;let stopStorm=()=>{};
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
   if(window.location.hash){const target=document.getElementById(roleHashTarget(window.location.hash).slice(1));if(target)target.scrollIntoView({behavior:'instant',block:'start'});else if(roleHashTarget(window.location.hash))scrollToTarget(roleHashTarget(window.location.hash));}
   else scrollToTop();
  };
  const reveal=()=>{
   if(!alive)return;
   if(!window.location.hash)scrollToTop();
   html.classList.add('portfolio-reveal');html.classList.remove('cine-opening');
   setPhase('reveal','Ready');
   timer=window.setTimeout(finish,reduce.matches?30:480);
  };
  // Prepare the two canvas layers under the loader. Start the storm first,
  // then animate the name only after the leaves have had a visible lead-in.
  let started=false,stormReady=false,loaderReady=false;
  const begin=()=>{
   if(!alive||started||!loaderReady||!stormReady)return;started=true;clearTimeout(cap);clearTimeout(readyCap);
   setPhase('petals','Portfolio ready');
   timer=window.setTimeout(()=>{
    if(!alive)return;setPhase('intro','Portfolio ready');
    timer=window.setTimeout(reveal,reduce.matches?350:1200);
   },reduce.matches?50:320);
  };
  html.dataset.openingMounted='true';
  const ready=()=>{stormReady=true;begin();};
  stopStorm=startPetalStorm(screen,ready);
  // CSS leaves remain available if canvas cannot initialize.
  readyCap=window.setTimeout(ready,1800);
  const minLoader=()=>{timer=window.setTimeout(()=>{loaderReady=true;begin();},Math.max(0,(reduce.matches?200:350)-(performance.now()-bootStart)));};
  let fontsDone=false;
  const fontsReady=()=>{if(fontsDone||!alive)return;fontsDone=true;clearTimeout(cap);minLoader();};
  Promise.resolve(document.fonts?.ready).then(fontsReady,fontsReady);
  cap=window.setTimeout(fontsReady,1800);
  // No session storage, skip button or scroll-to-dismiss behavior.
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Tab'||e.key==='Escape'||e.key===' '||e.key==='PageDown'||e.key==='PageUp'||e.key==='Home'||e.key==='End'||e.key.startsWith('Arrow'))e.preventDefault();};
  window.addEventListener('keydown',onKey);
  return()=>{alive=false;stopStorm();clearTimeout(timer);clearTimeout(cap);clearTimeout(readyCap);window.removeEventListener('keydown',onKey);};
 },[path]);
 return null;
}
