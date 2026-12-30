import {createServer} from 'node:http'
import {readFile,readdir} from 'node:fs/promises'
import {extname} from 'node:path'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,PORT=3000}=process.env
const files=await readdir('public')
const types={'.html':'text/html','.otf':'font/otf','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}
const local=JSON.parse(await readFile('public/services.json'))
async function services(res){
 if(url && key){
  try{
   const response=await fetch(url+'/rest/v1/services?select=id,title,description&order=id',{headers:{apikey:key},signal:AbortSignal.timeout(3000)})
   if(!response.ok) throw Error(response.status)
   const rows=await response.json()
   if(!rows.length || !rows.every(r=>local[r.id-1] && r.title && r.description)) throw Error('Invalid services')
   res.setHeader('X-Source','supabase')
   return rows.map(r=>[r.title,local[r.id-1][1],r.description])
  }catch(error){console.warn('Supabase unavailable',error.message)}
 }
 res.setHeader('X-Source','local')
 return local
}
createServer(async(req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html'
 if(!files.includes(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[extname(file)])
 try{res.end(file==='services.json'?JSON.stringify(await services(res)):await readFile('public/'+file))}
 catch{res.writeHead(500);res.end()}
}).listen(PORT,'0.0.0.0')
