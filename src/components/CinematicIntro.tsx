import {enterTitle,fadeIn,fadeOut,type MotionControl} from '../lib/motionFX';
import {startTransitionLight} from '../lib/transitionLight';
import {startPetalStorm} from '../lib/petalStorm';
import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import {scrollToTop,scrollToTarget,stopScroll,startScroll} from '../lib/navigation';

export default function CinematicIntro(){
 const {path}=useRouter();
 useEffect(()=>{
  const html=document.documentElement,screen=document.getElementById('portfolio-opening'),root=document.getElementById('root');
  if(path!=='/'||!screen||!root||!html.classList.contains('portfolio-boot'))return;
  let alive=true,finished=false;let timer=0,cap=0,readyCap=0,warmFrame=0;let stopStorm=()=>{},stopLight=()=>{};const animations:MotionControl[]=[];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const bootStart=performance.now();
  const status=screen.querySelector<HTMLElement>('.opening-status');
  const setPhase=(phase:string,label:string)=>{screen.dataset.phase=phase;if(status)status.textContent=label;};
  setPhase('load','Preparing portfolio');root.inert=true;stopScroll();
  const finish=()=>{
   if(!alive||finished)return;finished=true;cancelAnimationFrame(warmFrame);
   html.classList.remove('portfolio-boot','portfolio-reveal','portfolio-prewarm','cine-opening');
   window.removeEventListener('keydown',onKey);
   clearTimeout(timer);clearTimeout(cap);clearTimeout(readyCap);stopStorm();stopLight();screen.hidden=true;animations.forEach(a=>a.cancel());delete screen.dataset.motion;root.inert=false;startScroll();
   if(window.location.hash){const target=document.getElementById(window.location.hash.slice(1));if(target)target.scrollIntoView({behavior:'instant',block:'start'});else if(window.location.hash)scrollToTarget(window.location.hash);}
   else scrollToTop();
  };
  const reveal=()=>{
   if(!alive||finished||!html.classList.contains('portfolio-boot')){finish();return;}
   if(!window.location.hash)scrollToTop();
   html.classList.add('portfolio-reveal');html.classList.remove('cine-opening');
   setPhase('reveal','Ready');
   if(!reduce.matches&&screen.dataset.motion==='true')animations.push(fadeOut(screen,.25));
   timer=window.setTimeout(finish,reduce.matches?30:280);
  };
  // Keep the opaque opening over the page until the real hero is painted.
  // A bounded wait preserves access on devices without a working GPU.
  const prepareReveal=()=>{
   if(!alive||finished)return;
   if(!html.classList.contains('portfolio-boot')){finish();return;}
   if(window.location.hash&&window.location.hash!=='#main'){reveal();return;}
   scrollToTop();
   html.classList.add('portfolio-prewarm');
   const deadline=performance.now()+480;
   let readyFrames=0;
   const check=()=>{
    if(!alive||finished)return;
    if(!html.classList.contains('portfolio-boot')){finish();return;}
    const canvas=document.querySelector<HTMLCanvasElement>('.liquid-metal canvas');
    const ready=canvas?.dataset.ready==='true'||canvas?.dataset.renderer==='unavailable';
    readyFrames=ready?readyFrames+1:0;
    if(readyFrames>=2||performance.now()>=deadline){reveal();return;}
    warmFrame=requestAnimationFrame(check);
   };
   warmFrame=requestAnimationFrame(check);
  };
  // One shared first-visible phase: title and both petal planes reveal together.
  let started=false,stormReady=false,loaderReady=false;
  const begin=()=>{
   if(!html.classList.contains('portfolio-boot')){finish();return;}
   if(!alive||finished||started||!loaderReady||!stormReady)return;started=true;clearTimeout(cap);clearTimeout(readyCap);
   if(!reduce.matches&&typeof HTMLElement.prototype.animate==='function')screen.dataset.motion='true';
   setPhase('intro','Portfolio ready');
   if(screen.dataset.motion==='true'){
    const intro=screen.querySelector<HTMLElement>('.opening-intro');
    if(intro)animations.push(enterTitle(intro,.48));
    screen.querySelectorAll<HTMLElement>('.opening-petals').forEach(el=>animations.push(fadeIn(el,.43)));
    // Begin on the same frame as the title and petals.
    stopLight=startTransitionLight(screen);
   }
   timer=window.setTimeout(prepareReveal,reduce.matches?150:780);
  };
  html.dataset.openingMounted='true';
  const ready=()=>{if(!alive||finished)return;stormReady=true;begin();};
  stopStorm=startPetalStorm(screen,ready);
  // CSS leaves remain available if canvas cannot initialize.
  readyCap=window.setTimeout(ready,650);
  const minLoader=()=>{timer=window.setTimeout(()=>{loaderReady=true;begin();},Math.max(0,(reduce.matches?100:200)-(performance.now()-bootStart)));};
  let fontsDone=false;
  const fontsReady=()=>{if(fontsDone||!alive||finished)return;fontsDone=true;clearTimeout(cap);minLoader();};
  Promise.resolve(document.fonts?.ready).then(fontsReady,fontsReady);
  cap=window.setTimeout(fontsReady,650);
  // No session storage, skip button or scroll-to-dismiss behavior.
  const onKey=(e:KeyboardEvent)=>{if(!html.classList.contains('portfolio-boot')){finish();return;}if(e.key==='Escape'){e.preventDefault();finish();return;}if(e.key==='Tab'||e.key===' '||e.key==='PageDown'||e.key==='PageUp'||e.key==='Home'||e.key==='End'||e.key.startsWith('Arrow'))e.preventDefault();};
  window.addEventListener('keydown',onKey);
  const onReduce=()=>{if(reduce.matches){animations.forEach(a=>a.cancel());stopLight();delete screen.dataset.motion;}};reduce.addEventListener('change',onReduce);
  return()=>{reduce.removeEventListener('change',onReduce);alive=false;cancelAnimationFrame(warmFrame);stopStorm();stopLight();animations.forEach(a=>a.cancel());delete screen.dataset.motion;clearTimeout(timer);clearTimeout(cap);clearTimeout(readyCap);window.removeEventListener('keydown',onKey);};
 },[path]);
 return null;
}
