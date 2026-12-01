import {Children,cloneElement,isValidElement,useEffect,useRef,type ReactNode,type ReactElement} from 'react';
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
function Typography({children,as:Tag='h2',id,className='',splitBy='words',effect='float'}:Props){
 const ref=useRef<HTMLElement>(null);const content=plain(children);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const media=matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 901px) and (pointer: fine)');
  if(!media.matches)return;
  let animation:Animation|undefined;
  const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();animation=el.animate([{transform:'translate3d(0,8px,0)',opacity:.9},{transform:'translate3d(0,0,0)',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});},{threshold:.12});
  observer.observe(el);
  const change=()=>{if(!media.matches){observer.disconnect();animation?.cancel();}};
  media.addEventListener('change',change);
  return()=>{observer.disconnect();animation?.cancel();media.removeEventListener('change',change);};
 },[content]);

 return <Tag id={id} ref={ref as never} className={'rb-type rb-'+effect+' '+className}><span className="rb-sr">{content}</span><span className="rb-text" aria-hidden="true">{split(children,splitBy==='chars')}</span></Tag>;
}
// React Bits ScrollFloat and ScrollReveal: adapted float, fade and rise modes.
export function ScrollFloat(props:Props){return <Typography effect="float" splitBy="words" {...props}/>;}
export function ScrollReveal(props:Props){return <Typography as="p" effect="fade" splitBy="words" {...props}/>;}
