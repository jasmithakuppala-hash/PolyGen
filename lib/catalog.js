import {readFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {Problem} from './http.js';

export function settings(){
  let file={};try{file=parseEnv(readFileSync(new URL('../.env',import.meta.url),'utf8').replace(/^\uFEFF/,''))}catch{}
  return {...file,...process.env};
}
export const textTasks=['summary','chat','qa','translate','code'];
const text=textTasks,vision=[...text,'vision'],multi=[...vision,'clip','stt'];
const compatible='compatible';
const provider=(id,name,env,base,link,defaults,classify,adapter=compatible)=>({id,name,env,base,link,defaults,classify,adapter});
const skip=/embed|moderation|realtime|search-preview|transcribe|tts|audio|guard|safety|rerank|whisper|ocr|voxtral|computer-use|image|dall-e|codex|instruct|deep-research|sora|speech|omni-moderation|batch|translate|gpt-.*-pro/;
const simple=id=>skip.test(id)?[]:text;
const providers=[
 provider('groq','Groq','GROQ_API_KEY','https://api.groq.com/openai/v1','https://console.groq.com/keys',
 ['qwen/qwen3.8-27b','openai/gpt-oss-120b','openai/gpt-oss-20b','whisper-large-v3-turbo','whisper-large-v3'],
 id=>/whisper/.test(id)?['stt']:/llama-4-|qwen3\.8-27b|muse-spark|vision/.test(id)?vision:/orpheus|playai|canopy|prompt-guard|allam-2-7b/.test(id)?[]:simple(id)),
 provider('gemini','Google Gemini','GEMINI_API_KEY','https://generativelanguage.googleapis.com/v1beta','https://aistudio.google.com/apikey',
 ['gemini-3.1-flash-lite','gemini-3-flash-preview','gemini-3.1-flash-tts-preview','gemini-3.1-flash-image-preview','veo-3.1-fast-generate-preview'],
 id=>/^veo-.*generate/.test(id)?['film']:/^imagen-.*generate|^gemini-.*image|^gemini-nano-banana/.test(id)?['draw']:/^gemini-.*tts/.test(id)?['tts']:/transcribe/.test(id)?['stt']:
 /^gemini-/.test(id)&&!/live|audio|embedding|robotic|computer-use|research|custom|agent|experimental-tools|exp-1206/.test(id)?multi:[],'gemini'),
 provider('openai','OpenAI','OPENAI_API_KEY','https://api.openai.com/v1','https://platform.openai.com/api-keys',
 ['gpt-4.1-mini','gpt-5-mini','gpt-4o-mini-transcribe','whisper-1','gpt-4o-mini-tts','gpt-image-2'],
 id=>/^gpt-image-/.test(id)?['draw']:/^(tts-|gpt-4o-mini-tts)/.test(id)?['tts']:/whisper-1|transcribe(?!-diarize)/.test(id)?['stt']:
 skip.test(id)?[]:/^gpt-(4o|4\.1|5)|^o[34]/.test(id)?vision:/^gpt-(3\.5-turbo|4)|^o1/.test(id)?text:[]),
 provider('anthropic','Anthropic','ANTHROPIC_API_KEY','https://api.anthropic.com/v1','https://platform.claude.com/settings/keys',
 ['claude-sonnet-4-6','claude-haiku-4-5'],id=>id.startsWith('claude-')?vision:[],'anthropic'),
 provider('xai','xAI','XAI_API_KEY','https://api.x.ai/v1','https://console.x.ai/',
 ['grok-4-1-fast-non-reasoning','grok-imagine-image'],id=>id.includes('image')?['draw']:/video|audio/.test(id)?[]:/vision|grok-4/.test(id)?vision:simple(id)),
 provider('mistral','Mistral','MISTRAL_API_KEY','https://api.mistral.ai/v1','https://console.mistral.ai/api-keys',
 ['mistral-small-latest','mistral-large-latest','pixtral-large-latest'],(id,m)=>m.capabilities?.completion_chat===false?[]:m.capabilities?.vision||id.includes('pixtral')?vision:simple(id)),
 provider('cohere','Cohere','COHERE_API_KEY','https://api.cohere.com','https://dashboard.cohere.com/api-keys',
 ['command-a-03-2025','command-r-plus-08-2024'],simple,'cohere'),
 provider('deepseek','DeepSeek','DEEPSEEK_API_KEY','https://api.deepseek.com','https://platform.deepseek.com/api_keys',
 ['deepseek-chat','deepseek-reasoner'],simple),
 provider('openrouter','OpenRouter','OPENROUTER_API_KEY','https://openrouter.ai/api/v1','https://openrouter.ai/settings/keys',
 ['openrouter/free'],(id,m)=>m.architecture?.output_modalities&&!m.architecture.output_modalities.includes('text')?[]:
 m.architecture?.input_modalities?.includes('image')?vision:simple(id)),
 provider('huggingface','Hugging Face','HF_TOKEN','https://router.huggingface.co/v1','https://huggingface.co/settings/tokens',
 ['Qwen/Qwen2.5-72B-Instruct','black-forest-labs/FLUX.1-schnell'],(id,m)=>m.kind==='draw'||/flux\.|stable-diffusion/.test(id)?['draw']:text,'huggingface'),
 provider('elevenlabs','ElevenLabs','ELEVENLABS_API_KEY','https://api.elevenlabs.io/v1','https://elevenlabs.io/app/developers/api-keys',
 ['eleven_multilingual_v2','eleven_flash_v2_5','scribe_v1'],id=>id.startsWith('scribe')?['stt']:['tts'],'elevenlabs'),
 provider('runway','Runway','RUNWAYML_API_SECRET','https://api.dev.runwayml.com/v1','https://dev.runwayml.com/',
 ['gen4.5'],()=>['film'],'runway'),
 provider('ollama','Ollama',null,'http://127.0.0.1:11434','https://ollama.com/',[],simple,'ollama')
];
// Indicative USD / million tokens. Override in .env with RATES_JSON.
const prices={'llama-3.1-8b-instant':[.05,.08],'llama-3.3-70b-versatile':[.59,.79],'openai/gpt-oss-120b':[.33,.71],
 'gemini-3.1-flash-lite':[.25,1.50],'qwen/qwen3.8-27b':[.80,4],'gemini-3.1-flash-tts-preview':[1,20],
 'openai/gpt-oss-20b':[.075,.30],'gemini-2.5-flash':[.30,2.50],'gemini-2.5-flash-lite':[.10,.40],
 'gpt-4.1-mini':[.40,1.60],'gpt-5-mini':[.25,2],'claude-sonnet-4-6':[3,15],'claude-haiku-4-5':[1,5],
 'deepseek-chat':[.28,.42],'deepseek-reasoner':[.28,.42]};
export function modelsFor(p,raw){
  let rates={};try{rates=JSON.parse(settings().RATES_JSON||'{}')}catch{}
  return raw.flatMap(m=>{
    const id=m.id;if(!id||!/^[\w./:+-]+$/.test(id)||id.includes('..'))return [];
    const tasks=p.classify(id.toLowerCase(),m);
    const rate=rates[id]||((p.id==='ollama'||id.endsWith(':free')||id==='openrouter/free')?[0,0]:
      m.pricing?.prompt!=null&&m.pricing?.completion!=null&&Number(m.pricing.prompt)>=0?[m.pricing.prompt*1e6,m.pricing.completion*1e6]:prices[id]);
    return tasks.length?[{id,tasks,rate}]:[];
  }).sort((a,b)=>{
    const rank=m=>m.id==='openrouter/free'?-5:m.id.endsWith(':free')?-4:p.defaults.includes(m.id)?p.defaults.indexOf(m.id):100;
    return rank(a)-rank(b)||a.id.localeCompare(b.id)
  });
}
export const adapter=p=>import('../adapters/'+p.adapter+'.js');
const cache=new Map();
export const config=providers;
export function block(id,reason){
  const entry=cache.get(id);
  if(entry)entry.value={...entry.value,ready:false,note:reason};
}
export async function describe(p,refresh=false){
  const env=settings(),key=p.env?env[p.env]?.trim():'local';
  const prev=cache.get(p.id);
  if(!refresh&&prev?.key===key&&Date.now()-prev?.at<300000)return prev.value;
  if(!p.env&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(env.OLLAMA_HOST))p.base=env.OLLAMA_HOST;
  let ready=!!key,note=ready?'Curated models':'Not configured',source='curated',raw=p.defaults.map(id=>({id}));
  const api=await adapter(p);
  if(ready&&api.list)try{
    const results=await api.list(p,key);
    if(!results?.length)throw new Problem('No models available.',404);
    raw=results;source='live';note='Models from API';
  }catch(err){
    if(!p.env||[401,402].includes(err.status)){ready=false;note=p.env?err.message:'Not configured · start Ollama';}
    else note='Model list unavailable · using saved choices';
  }
  const models=modelsFor(p,raw);
  if(!models.length)ready=false;
  const value={id:p.id,name:p.name,env:p.env,link:p.link,ready,note,source,models};
  cache.set(p.id,{at:Date.now(),key,value});
  return value;
}
export const catalog=refresh=>Promise.all(providers.map(p=>describe(p,refresh)));
