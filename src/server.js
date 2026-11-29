import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function createServer(file = new URL('../db.json', import.meta.url)) {
 let tasks; try { tasks = JSON.parse(readFileSync(file, 'utf8')); } catch(e) { if(e.code !== 'ENOENT') throw e; tasks = []; }
 const save = () => writeFileSync(file, JSON.stringify(tasks,null,2));
 return http.createServer(async (req,res) => {
 const send = (status,data) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(data === undefined ? undefined : JSON.stringify(data)); };
 try {
 const url = new URL(req.url,'http://localhost'); const route = /^\/tasks(?:\/([^/]+)(\/complete)?)?$/.exec(url.pathname);
 if(!route) return send(404,{error:'Rota não encontrada'});
 const [,id,complete] = route; const method = req.method;
 if(method === 'GET' && !id) { const search = url.searchParams.get('search')?.toLowerCase(); const title = url.searchParams.get('title')?.toLowerCase(); const description = url.searchParams.get('description')?.toLowerCase(); return send(200,tasks.filter(t => (!search || [t.title,t.description].some(v=>v.toLowerCase().includes(search))) && (!title || t.title.toLowerCase().includes(title)) && (!description || t.description.toLowerCase().includes(description)))); }
 if(!((!id && method==='POST') || (id && !complete && ['PUT','DELETE'].includes(method)) || (id && complete && method==='PATCH'))) return send(405,{error:'Método não permitido'});
 const index = tasks.findIndex(t=>t.id===id); if(id && index<0) return send(404,{error:'Tarefa não encontrada'});
 const now = new Date().toISOString();
 if(method==='POST'||method==='PUT') {
 let raw=''; for await(const chunk of req) { raw+=chunk; if(raw.length>1000000) return send(413,{error:'Corpo muito grande'}); }
 let body; try {body=JSON.parse(raw);} catch {return send(400,{error:'JSON inválido'});}
 if(!body || typeof body!=='object' || Array.isArray(body)) return send(400,{error:'Dados inválidos'});
 const fields = {}; for(const key of ['title','description']) { if(body[key]===undefined && method==='PUT') continue; if(typeof body[key]!=='string'||!body[key].trim()) return send(400,{error:`${key} obrigatório e deve ser texto`}); fields[key]=body[key].trim(); }
 if(method==='POST') {const task={id:randomUUID(),...fields,completed_at:null,created_at:now,updated_at:now}; tasks.push(task);save();return send(201,task);}
 if(!Object.keys(fields).length) return send(400,{error:'Informe title ou description'});
 Object.assign(tasks[index],fields,{updated_at:now});save();return send(204);
 }
 if(method==='DELETE') tasks.splice(index,1); else Object.assign(tasks[index],{completed_at:tasks[index].completed_at?null:now,updated_at:now}); save();return send(204);
 } catch(e) { console.error(e);return send(500,{error:'Erro interno'}); }
 });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) createServer().listen(process.env.PORT||3333,()=>console.log('API iniciada'));
