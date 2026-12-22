import {request,bearer,tokens} from '../lib/http.js';
export async function list(p,key){
  const j=await request(p.base+'/v1/models?endpoint=chat&page_size=100',{headers:bearer(key),timeout:8500});
  return j.models.map(m=>({id:m.name}));
}
export async function run(p,key,{model,prompt,history=[]}){
  const j=await request(p.base+'/v2/chat',{headers:bearer(key),body:{model,messages:[...history,{role:'user',content:prompt}]}});
  const u=j.usage?.billed_units||j.usage?.tokens||{};
  return {text:j.message.content.map(t=>t.text).join('\n'),...tokens(u.input_tokens,u.output_tokens)};
}
