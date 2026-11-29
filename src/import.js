import { createReadStream } from 'node:fs';
import { parse } from 'csv-parse';
const parser = createReadStream(process.argv[2] || 'tasks.csv').pipe(parse({columns:true,skip_empty_lines:true,trim:true,bom:true}));
let failed=0;
try { for await(const row of parser) { try { const response=await fetch(`${process.env.API_URL||'http://localhost:3333'}/tasks`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:row.title,description:row.description})}); if(!response.ok) throw Error(await response.text()); console.log('Importada:',row.title); } catch(e) {failed++;console.error('Falha:',row.title,e.message);} } } catch(e) {failed++;console.error(e.message);}
if(failed) process.exitCode=1;
