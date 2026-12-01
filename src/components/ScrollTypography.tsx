import {Children,cloneElement,isValidElement,useEffect,useRef,type ReactNode,type ReactElement} from 'react';
import {gsap,ScrollTrigger} from '../lib/smooth';
import './ScrollTypography.css';

type Props={children:ReactNode;as?:'h1'|'h2'|'h3'|'p'|'span';id?:string;className?:string;splitBy?:'words'|'chars';stagger?:number;smoothing?:number;effect?:'float'|'fade'|'rise';distance?:number;stretch?:number;enableBlur?:boolean;blurStrength?:number;baseOpacity?:number};
const plain=(node:ReactNode):string=>Children.toArray(node).map(n=>typeof n==='string'||typeof n==='number'?String(n):isValidElement<{children?:ReactNode}>(n)?n.type==='br'?' ':plain(n.props.children):'').join('');
function split(node:ReactNode,chars:boolean):ReactNode{
 return Children.map(node,n=>{
  if(typeof n==='string'||typeof n==='number')return String(n).split(/(\s+)/).map((word,i)=>!word.trim()?word:<span className="rb-word" key={i}>{chars?Array.from(word).map((c,j)=><span className="rb-piece" key={j}>{c}</span>):<span className="rb-piece">{word}</span>}</span>);
  if(isValidElement<{children?:ReactNode}>(n)&&n.props.children!=null)return cloneElement(n as ReactElement<{children?:ReactNode}>,{},split(n.props.children,chars));
  return n;
 });
}
function Typography({children,as:Tag='h2',id,className='',splitBy='words',stagger=.035,smoothing=.38,effect='float',distance=80,stretch=1.12,enableBlur=true,blurStrength=1.5,baseOpacity=.38}:Props){
 const ref=useRef<HTMLElement>(null);const content=plain(children);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const pieces=Array.from(el.querySelectorAll<HTMLElement>('.rb-piece'));if(!pieces.length)return;
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 901px) and (pointer: fine)',()=>{
   const state={p:0};
   const total=.5+Math.max(0,pieces.length-1)*stagger;
   const ease=gsap.parseEase('power3.out');
   const render=()=>{
    const at=state.p*total;
    pieces.forEach((piece,i)=>{
      const t=Math.max(0,Math.min(1,(at-i*stagger)/.5)),p=effect==='fade'?t:ease(t);
      piece.style.opacity=t>=1?'':String(effect==='float'?Math.min(1,p*1.6):baseOpacity+(1-baseOpacity)*p);
      piece.style.transform=t>=1?'':effect==='float'?'translateY('+((1-p)*distance).toFixed(2)+'%) scaleY('+(1+(stretch-1)*(1-p)).toFixed(3)+') scaleX('+(1-(1-Math.pow(stretch,-.43))*(1-p)).toFixed(3)+')':effect==='rise'?'translateY('+((1-p)*.65).toFixed(3)+'em)':'';
      piece.style.filter=effect!=='float'&&enableBlur&&t<1?'blur('+((1-p)*blurStrength).toFixed(2)+'px)':'';
    });
   };
   const tween=gsap.to(state,{p:1,ease:'none',onUpdate:render,scrollTrigger:{trigger:el,start:'top 98%',end:'clamp(top 67%)',scrub:smoothing||true,invalidateOnRefresh:true}});
   render();ScrollTrigger.update();
   return()=>{tween.scrollTrigger?.kill();tween.kill();pieces.forEach(p=>{p.style.opacity='';p.style.transform='';p.style.filter='';});};
  });
  return()=>mm.revert();
 },[content,splitBy,stagger,smoothing,effect,distance,stretch,enableBlur,blurStrength,baseOpacity]);
 return <Tag id={id} ref={ref as never} className={'rb-type rb-'+effect+' '+className}><span className="rb-sr">{content}</span><span className="rb-text" aria-hidden="true">{split(children,splitBy==='chars')}</span></Tag>;
}
// React Bits ScrollFloat and ScrollReveal: adapted float, fade and rise modes.
export function ScrollFloat(props:Props){return <Typography effect="float" splitBy="words" {...props}/>;}
export function ScrollReveal(props:Props){return <Typography as="p" effect="fade" splitBy="words" {...props}/>;}

