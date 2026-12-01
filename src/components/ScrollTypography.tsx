import {Children,cloneElement,isValidElement,type ReactNode,type ReactElement} from 'react';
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
 const content=plain(children);
 return <Tag id={id} className={'rb-type rb-'+effect+' '+className}><span className="rb-sr">{content}</span><span className="rb-text" aria-hidden="true">{split(children,splitBy==='chars')}</span></Tag>;
}
// React Bits ScrollFloat and ScrollReveal: adapted float, fade and rise modes.
export function ScrollFloat(props:Props){return <Typography effect="float" splitBy="words" {...props}/>;}
export function ScrollReveal(props:Props){return <Typography as="p" effect="fade" splitBy="words" {...props}/>;}
