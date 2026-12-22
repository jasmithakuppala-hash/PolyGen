import {request,tokens} from '../lib/http.js';
const auth=key=>({'x-api-key':key,'anthropic-version':'2023-06-01'});
export async function list(p,key){
  return (await request(p.base+'/models?limit=100',{headers:auth(key),timeout:8500})).data;
}
export async function run(p,key,{model,prompt,file,history=[]}){
  const content=file?[{type:'image',source:{type:'base64',media_type:file.mime,data:file.data}},{type:'text',text:prompt}]:prompt;
  const j=await request(p.base+'/messages',{headers:auth(key),body:{model,max_tokens:4096,messages:[...history,{role:'user',content}]}});
  return {text:j.content.filter(x=>x.type==='text').map(x=>x.text).join('\n'),...tokens(j.usage.input_tokens,j.usage.output_tokens)};
}
