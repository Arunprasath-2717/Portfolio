import fs from 'node:fs/promises';
const config=JSON.parse(await fs.readFile('src/data/projects.json','utf8'));
const claims=JSON.parse(await fs.readFile('src/data/claims.json','utf8'));
const path='public/data/ops.json';
const old=await fs.readFile(path,'utf8').then(JSON.parse).catch(()=>({projects:[]}));
const now=new Date().toISOString();
const headers={Accept:'application/vnd.github+json','User-Agent':'portfolio-ops',...(process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{})};
async function gh(repo,suffix){const url='https://api.github.com/repos/'+new URL(repo).pathname.slice(1)+suffix;const r=await fetch(url,{headers,signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('GitHub '+r.status);return r.json();}
const output=[];
for(const [id,p] of Object.entries(config)){
 const prior=old.projects.find(x=>x.id===id)||{};
 const row={id,name:p.name,repo:p.repo,live:p.live,checkedAt:now,githubUpdatedAt:prior.githubUpdatedAt||null,stale:false,ci:prior.ci||null,deployments:prior.deployments||[],checks:prior.checks||[],history:prior.history||[],model:{version:null,evaluationDate:null,metric:null,freshness:null}};
 try{
 const runs=await gh(p.repo,'/actions/runs?per_page=10');
 const latest=runs.workflow_runs?.[0];
 row.ci=latest?{name:latest.name,status:latest.status,conclusion:latest.conclusion,url:latest.html_url,updated:latest.updated_at}:null;
 if(latest){const jobs=await gh(p.repo,'/actions/runs/'+latest.id+'/jobs?per_page=100');row.checks=(jobs.jobs||[]).flatMap(j=>[{name:j.name,status:j.conclusion||j.status,url:j.html_url},...(j.steps||[]).filter(s=>/ruff|mypy|pytest|lint|type.check|coverage/i.test(s.name)).map(s=>({name:s.name,status:s.conclusion||s.status,url:j.html_url}))]);}else row.checks=[];
 const deployments=await gh(p.repo,'/deployments?per_page=5');
 row.deployments=await Promise.all(deployments.map(async d=>{let state=null;try{const s=await gh(p.repo,'/deployments/'+d.id+'/statuses?per_page=1');state=s[0]?.state||null;}catch{}return {sha:d.sha,date:d.created_at,state,url:p.repo+'/commit/'+d.sha};}));
 row.githubUpdatedAt=now;
 }catch{row.stale=true;}
 row.tests=claims.filter(c=>c.project===id&&c.status==='historical').map(c=>({label:c.claim,value:c.value,date:c.last_verified,url:c.source_url}));
 if(p.live){let status='unavailable',ms=null,code=null;const start=performance.now();try{const r=await fetch(p.live,{method:'GET',redirect:'follow',signal:AbortSignal.timeout(12000)});code=r.status;ms=Math.round(performance.now()-start);status=r.ok?'up':'down';await r.body?.cancel();}catch{}row.history=[...row.history,{date:now,status,ms,code}].slice(-90);}
 output.push(row);
}
await fs.writeFile(path,JSON.stringify({updated:now,projects:output},null,2)+'\n');
