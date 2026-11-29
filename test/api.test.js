import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server.js';
test('CRUD, filtros, conclusão e persistência',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'tasks-')); const file=join(dir,'db.json'); const server=createServer(file); await new Promise(r=>server.listen(0,r));
 const call=(path,method='GET',body)=>fetch(`http://localhost:${server.address().port}${path}`,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 try {assert.equal((await call('/tasks','POST',{})).status,400); const created=await call('/tasks','POST',{title:'Estudar',description:'Node'});assert.equal(created.status,201);const {id}=await created.json();assert.equal((await (await call('/tasks?search=node')).json()).length,1);assert.equal((await (await call('/tasks?title=xyz')).json()).length,0);assert.equal((await call('/tasks/'+id,'PUT',{title:'Revisar'})).status,204);assert.equal((await call('/tasks/'+id+'/complete','PATCH')).status,204);assert.ok((await (await call('/tasks')).json())[0].completed_at);const second=createServer(file);await new Promise(r=>second.listen(0,r));try{assert.equal((await (await fetch(`http://localhost:${second.address().port}/tasks`)).json())[0].title,'Revisar');}finally{await new Promise(r=>second.close(r));}assert.equal((await call('/tasks/'+id+'/complete','PATCH')).status,204);assert.equal((await (await call('/tasks')).json())[0].completed_at,null);assert.equal((await call('/tasks/'+id,'DELETE')).status,204);assert.equal((await call('/tasks/'+id,'DELETE')).status,404); }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
