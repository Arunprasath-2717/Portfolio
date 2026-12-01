import StarBorder from './StarBorder';
import {useRef} from 'react';
import {motion,useMotionValue,useSpring,useReducedMotion,useScroll,useTransform} from 'motion/react';
import type {ReactNode,PointerEvent} from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import {CAPABILITIES} from '../content';

export function TiltStage({children}:{children:ReactNode}){
 const x=useMotionValue(0),y=useMotionValue(0),rx=useSpring(y,{stiffness:130,damping:22}),ry=useSpring(x,{stiffness:130,damping:22});
 const reduced=useReducedMotion();
 const move=(e:PointerEvent<HTMLDivElement>)=>{if(reduced||e.pointerType==='touch')return;const b=e.currentTarget.getBoundingClientRect();x.set(((e.clientX-b.left)/b.width-.5)*14);y.set(-((e.clientY-b.top)/b.height-.5)*12);};
 return <div className="mv-perspective" onPointerMove={move} onPointerLeave={()=>{x.set(0);y.set(0);}}><motion.div className="mv-tilt" style={{rotateX:rx,rotateY:ry}}>{children}</motion.div></div>;
}
export function ScrollPanel({children,index}:{children:ReactNode,index:number}){
 const ref=useRef<HTMLDivElement>(null);const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:ref,offset:['start end','start 25%']});
 const y=useTransform(scrollYProgress,[0,1],[65,0]);const rotate=useTransform(scrollYProgress,[0,1],[index%2?3:-3,0]);
 return <motion.div ref={ref} className="mv-scroll-panel" style={reduced?{}:{y,rotateZ:rotate}}>{children}</motion.div>;
}
export function SkillTabs(){
 return <Tabs.Root orientation="vertical" defaultValue={CAPABILITIES[0].title} className="mv-tabs">
 <Tabs.List className="mv-tablist" aria-label="Technology categories">{CAPABILITIES.map((group,i)=><Tabs.Trigger className="mv-tab" key={group.title} value={group.title}><span>{String(i+1).padStart(2,'0')}</span>{group.title}<b>↗</b></Tabs.Trigger>)}</Tabs.List>
 {CAPABILITIES.map(group=><Tabs.Content key={group.title} value={group.title} forceMount className="mv-tabpanel" data-star><StarBorder/><p className="chapter-overline">TECHNOLOGY / {group.items.length} ITEMS</p><h3>{group.title}</h3><div>{group.items.map((item,i)=><motion.span key={item} initial={false} whileHover={{y:-3}} transition={{type:'spring',stiffness:350,damping:25}}><small>{String(i+1).padStart(2,'0')}</small>{item}</motion.span>)}</div></Tabs.Content>)}
 </Tabs.Root>
}

