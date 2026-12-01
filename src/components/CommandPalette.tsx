import {useEffect,useRef,useState} from 'react';
import {PROFILE,FLAGSHIPS} from '../content';
import {useRouter} from '../lib/router';
import {useRole,type Role} from '../lib/role';
export default function CommandPalette(){
 const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),last=useRef<HTMLElement|null>(null),[query,setQuery]=useState(''),[status,setStatus]=useState('');const {navigate,path}=useRouter(),{setRole}=useRole();
 const open=()=>{last.current=document.activeElement as HTMLElement;setQuery('');setStatus('');dialog.current?.showModal();requestAnimationFrame(()=>input.current?.focus());};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.documentElement.classList.contains('portfolio-boot')){e.preventDefault();if(dialog.current?.open)dialog.current.close();else open();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const close=()=>dialog.current?.close();
 const go=(to:string)=>{close();navigate(to);};
 const actions=[...FLAGSHIPS.map(p=>({label:'Open '+p.name,run:()=>go('/work/'+p.slug+'.html')})),{label:'View résumé',run:()=>{close();window.open(PROFILE.resume,'_blank','noopener,noreferrer');}},{label:'Operations',run:()=>go('/ops')},{label:'Engineering notes',run:()=>go('/notes')},{label:'Copy email',run:()=>{void navigator.clipboard.writeText(PROFILE.email).then(()=>setStatus('Email copied')).catch(()=>setStatus('Clipboard unavailable'));}},...(['neutral','backend','mlops','ai'] as Role[]).map(r=>({label:'Role: '+r,run:()=>{if(path!=='/'){location.assign('/#role='+r);return;}setRole(r);close();}}))].filter(a=>a.label.toLowerCase().includes(query.toLowerCase()));
 return <><button className="palette-trigger" type="button" onClick={open} aria-label="Open command palette">⌘ / Ctrl K</button><dialog ref={dialog} className="suite-dialog" onClose={()=>last.current?.focus()} aria-labelledby="palette-title"><header><h2 id="palette-title">Quick navigation</h2><button onClick={close} aria-label="Close palette" type="button">×</button></header><label htmlFor="palette-search">Find an action</label><input ref={input} id="palette-search" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&actions[0]){e.preventDefault();actions[0].run();}}}/><div className="palette-actions">{actions.map(a=><button key={a.label} onClick={a.run} type="button">{a.label}</button>)}</div><p role="status">{status}</p></dialog></>;
}
