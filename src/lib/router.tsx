import {keepRoleHash,roleHashTarget} from './role';
import {flushSync} from 'react-dom';
import {startPetalStorm,preloadPetalTextures} from './petalStorm';
import ProjectPetals from '../components/ProjectPetals';
import {scrollToTarget,scrollToTop,stopScroll,startScroll,prefersReducedMotion} from './smooth';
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
  const target=roleHashTarget(hash);if (target) requestAnimationFrame(() => {scrollToTarget(target);});
}
type Pending = {project:Flagship;next:string;hash:string;committed:boolean};
type Film = {project:Flagship;phase:'enter'|'exit'};
function ProjectFilm({film}:{film:Film}){
 const p=film.project,index=FLAGSHIPS.indexOf(p)+1;
 const dialog=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=dialog.current;if(!el)return;el.focus({preventScroll:true});document.documentElement.classList.add('sakura-project-active');let timer=0,shown=false;const show=()=>{if(shown)return;shown=true;clearTimeout(cap);timer=window.setTimeout(()=>{el.dataset.titleReady='true';},180);};const cap=window.setTimeout(show,250);const stop=startPetalStorm(el,show);return()=>{stop();clearTimeout(cap);clearTimeout(timer);delete el.dataset.titleReady;document.documentElement.classList.remove('sakura-project-active');};},[]);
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
  const currentPath=useRef(path);currentPath.current=path;
  const pending=useRef<Pending|null>(null);
  const timers=useRef<number[]>([]);
  const lastFocus=useRef<HTMLElement|null>(null);
  const clear=useCallback(()=>{timers.current.forEach(t=>window.clearTimeout(t));timers.current=[];},[]);
  const cancel=useCallback(()=>{clear();pending.current=null;setFilm(null);startScroll();},[clear]);
  const commit=useCallback(()=>{
    const p=pending.current;if(!p||p.committed)return;
    p.committed=true;clear();
    history.pushState(null,'',p.next+'.html'+p.hash);
    // Mount the destination while the fullscreen cover still hides the swap.
    flushSync(()=>setPath(p.next));scrollToTop();
    if(p.hash)scrollToHash(p.hash);
    requestAnimationFrame(()=>{if(pending.current!==p)return;setFilm({project:p.project,phase:'exit'});});
    timers.current.push(window.setTimeout(()=>{if(pending.current!==p)return;cancel();document.querySelector<HTMLElement>('#main')?.focus({preventScroll:true});},260));
  },[clear,cancel]);
  const finish=useCallback(()=>{
    const p=pending.current;if(!p)return;
    commit();
  },[commit]);
  const play=useCallback((p:Pending)=>{
    pending.current=p;
    lastFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    stopScroll();setFilm({project:p.project,phase:'enter'});
    const hint=new Image();hint.src='/project-covers/'+p.project.slug+'.webp';
    timers.current.push(window.setTimeout(()=>{
      if(pending.current!==p)return;finish();
    },680));
  },[finish]);
  useEffect(() => {
    void preloadPetalTextures();
    const onPop = () => {
      const wasPending=!!pending.current;cancel();
      const next=normalizePath(window.location.pathname);
      if(next==='/'&&currentPath.current.startsWith('/work/')){window.location.reload();return;}
      setPath(next);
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
      if(normalizePath(window.location.pathname)==='/'){
        // A cached history return must go through the same first-paint loader.
        const screen=document.getElementById('portfolio-opening');
        const root=document.getElementById('root');
        if(screen){screen.hidden=false;screen.dataset.phase='load';}
        if(root)root.inert=true;
        document.documentElement.classList.remove('portfolio-reveal');
        document.documentElement.classList.add('portfolio-boot','cine-opening');
        window.location.reload();
      }
    };
    window.addEventListener('pageshow',onShow);
    window.addEventListener('popstate', onPop);window.addEventListener('keydown',onKey);media.addEventListener('change',onReduce);
    const hashTimer=window.location.hash?window.setTimeout(()=>scrollToHash(window.location.hash),300):0;
    return () => {window.removeEventListener('pageshow',onShow);window.removeEventListener('popstate', onPop);window.removeEventListener('keydown',onKey);media.removeEventListener('change',onReduce);window.clearTimeout(hashTimer);clear();pending.current=null;startScroll();};
  }, [cancel,clear,finish]);

  const navigate = useCallback((to: string) => {
    if(pending.current)return;
    const url = new URL(to, window.location.origin);
    const next = normalizePath(url.pathname);
    const hash = next==='/' ? keepRoleHash(url.hash) : url.hash;
    if (next === normalizePath(window.location.pathname)) {
      if (hash) {history.pushState(null, '', next + hash);scrollToHash(hash);}
      else scrollToTop();
      return;
    }
    const project=FLAGSHIPS.find(p=>next==='/work/'+p.slug);
    if(project){if(prefersReducedMotion()){history.pushState(null,'',next+'.html'+hash);flushSync(()=>setPath(next));scrollToTop();scrollToHash(hash);}else play({project,next,hash,committed:false});return;}
    if(normalizePath(window.location.pathname).startsWith('/work/')){window.location.assign(next+hash);return;}
    history.pushState(null, '', next + hash);
    setPath(next);scrollToTop();scrollToHash(hash);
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

