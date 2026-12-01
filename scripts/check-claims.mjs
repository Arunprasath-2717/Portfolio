import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const config=JSON.parse(await fs.readFile('src/data/projects.json','utf8'));
const claims=JSON.parse(await fs.readFile('src/data/claims.json','utf8'));
const changed=[];const cache=new Map();
for(const c of claims){
 if(!c.check)continue;
 const p=config[c.project],key=p.repo+'/'+c.check.path;
 let text=cache.get(key);
 if(text===undefined){try{const r=JSON.parse(execFileSync('gh',['api','repos/'+new URL(p.repo).pathname.slice(1)+'/contents/'+c.check.path+'?ref='+p.branch],{encoding:'utf8',timeout:15000,stdio:['ignore','pipe','ignore']}));text=Buffer.from(r.content,'base64').toString('utf8');cache.set(key,text);}catch{text=null;cache.set(key,null);}}
 // A failed request is unknown, not proof of a changed claim. Never invent replacement counts.
 if(text===null){console.log(c.id+': source unavailable');continue;}
 const status=text.includes(c.check.contains)?'present':'stale';
 if(status==='stale'&&c.status!=='stale'){changed.push(c.id);c.previous_status=c.status;c.status='stale';}
 else if(status==='present'&&c.status==='stale'){changed.push(c.id);c.status=c.previous_status||'documented';delete c.previous_status;}
}
if(changed.length){await fs.writeFile('src/data/claims.json',JSON.stringify(claims,null,2)+'\n');console.log('Requires review:',changed.join(', '));}else console.log('No changed source assertions detected.');
