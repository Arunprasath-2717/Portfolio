import fs from 'node:fs/promises';
const claims=JSON.parse(await fs.readFile('src/data/claims.json','utf8'));
const projects=JSON.parse(await fs.readFile('src/data/projects.json','utf8'));
const rows=[
 {title:'Backend projects',text:'VerifAI is a Python FastAPI backend for evidence-based claim verification. It has isolated regression tests, retrieval and multiple judges. CadastraVision demonstrates PostGIS geometry validation, server-side authorization and tamper-evident audit records.',url:'/work/verifai#architecture'},
 {title:'MLOps and DevOps proof',text:'VerifAI documents GitHub Actions CI, Ruff, mypy, Pytest and isolated regression tests. Atlox AI uses a Redis queue with an in-memory fallback. The operations page distinguishes deployment and testing evidence from unavailable data.',url:'/work/verifai#evidence'},
 {title:'VerifAI evaluation',text:'The documented November 2, 2026 isolated SQLite backend regression reported 1,412 passing tests and one PostgreSQL-specific skip. Claim-level accuracy, F1 and p95 latency are not measured in the portfolio.',url:'/work/verifai#evaluation'},
 {title:'Profile and résumé',text:'Computer Science and Engineering undergraduate expected to graduate in 2028. Focus: Python, FastAPI, cloud engineering, MLOps and applied AI. NPTEL Cloud Computing and Python for Data Science. Open to backend, cloud, MLOps and AI internships. Experience includes AI and machine learning internship at Pluto Academy in July 2026 and full stack web internship at Ascentz Technologies in May 2026.',url:'/Arun_Prasath_P_Resume.pdf'},
 {title:'Cloud project',text:'NexusCloud is a bring-your-own-cloud storage orchestration project using FastAPI, React, AWS S3 and GCP Cloud Run. The résumé describes presigned URLs and quota-aware routing.',url:'/Arun_Prasath_P_Resume.pdf'},
 {title:'AquaVerse AI',text:'Aquaculture risk and advisory platform: Python, FastAPI, PostgreSQL, TimescaleDB, PostGIS, offline-first Flutter, dissolved oxygen forecasting and evidence guardrails.',url:'/Arun_Prasath_P_Resume.pdf'},
 {title:'Atlox AI',text:'Real-time news intelligence with NLP, article deduplication, HDBSCAN clustering, sentiment analysis, Transformers and optional Redis. No labelled clustering accuracy or current model deployment version is verified.',url:'/work/atlox-ai#architecture'},
 {title:'CadastraVision',text:'Geospatial parcel records, PostGIS validation, RBAC and hash-linked audit history. Historical README reports test results; actual run date and geometry accuracy need confirmation.',url:'/work/cadastravision#evaluation'}
];
for(const c of claims)rows.push({title:(projects[c.project]?.name||'Profile')+' — '+c.claim,text:c.claim+': '+c.value+'. Source checked '+c.last_verified+'. Evidence status: '+c.status+'.',url:c.check&&projects[c.project]?projects[c.project].repo+c.source_url.split('/blob/')[1].replace(/^/,'/blob/'):c.source_url});
const extracts=JSON.parse(await fs.readFile('src/data/readme-extracts.json','utf8'));
for(const e of extracts){const p=projects[e.project];rows.push({title:e.title,text:e.text,url:p.repo+'/blob/'+p.revision+'/'+e.path});}
// Approved, curated extracts only: no raw instructions, secrets, contact info, or arbitrary external content.
await fs.writeFile('server/index.json',JSON.stringify(rows,null,2)+'\n');
await fs.writeFile('src/data/faq.json',JSON.stringify(rows.slice(0,3),null,2)+'\n');
