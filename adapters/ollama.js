import {request,tokens} from '../lib/http.js';
export async function list(p){
  const j=await request(p.base+'/api/tags',{timeout:1800});
  return j.models.filter(m=>!m.name.includes('cloud')&&!m.name.includes('embed')).map(m=>({id:m.name}));
}
export async function run(p,key,{model,prompt,history=[]}){
  const j=await request(p.base+'/api/chat',{body:{model,stream:false,messages:[...history,{role:'user',content:prompt}]},timeout:100000});
  return {text:j.message.content,...tokens(j.prompt_eval_count,j.eval_count),cost:0};
}
