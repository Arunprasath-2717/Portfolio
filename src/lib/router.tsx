import {coverProps} from '../components/ProjectCover';
import {enterTitle,fadeIn,fadeOut,type MotionControl} from './motionFX';
import {startTransitionLight} from './transitionLight';
import {flushSync} from 'react-dom';
import {startPetalStorm,preloadPetalTextures} from './petalStorm';
import ProjectPetals from '../components/ProjectPetals';
import {scrollToTarget,scrollToTop,stopScroll,startScroll,prefersReducedMotion} from './navigation';
import {FLAGSHIPS,type Flagship} from '../content';
import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type AnchorHTMLAttributes, type MouseEvent, type ReactNode,
} from 'react';

type RouterCtx = { path: string; navigate: (to: string) => void };
const Ctx = createContext<RouterCtx>({ path: '/', navigate: () => {} });
export const useRouter = () => useContext(Ctx);

export function normalizePath(path: string) {
  const clean = path.replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
  return clean === '' || clean === '/index' ? '/' : clean;
}
function scrollToHash(hash: string) {
  if (hash) requestAnimationFrame(() => {scrollToTarget(hash);});
}
type Pending = {project:Flagship;next:string;search:string;hash:string;committed:boolean};
type Film = {project:Flagship;phase:'enter'|'exit'};
function ProjectFilm({film}:{film:Film}){
 const p=film.project,index=FLAGSHIPS.indexOf(p)+1;
 const dialog=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;el.focus({preventScroll:true});document.documentElement.classList.add('sakura-project-active');
  const animations:MotionControl[]=[];let shown=false,stopLight=()=>{};
  const enabled=!prefersReducedMotion()&&!!HTMLElement.prototype.animate;
  if(enabled){el.dataset.motion='true';animations.push(fadeIn(el,.18));stopLight=startTransitionLight(el);}
  const show=()=>{if(shown)return;shown=true;clearTimeout(cap);el.dataset.titleReady='true';
   if(enabled){el.querySelectorAll<HTMLElement>('.project-film-mask>p').forEach((child,i)=>animations.push(enterTitle(child,.36,i*.045)));const rule=el.querySelector<HTMLElement>('.project-film-rule');if(rule)animations.push(fadeIn(rule,.3,.06));}
  };
  const cap=window.setTimeout(show,140),stop=startPetalStorm(el,show);
  return()=>{stop();stopLight();clearTimeout(cap);animations.forEach(a=>a.cancel());delete el.dataset.titleReady;delete el.dataset.motion;document.documentElement.classList.remove('sakura-project-active');};
 },[]);
 useEffect(()=>{const el=dialog.current;if(film.phase!=='exit'||!el||el.dataset.motion!=='true')return;const a=fadeOut(el,.22);return()=>a.cancel();},[film.phase]);
 return <div className={'project-film project-film--'+film.phase} data-project={p.slug} ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={'Opening '+p.name} data-lenis-prevent>
   <div className="project-film-frame" aria-hidden="true"/>
   <ProjectPetals side="back"/>
   <div className="project-film-top" aria-hidden="true"><span>Selected work</span><span>0{index} / 0{FLAGSHIPS.length}</span></div>
   <div className="project-film-center">
     <div className="project-film-mask"><p className="project-film-kicker">{p.code} <span>/</span> {p.year}</p></div>
     <div className="project-film-mask"><p className="project-film-title">{p.name}</p></div>
     <div className="project-film-mask"><p className="project-film-tagline">{p.tagline}</p></div>
     <div className="project-film-rule" aria-hidden="true"><i/></div>
   </div>
   <ProjectPetals side="front"/>
 </div>;
}
export function RouterProvider({ children, initialPath = '/' }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState(() => normalizePath(initialPath));
  const [film,setFilm]=useState<Film|null>(null);
  const pending=useRef<Pending|null>(null);
  const timers=useRef<number[]>([]);
  const lastFocus=useRef<HTMLElement|null>(null);
  const clear=useCallback(()=>{timers.current.forEach(t=>window.clearTimeout(t));timers.current=[];},[]);
  const cancel=useCallback(()=>{clear();pending.current=null;setFilm(null);startScroll();},[clear]);
  const commit=useCallback(()=>{
    const p=pending.current;if(!p||p.committed)return;
    p.committed=true;clear();
    history.pushState(null,'',p.next+p.search+p.hash);
    // Mount the destination while the fullscreen cover still hides the swap.
    flushSync(()=>setPath(p.next));scrollToTop();
    if(p.hash)scrollToHash(p.hash);
    requestAnimationFrame(()=>{if(pending.current!==p)return;setFilm({project:p.project,phase:'exit'});});
    timers.current.push(window.setTimeout(()=>{if(pending.current!==p)return;flushSync(cancel);document.querySelector<HTMLElement>('#main')?.focus({preventScroll:true});},240));
  },[clear,cancel]);
  const finish=useCallback(()=>{
    const p=pending.current;if(!p)return;
    commit();
  },[commit]);
  const play=useCallback((p:Pending)=>{
    pending.current=p;
    lastFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    stopScroll();setFilm({project:p.project,phase:'enter'});
    const hint=new Image();const cover=coverProps(p.project.slug,false,true);hint.fetchPriority='high';if(cover.sizes)hint.sizes=cover.sizes;if(cover.srcSet)hint.srcset=cover.srcSet;hint.src=cover.src;
    timers.current.push(window.setTimeout(()=>{
      if(pending.current!==p)return;finish();
    },570));
  },[finish]);
  useEffect(() => {
    void preloadPetalTextures();
    const previousRestoration=history.scrollRestoration;history.scrollRestoration='manual';
    const onPop = () => {
      const wasPending=!!pending.current;cancel();
      const next=normalizePath(window.location.pathname);
      flushSync(()=>setPath(next));
      if (window.location.hash) scrollToHash(window.location.hash);
      else scrollToTop();
      if(wasPending)requestAnimationFrame(()=>{if(lastFocus.current?.isConnected)lastFocus.current.focus({preventScroll:true});});
    };
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const onReduce=()=>{if(media.matches&&pending.current)finish();};
    const onKey=(e:KeyboardEvent)=>{if(!pending.current)return;if(e.key==='Escape'){e.preventDefault();finish();}else if(e.key==='Tab'){e.preventDefault();document.querySelector<HTMLDivElement>('.project-film')?.focus({preventScroll:true});}};
    const onShow=(e:PageTransitionEvent)=>{
      if(!e.persisted)return;
      cancel();
      // Preserve a browser-cached page and its scroll position.
      document.getElementById('root')?.removeAttribute('inert');
    };
    window.addEventListener('pageshow',onShow);
    window.addEventListener('popstate', onPop);window.addEventListener('keydown',onKey);media.addEventListener('change',onReduce);
    const hashTimer=window.location.hash?window.setTimeout(()=>scrollToHash(window.location.hash),300):0;
    return () => {window.removeEventListener('pageshow',onShow);window.removeEventListener('popstate', onPop);window.removeEventListener('keydown',onKey);media.removeEventListener('change',onReduce);window.clearTimeout(hashTimer);clear();pending.current=null;startScroll();history.scrollRestoration=previousRestoration;};
  }, [cancel,clear,finish]);

  const navigate = useCallback((to: string) => {
    if(pending.current)return;
    const url = new URL(to, window.location.origin);
    const next = normalizePath(url.pathname);
    const hash = url.hash;
    const destination=next+url.search+hash;
    if (next === normalizePath(window.location.pathname)) {
      if(location.pathname+location.search+location.hash!==destination)history.pushState(null,'',destination);
      if(hash)scrollToHash(hash);
      else scrollToTop();
      return;
    }
    const project=FLAGSHIPS.find(p=>next==='/work/'+p.slug);
    if(project){if(prefersReducedMotion()){history.pushState(null,'',destination);flushSync(()=>setPath(next));scrollToTop();scrollToHash(hash);document.getElementById('main')?.focus({preventScroll:true});}else play({project,next,search:url.search,hash,committed:false});return;}
    history.pushState(null, '', destination);
    flushSync(()=>setPath(next));scrollToTop();scrollToHash(hash);document.getElementById('main')?.focus({preventScroll:true});
  }, [play]);

  return <Ctx.Provider value={{ path, navigate }}><div className="route-content" inert={film!==null}>{children}</div>{film&&<ProjectFilm film={film}/>}</Ctx.Provider>;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const external = /^(https?:|mailto:)/.test(to);
  if (external) {
    const ext = to.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return <a href={to} {...ext} {...rest} onClick={onClick}>{children}</a>;
  }
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || rest.target==='_blank' || rest.download) return;
    event.preventDefault();navigate(to);
  };
  return <a href={to} {...rest} onClick={handle}>{children}</a>;
}
