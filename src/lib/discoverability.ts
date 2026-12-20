import claims from '../data/claims.json';
import {FLAGSHIPS,PROFILE,SITE_ORIGIN,RAIL,CAPABILITIES,CERTS,type Flagship} from '../content';

export const HOME_TITLE='Arun Prasath P — AI Engineering, Cloud & Backend Portfolio';
export const HOME_DESCRIPTION='Arun Prasath P, CSE undergraduate in Coimbatore, builds AI systems, cloud services and Python/FastAPI backends. Explore VerifAI, Atlox AI and CadastraVision.';
export const HOME_INTRO='I’m Arun Prasath P, a Computer Science and Engineering undergraduate at Sri Shakthi Institute of Engineering and Technology. I build AI systems, cloud services and Python and FastAPI backends.';
const summaries:Record<string,string>={
 verifai:'VerifAI is an evidence-backed AI claim verification system that retrieves supporting sources and produces claim-level verdicts using Python and FastAPI.',
 'atlox-ai':'Atlox AI is a news intelligence platform that collects news, deduplicates similar articles and clusters coverage into events using NLP.',
 cadastravision:'CadastraVision is a geospatial land-record platform that validates parcel geometry with PostGIS, enforces access permissions and records auditable edits.'
};
export const projectSummary=(project:Flagship)=>summaries[project.slug]??project.tagline;
const absolute=(path:string)=>SITE_ORIGIN+path;
const personId=absolute('/#person'),siteId=absolute('/#website');
export function pageInfo(path:string){
 if(path==='/')return {path,title:HOME_TITLE,description:HOME_DESCRIPTION,canonical:absolute('/'),image:absolute('/og-card.png'),width:1200,height:630,alt:'Arun Prasath P — AI Engineering, Cloud and Backend portfolio'};
 const p=FLAGSHIPS.find(p=>path==='/work/'+p.slug);if(!p)return null;
 return {path,title:p.name+' | '+({verifai:'AI Claim Verification','atlox-ai':'News Intelligence',cadastravision:'Geospatial Engineering'}[p.slug]??p.tagline)+' | Arun Prasath P',description:projectSummary(p),canonical:absolute(path),image:absolute('/og/'+p.slug+'.jpg'),width:1200,height:630,alt:p.name+' project interface and case study'};
}
export function pageGraph(path:string){
 const info=pageInfo(path);if(!info)return null;
 const person={'@type':'Person','@id':personId,name:PROFILE.name,url:absolute('/'),description:HOME_DESCRIPTION,image:absolute('/portrait-1004.webp'),alternateName:['Arun Prasath','Arunprasath-2717','_Arun_Prasath_07_'],identifier:{'@type':'PropertyValue',propertyID:'GitHub',value:'Arunprasath-2717'},sameAs:[PROFILE.github,PROFILE.linkedin,PROFILE.leetcode],address:{'@type':'PostalAddress',addressLocality:'Coimbatore',addressRegion:'Tamil Nadu',addressCountry:'IN'},affiliation:{'@type':'CollegeOrUniversity',name:RAIL.find(x=>x.kind==='edu')?.where},knowsAbout:['AI engineering','Applied AI','Cloud computing','Python','FastAPI','Backend engineering','DevOps','PostgreSQL']};
 const site={'@type':'WebSite','@id':siteId,name:PROFILE.name+' — Engineering portfolio',url:absolute('/'),inLanguage:'en',publisher:{'@id':personId}};
 const pageId=info.canonical+'#webpage';
 if(path==='/')return {'@context':'https://schema.org','@graph':[person,site,{'@type':'ProfilePage','@id':pageId,url:info.canonical,name:info.title,description:info.description,inLanguage:'en',isPartOf:{'@id':siteId},mainEntity:{'@id':personId},primaryImageOfPage:{'@type':'ImageObject',url:info.image,width:info.width,height:info.height},hasPart:FLAGSHIPS.map(p=>({'@type':'WebPage','@id':absolute('/work/'+p.slug+'#webpage'),url:absolute('/work/'+p.slug),name:p.name}))}]};
 const p=FLAGSHIPS.find(p=>path==='/work/'+p.slug)!;
 return {'@context':'https://schema.org','@graph':[person,site,{'@type':'BreadcrumbList','@id':info.canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Portfolio',item:absolute('/')},{'@type':'ListItem',position:2,name:p.name,item:info.canonical}]},{'@type':'WebPage','@id':pageId,url:info.canonical,name:info.title,description:info.description,isPartOf:{'@id':siteId},inLanguage:'en',breadcrumb:{'@id':info.canonical+'#breadcrumb'},mainEntity:{'@id':info.canonical+'#project'}},{'@type':'SoftwareSourceCode','@id':info.canonical+'#project',name:p.name,description:projectSummary(p),url:info.canonical,codeRepository:p.repo,author:{'@id':personId},image:info.image,keywords:p.stack.join(', '),programmingLanguage:p.slug==='cadastravision'?['Python','JavaScript']:['Python','TypeScript','JavaScript'],...(p.live?{sameAs:p.live}:{})}]};
}

// One registry supplies prose, evidence chips and the plain-text directory.
// Never treat a historical test report as a current evaluation or a design count as a benchmark.
const claimValue=(id:string)=>{const c=claims.find(c=>c.id===id);return c&&c.status!=='stale'?c.value:null;};
export function projectEvidenceSummary(slug:string){
 if(slug==='verifai'){
  const stages=claimValue('verifai-stages'),tests=claimValue('verifai-tests');
  return [stages&&'VerifAI describes a '+stages+'-stage conceptual claim-verification pipeline in Python and FastAPI.',tests&&'A historical repository regression report records '+tests.replace(' passed','')+' passing backend tests.'].filter(Boolean).join(' ');
 }
 if(slug==='atlox-ai'){
  const stages=claimValue('atlox-stages'),apis=claimValue('atlox-apis'),feeds=claimValue('atlox-feeds'),threshold=claimValue('atlox-threshold');
  return [stages&&apis&&feeds&&'The Atlox AI repository documents a '+stages+'-stage NLP pipeline using '+apis+' data APIs and '+feeds+' RSS feeds.',threshold&&'Cosine similarity '+threshold+' is the documented deduplication threshold.'].filter(Boolean).join(' ');
 }
 if(slug==='cadastravision'){
  const chain=claimValue('cad-chain'),backend=claimValue('cad-tests'),security=claimValue('cad-security'),e2e=claimValue('cad-e2e');
  return [chain&&'CadastraVision uses '+chain+' hash chaining for tamper-evident audit records.',backend&&security&&e2e&&'Historical repository reports record '+backend+' backend, '+security+' security and '+e2e+' end-to-end smoke tests passing.'].filter(Boolean).join(' ');
 }
 return '';
}
export function llmsDirectory(){
 const edu=RAIL.find(r=>r.kind==='edu');
 const out=['# '+PROFILE.name+' — Engineering portfolio','', '> '+HOME_DESCRIPTION,'',HOME_INTRO,PROFILE.statement,'', 'Current education status: undergraduate. Availability: '+PROFILE.availability+'.','','## Official profile links','- [Portfolio]('+SITE_ORIGIN+'/)', '- [GitHub — Arunprasath-2717]('+PROFILE.github+')','- [LinkedIn]('+PROFILE.linkedin+')','- [LeetCode — _Arun_Prasath_07_]('+PROFILE.leetcode+')','- [Résumé (PDF)]('+SITE_ORIGIN+PROFILE.resume+')','','## Education',edu?edu.what+' at '+edu.where+'.'+(claimValue('graduation')?' Expected graduation: '+claimValue('graduation')+' (résumé-reported).':''):'', '', '## Skills',...CAPABILITIES.map(c=>'- '+c.title+': '+c.items.join(', ')), '', '## Certifications',...CERTS.map(c=>'- '+c.k+': '+c.v), '', '## Featured engineering projects'];
 for(const p of FLAGSHIPS){
  out.push('', '### '+p.name, projectSummary(p),projectEvidenceSummary(p.slug),'', '- [Case study]('+SITE_ORIGIN+'/work/'+p.slug+')','- [Repository]('+p.repo+')');
  if(p.live)out.push('- [Live demo]('+p.live+')');
  out.push('- Stack: '+p.stack.join(', '),'- Architecture: '+p.intake+' → '+p.built[0]+' → '+p.decides+'.','- Engineering decisions: '+p.decisions.map(d=>d.title).join('; ')+'.');
  for(const c of claims.filter(c=>c.project===p.slug))out.push('- ['+c.claim+': '+c.value+']('+c.source_url+') — '+c.status+'; source checked '+c.last_verified+'.');
 }
 out.push('', 'Historical test results do not establish present-day test status, accuracy, uptime or model quality. Interactive demonstrations are illustrative. The linked case studies and pinned sources provide context.','');
 return out.join('\n');
}
