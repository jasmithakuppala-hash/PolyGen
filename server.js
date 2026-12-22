import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {catalog,settings} from './lib/catalog.js';
import {Problem} from './lib/http.js';
import {run} from './lib/engine.js';

const assets={'/':'index.html','/index.html':'index.html','/app.js':'app.js','/style.css':'style.css','/studio.js':'studio.js','/summary.js':'summary.js','/mark.svg':'mark.svg'};
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
async function readBody(req){
  const chunks=[];let total=0;
  for await(const part of req){
    total+=part.length;if(total>23*1024*1024)throw new Problem('Upload exceeds 16 MB.',413);
    chunks.push(part);
  }
  try{return JSON.parse(Buffer.concat(chunks).toString())}catch{throw new Problem('Invalid request.')}
}
export function createApp(){
  let active=0;
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    const json=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))};
    try{
      const host=req.headers.host,port=req.socket.localPort;
      if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)||req.headers.origin&&req.headers.origin!=='http://'+host)throw new Problem('Local requests only.',403);
      const url=new URL(req.url,'http://'+host);
      if(req.method==='GET'&&Object.hasOwn(assets,url.pathname)){
        const name=assets[url.pathname],data=await readFile(new URL('public/'+name,import.meta.url));
        res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+'; charset=utf-8'});res.end(data);return;
      }
      if(req.method==='GET'&&url.pathname==='/api/providers')return json(await catalog(url.searchParams.has('refresh')));
      if(req.method==='POST'&&url.pathname==='/api/run'){
        if(req.headers['content-type']?.split(';')[0]!=='application/json')throw new Problem('Expected JSON.',415);
        if(active>=9)throw new Problem('Too many running requests. Retry shortly.',429);
        active++;
        try{return json(await run(await readBody(req)))}finally{active--}
      }
      throw new Problem('Not found.',404);
    }catch(e){
      if(e instanceof Problem)json({error:e.message},e.status);
      else json({error:'Unexpected response. Try another model.'},500);
    }
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const port=Number(settings().PORT||4242);
  const url='http://127.0.0.1:'+port;
  const open=()=>{if(process.argv.includes('--open')&&process.platform==='win32')spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).unref()};
  createApp().on('error',e=>{if(e.code==='EADDRINUSE'){console.log('Port already in use. Opening '+url);open()}else{console.error('Could not start PolyGen:',e.code);process.exitCode=1}})
    .listen(port,'127.0.0.1',()=>{console.log('PolyGen is running at '+url+'\nKeep this window open. Press Ctrl+C to stop.');open()});
}
