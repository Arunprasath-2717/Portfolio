import {answer} from '../server/retrieval.mjs';
// Per-instance anonymous quota (not per IP); no visitor identifiers or questions logged.
let windowStart=Date.now(),count=0;
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(Date.now()-windowStart>60000){windowStart=Date.now();count=0;}
 if(++count>25)return res.status(429).json({error:'Temporarily busy'});
 const origin=req.headers.origin;
 if(origin&&origin!==('https://'+req.headers.host)&&origin!==('http://'+req.headers.host))return res.status(403).json({error:'Origin not allowed'});
 let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return res.status(400).json({error:'Invalid JSON'});}
 const q=body?.question;if(typeof q!=='string'||!q.trim()||q.length>400)return res.status(400).json({error:'Question must be 1–400 characters'});
 return res.status(200).json(await answer(q.trim()));
}
