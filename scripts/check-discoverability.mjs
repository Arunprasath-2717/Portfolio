import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const origin='https://www.arunprasath.me';
const routes=['/','/work/verifai','/work/atlox-ai','/work/cadastravision'];
const titles=new Set();
for(const route of routes){
 const html=await readFile(route==='/'?'dist/index.html':'dist'+route+'.html','utf8');
 assert(html.includes('data-prerendered="true"'),route+' missing SSG body');
 assert(html.includes('href="'+origin+route+'"'),route+' canonical absent');
 const title=html.match(/<title>(.*?)<\/title>/)?.[1];assert(title&&!titles.has(title));titles.add(title);
 const schemas=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];assert.equal(schemas.length,1);
 const graph=JSON.parse(schemas[0][1])['@graph'];
 const person=graph.find(x=>x['@type']==='Person');
 assert.equal(person.name,'Arun Prasath P');assert(person.alternateName.includes('Arunprasath-2717'));assert.equal(person.sameAs.length,3);assert(person.affiliation);assert(!person.alumniOf);
 assert(!html.includes('Loading portfolio'));
 const body=html.split('id="root" data-prerendered="true"')[1];assert(body?.length>3000);
 if(route==='/'){assert(graph.some(x=>x['@type']==='ProfilePage'));assert(html.includes('project-evidence-summary'));}
 else{const project=graph.find(x=>x['@type']==='SoftwareSourceCode');assert(project?.programmingLanguage?.length&&project.codeRepository);assert(html.includes('evidence-sources'));}
 console.log('Search contract passed:',route);
}
const robots=await readFile('dist/robots.txt','utf8');for(const bot of ['Googlebot','Bingbot','OAI-SearchBot','PerplexityBot'])assert(robots.includes('User-agent: '+bot));
const sitemap=await readFile('dist/sitemap.xml','utf8');assert.equal([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].length,routes.length);for(const route of routes)assert(sitemap.includes('<loc>'+origin+route+'</loc>'));
const llms=await readFile('dist/llms.txt','utf8');for(const text of ['Arunprasath-2717','## Education','## Skills','### VerifAI','### Atlox AI','### CadastraVision','historical','source checked'])assert(llms.toLowerCase().includes(text.toLowerCase()));
const error=await readFile('dist/404.html','utf8');assert(error.includes('content="noindex,follow"'));console.log('Sitemap, crawler directives, AI directory and 404 passed.');
