import {animate} from 'motion/mini';
export type MotionControl=ReturnType<typeof animate>;
export const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const easeOut:[number,number,number,number]=[.22,1,.36,1];
export function rise(el:HTMLElement,distance=12,duration=.4,delay=0){
 return animate(el,{opacity:[.78,1],transform:['translate3d(0,'+distance+'px,0)','translate3d(0,0,0)']},{duration,delay,ease:easeOut});
}
export function fadeIn(el:HTMLElement,duration=.35,delay=0){
 return animate(el,{opacity:[0,1]},{duration,delay,ease:easeOut});
}
export function enterTitle(el:HTMLElement,duration=.46,delay=0){
 return animate(el,{opacity:[0,1],transform:['translate3d(0,18px,0)','translate3d(0,0,0)']},{duration,delay,ease:easeOut});
}
export function fadeOut(el:HTMLElement,duration=.24){return animate(el,{opacity:[1,0]},{duration,ease:[.4,0,.2,1]});}
