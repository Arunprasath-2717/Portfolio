import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
export type Role='neutral'|'backend'|'mlops'|'ai';
export const ROLES:Record<Role,{label:string;line:string;projects:string[];skills:string[];proofs:string[]}> = {
 neutral:{label:'All',line:'Building Python backends and intelligent systems, with a focus on MLOps, DevOps and reliable AI deployment.',projects:['verifai','atlox-ai','cadastravision'],skills:['Backend & APIs','AI & data','DevOps & delivery','Frontend & fundamentals'],proofs:['Evidence-grounded AI verification','Real-time NLP pipeline','PostGIS validation and audit history']},
 backend:{label:'Backend',line:'Python and FastAPI services with explicit authorization, reliable data access and traceable decisions.',projects:['cadastravision','verifai','atlox-ai'],skills:['Backend & APIs','DevOps & delivery','AI & data','Frontend & fundamentals'],proofs:['PostGIS validation and server-side RBAC','FastAPI claim verification and regression tests','Redis-backed processing with fallback']},
 mlops:{label:'MLOps',line:'Reproducible Python services, model pipelines, automated regression testing and deployment workflows.',projects:['verifai','atlox-ai','cadastravision'],skills:['DevOps & delivery','AI & data','Backend & APIs','Frontend & fundamentals'],proofs:['Documented GitHub Actions regression gates','NLP pipeline and queue fallback','Docker and isolated database workflows']},
 ai:{label:'Applied AI',line:'Evidence-grounded AI, claim retrieval, natural-language processing and event intelligence.',projects:['atlox-ai','verifai','cadastravision'],skills:['AI & data','Backend & APIs','DevOps & delivery','Frontend & fundamentals'],proofs:['NLP and HDBSCAN clustering','Evidence retrieval and independent judges','Quantitative evaluation with explicit limitations']}
};
const read=():Role=>{if(typeof window==='undefined')return 'neutral';const v=new URLSearchParams(location.hash.slice(1)).get('role');return v&&Object.hasOwn(ROLES,v)?v as Role:'neutral';};
const Context=createContext<{role:Role;setRole:(r:Role)=>void}>({role:'neutral',setRole:()=>{}});
export function roleHashTarget(hash:string){const p=new URLSearchParams(hash.slice(1));return p.has('role')?(p.get('section')?'#'+p.get('section'):''):hash;}
export function keepRoleHash(hash:string){const role=read();if(role==='neutral')return hash;const section=roleHashTarget(hash).slice(1);const p=new URLSearchParams({role});if(section)p.set('section',section);return '#'+p.toString();}
export function RoleProvider({children}:{children:ReactNode}){
 const [role,set]=useState<Role>('neutral');
 useEffect(()=>{const update=()=>set(read());update();window.addEventListener('hashchange',update);window.addEventListener('popstate',update);return()=>{window.removeEventListener('hashchange',update);window.removeEventListener('popstate',update);};},[]);
 const setRole=(r:Role)=>{const section=roleHashTarget(location.hash).slice(1);const p=new URLSearchParams();if(r!=='neutral')p.set('role',r);if(section&&r!=='neutral')p.set('section',section);history.replaceState(null,'',location.pathname+location.search+(r==='neutral'?(section?'#'+section:''):'#'+p.toString()));set(r);};
 return <Context.Provider value={{role,setRole}}>{children}</Context.Provider>;
}
export const useRole=()=>useContext(Context);
export function RoleSwitch(){const {role,setRole}=useRole();return <div className="role-switch" role="group" aria-label="Recruiter focus">{(Object.keys(ROLES) as Role[]).map(r=><button type="button" key={r} aria-pressed={role===r} onClick={()=>setRole(r)}>{ROLES[r].label}</button>)}</div>;}
