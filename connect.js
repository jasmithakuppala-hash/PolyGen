import {randomBytes} from 'node:crypto';
const token=randomBytes(32).toString('hex');
import {createServer} from 'node:http';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {config} from './lib/catalog.js';
import {spawn} from 'node:child_process';
const host='127.0.0.1:4245',url='http://'+host;
const file=new URL('.env',import.meta.url);
const read=()=>readFileSync(existsSync(file)?file:new URL('.env.example',import.meta.url),'utf8');
const services=config.filter(p=>p.env).sort((a,b)=>['openrouter','cohere','huggingface','elevenlabs'].includes(b.id)-['openrouter','cohere','huggingface','elevenlabs'].includes(a.id));
const server=createServer(async(req,res)=>{
  const end=(status,body)=>{res.writeHead(status);res.end(body)};
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  if(req.headers.host!==host||req.url!=='/')return end(403,'Local setup only');
  try{
    if(req.method==='POST'){
      if((req.headers.origin&&req.headers.origin!=='null'&&req.headers.origin!==url)||req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded')return end(403,'Invalid origin');
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>8192)return end(413,'Too large')}
      const params=new URLSearchParams(body);
      if(params.get('nonce')!==token)return end(403,'Reload this form before submitting.');
      let text=read();const prev=parseEnv(text);
      for(const {env} of services){
        const value=params.get(env)?.trim();
        if(!value||prev[env]||process.env[env])continue;
        if(!/^[a-zA-Z0-9._:+/-]{12,1024}$/.test(value))return end(400,'Invalid key format. Return and paste only the key.');
        const pattern=new RegExp('^'+env+'=.*$','m');
        text=pattern.test(text)?text.replace(pattern,env+'='+value):text+'\n'+env+'='+value+'\n';
      }
      writeFileSync(file,text,{mode:0o600});
      res.writeHead(303,{Location:'/'});return res.end();
    }
    if(req.method!=='GET')return end(405,'Unsupported');
    const saved=parseEnv(read());
    end(200,'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PolyGen | Connect providers</title><style>body{font:15px Segoe UI,sans-serif;max-width:720px;margin:30px auto;padding:20px;color:#26243b;background:#f7f7fb}form{background:white;border:1px solid #e6e4f2;padding:20px;border-radius:18px}label{display:flex;gap:12px;align-items:center;padding:9px 0;flex-wrap:wrap}b{width:140px}input{flex:1;min-width:140px;border:1px solid #ccc8da;border-radius:8px;padding:12px}a{color:#6444e9}strong{color:#168063}button{border:0;background:#6444e9;color:white;border-radius:10px;padding:13px 20px;font-size:15px;margin-top:18px}p{line-height:1.6}</style><h1>Connect providers</h1><p>Paste keys only for the accounts you want to add. Saved keys stay hidden. After saving, refresh Providers in PolyGen.</p><form method="post" action="/" autocomplete="off"><input type="hidden" name="nonce" value="'+token+'">'+services.map(p=>'<label><b>'+p.name+'</b>'+(saved[p.env]||process.env[p.env]?'<strong>Saved</strong>':'<input aria-label="'+p.name+' key" type="password" autocomplete="new-password" placeholder="'+p.env+'" name="'+p.env+'"><a target="_blank" rel="noreferrer" href="'+p.link+'">Get key ↗</a>')+'</label>').join('')+'<button>Save keys locally</button></form><p>This setup server closes automatically in 15 minutes. Close its command window when finished.</p></html>');
  }catch{end(500,'Could not save. Check file permissions.')}
});
server.listen(4245,'127.0.0.1',()=>{
  console.log('Private setup at '+url+' for 15 minutes. Close this window when finished.');
  if(process.platform==='win32'&&!process.argv.includes('--test'))spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).unref();
  setTimeout(()=>server.close(),900000).unref();
});
