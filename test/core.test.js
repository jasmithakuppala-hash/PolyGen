import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {config,modelsFor,adapter} from '../lib/catalog.js';
import {clean,execute,costFor} from '../lib/engine.js';
import {request,wav,Problem} from '../lib/http.js';
import {createApp} from '../server.js';
import '../public/summary.js';
import '../public/studio.js';
const {fits,extract,count}=globalThis.WordControl;
const source=Array.from({length:95},(_,i)=>'The city team measured rainfall at station '+i+' on Monday.').join(' ');
const json=j=>new Response(JSON.stringify(j),{headers:{'Content-Type':'application/json'}});
const sample=readFileSync(new URL('../public/app.js',import.meta.url),'utf8').match(/const sample='([^']+)'/)[1];
test('all twelve external providers and local Ollama implement the interface',async()=>{
 assert.equal(config.filter(p=>p.env).length,12);
 for(const p of config){
  const api=await adapter(p);assert.equal(typeof api.run,'function');
  if(p.id!=='ollama')assert.ok(modelsFor(p,p.defaults.map(id=>({id}))).length);
 }
});
test('routing rejects non-chat models and separates media tasks',()=>{
 const provider=id=>config.find(p=>p.id===id);
 const groq=modelsFor(provider('groq'),[{id:'whisper-large-v3'},{id:'llama-3.3-70b-versatile'},{id:'llama-guard-3'}]);
 assert.equal(groq.length,2);assert.deepEqual(groq.find(m=>m.id.includes('whisper')).tasks,['stt']);
 const g=modelsFor(provider('gemini'),[{id:'gemini-2.5-flash'},{id:'gemini-2.5-flash-image'},{id:'gemini-2.5-flash-preview-tts'},{id:'veo-3.1-fast-generate-preview'}]);
 assert.equal(g.length,4);assert.equal(g.filter(m=>m.tasks.includes('clip')).length,1);
 assert.equal(g.filter(m=>m.tasks.includes('film')).length,1);
});
test('all local summarizers meet the word target across 25–500',()=>{
 for(const model of ['Lead','Word frequency','TextRank'])for(const n of [25,26,50,75,100,101,250,333,499,500]){
   const out=extract(source,n,model);
   assert.ok(fits(out,n),model+' '+count(out)+' for '+n);
 }
});
test('story demo produces three real, bounded summaries',async()=>{
 const results=await Promise.all(Studio.provider.models.filter(m=>m.tasks.includes('summary')).map(m=>Studio.run({model:m.id,prompt:sample,target:75,task:'summary'})));
 assert.equal(results.length,3);assert.ok(results.every(r=>fits(r.text,75)&&r.units===count(sample)));
 assert.ok(new Set(results.map(r=>r.text)).size>1);
});
test('infeasibly short sources are never padded with invented words',async()=>{
 await assert.rejects(Studio.run({task:'summary',target:100,prompt:'Very short.',model:'Lead'}),/Lower the word target/);
});
test('duration, word count, revision calls and price accumulate',async()=>{
 const r=clean({provider:'groq',model:'test',task:'summary',target:100,prompt:source});let n=0;
 const out=await execute(r,{rate:[1,2]},async()=>({text:'word '.repeat(++n===1?60:101),unit:'tokens',input:200,output:100,units:300}));
 assert.equal(out.words,101);assert.equal(out.units,600);assert.equal(out.calls,2);assert.equal(out.cost,.0008);assert.ok(out.ms>=0);
});
test('wrong lengths after revision fall back to bounded extraction',async()=>{
 const result=await execute(clean({task:'summary',prompt:source,target:25}),{},async()=>({text:'word '.repeat(100)}));
 assert.ok(fits(result.text,25));assert.match(result.note,/extraction/);
});
test('bad limits, missing media, invalid MIME and unsolicited media rejected',()=>{
 for(const item of [{target:24,prompt:'Hello'},{target:501,prompt:'Hello'},{task:'stt'},{task:'clip',file:{mime:'image/png',data:'aA=='}},{task:'chat',prompt:'Hi',file:{}}])
   assert.throws(()=>clean(item),Problem);
 assert.equal(clean({task:'qa',prompt:'Hi'}).target,100);
});
test('mapped provider errors never include raw key material',async t=>{
 for(const status of [401,402,429,504,503]){
   const stub=t.mock.method(globalThis,'fetch',async()=>new Response('secret-test-marker',{status}));
   await assert.rejects(request('https://example.invalid/'),e=>e instanceof Problem&&!e.message.includes('secret-test-marker'));
   stub.mock.restore();
 }
});
test('Groq / OpenAI compatible, Anthropic, Gemini and Cohere normalize real schema fixtures',async t=>{
 const fixtures={
   groq:{choices:[{message:{content:'ok'}}],usage:{prompt_tokens:5,completion_tokens:2}},
   anthropic:{content:[{type:'text',text:'ok'}],usage:{input_tokens:5,output_tokens:2}},
   gemini:{candidates:[{content:{parts:[{text:'ok'}]}}],usageMetadata:{promptTokenCount:5,candidatesTokenCount:2}},
   cohere:{message:{content:[{text:'ok'}]},usage:{billed_units:{input_tokens:5,output_tokens:2}}}
 };
 for(const [id,response] of Object.entries(fixtures)){
  const p=config.find(x=>x.id===id),api=await adapter(p);
  const stub=t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.ok(!url.includes('private-test-value'));assert.ok(JSON.stringify(options.headers).includes('private-test-value'));
    return json(response);
  });
  const out=await api.run(p,'private-test-value',{task:'chat',model:p.defaults[0],prompt:'hello'});
  assert.equal(out.text,'ok');assert.equal(out.units,7);stub.mock.restore();
 }
});
test('audio transcription uses multipart and speech returns a media data URI',async t=>{
 const p=config.find(x=>x.id==='openai'),api=await adapter(p);
 t.mock.method(globalThis,'fetch',async(url,options)=>{
   if(url.endsWith('/transcriptions')){
     assert.equal(options.body.get('model'),'whisper-1');assert.equal(options.body.get('file').name,'audio.wav');
     return json({text:'hello',duration:5});
   }
   return new Response('test',{headers:{'content-type':'audio/mpeg'}});
 });
 const transcript=await api.run(p,'synthetic',{task:'stt',model:'whisper-1',file:{mime:'audio/wav',data:'AQID',name:'audio.wav'}});
 assert.equal(transcript.text,'hello');assert.equal(transcript.units,5);
 const voice=await api.run(p,'synthetic',{task:'tts',model:'tts-1',prompt:'hi'});
 assert.match(voice.media,/^data:audio\/mpeg/);
 assert.equal(Buffer.from(wav('AQID').split(',')[1],'base64').subarray(0,4).toString(),'RIFF');
});
test('Gemini receives video bytes and image output is normalized',async t=>{
 const p=config.find(x=>x.id==='gemini'),api=await adapter(p);
 t.mock.method(globalThis,'fetch',async(url,options)=>{
    const parts=JSON.parse(options.body).contents[0].parts;
    if(parts[0].inlineData){assert.equal(parts[0].inlineData.mimeType,'video/mp4');return json({candidates:[{content:{parts:[{text:'Clip summary'}]}}]})}
    return json({candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:'AQID'}}]}}]});
 });
 const clip=await api.run(p,'synthetic',{task:'clip',model:'model',prompt:'summary',file:{mime:'video/mp4',data:'AQID'}});
 assert.equal(clip.text,'Clip summary');
 const img=await api.run(p,'synthetic',{task:'draw',model:'model',prompt:'image'});
 assert.equal(img.media,'data:image/png;base64,AQID');
});
test('scene planner responds to prompt and produces a repeatable scene',()=>{
 const input='Rain over a city skyline at night';
 assert.equal(Studio.plan(input).palette,'night');assert.equal(Studio.plan(input).world,'city');assert.equal(Studio.plan(input).rain,true);
 assert.deepEqual(Studio.plan(input),Studio.plan(input));assert.equal(Studio.plan('Space station').world,'space');
});
test('unknown pricing is never reported as zero',()=>{
 assert.equal(costFor({unit:'tokens',units:2},{}),null);assert.equal(costFor({unit:'tokens',units:10,cost:0},{}),0);
});
test('WebM exporter writes a five-second segment and a VP8 track',async()=>{
 const frames=Array.from({length:80},(_,i)=>({key:true,time:Math.round(i*62.5),data:new Uint8Array([1,2,3])}));
 const clip=Studio.webm(frames,960,540,16);
 assert.equal(clip.type,'video/webm');
 const data=Buffer.from(await clip.arrayBuffer());
 assert.equal(data.readUInt32BE(0),0x1a45dfa3);
 assert.ok(data.includes(Buffer.from('V_VP8')));
 const duration=data.indexOf(Buffer.from([0x44,0x89,0x10,0,0,8]));
 assert.ok(duration>0);assert.equal(data.readDoubleBE(duration+6),5000);
});
test('vector parser rejects code and ignores shape markup',()=>{
 assert.throws(()=>Studio.vectorPlan('<script>abc()</script>'),/invalid scene/);
 assert.throws(()=>Studio.vectorPlan(JSON.stringify({layers:[{shapes:[['circle','url(data:text/html,invalid)',3,4,5]]}]})),/No usable shapes/);
});
test('browser speech and AI scene routes are handled outside the private API key layer',async()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.match(source,/Studio\.render\(design\.text,video,true\)/);
 assert.ok(!source.includes('process.env'));
 assert.ok(!source.includes('Authorization:'));
});
test('HTTP portal serves assets, denies private paths, rejects foreign origins and no-key runs',async t=>{
 for(const p of config)if(p.env)process.env[p.env]='';
 const s=createApp();
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));t.after(()=>s.close());
 const url='http://127.0.0.1:'+s.address().port;
 for(const route of ['/','/app.js','/style.css','/studio.js','/summary.js','/mark.svg']){
   const res=await fetch(url+route);assert.equal(res.status,200);assert.ok((await res.text()).length>100);
 }
 for(const route of ['/.env','/.git/config','/server.js','/public/../.env','/.env.example'])assert.equal((await fetch(url+route)).status,404);
 const info=await (await fetch(url+'/api/providers')).json();
 assert.equal(info.filter(p=>p.env).length,12);assert.ok(!info.some(p=>p.env&&p.ready));
 assert.ok(info.every(p=>!Object.hasOwn(p,'key')));
 const send=origin=>fetch(url+'/api/run',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({provider:'groq',task:'chat',model:'test',prompt:'Hi'})});
 assert.equal((await send('https://untrusted.invalid')).status,403);assert.equal((await send(url)).status,401);
});
