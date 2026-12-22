import {request,bearer,media} from '../lib/http.js';
import * as compatible from './compatible.js';
export async function list(p,key){
  const results=await Promise.allSettled([
    compatible.list(p,key),
    request('https://huggingface.co/api/models?inference_provider=hf-inference&pipeline_tag=text-to-image&limit=20',{headers:bearer(key),timeout:8500})
  ]);
  if(results.every(x=>x.status==='rejected'))throw results[0].reason;
  return [...(results[0].value||[]).map(m=>({...m,kind:'chat'})),...(results[1].value||[]).map(m=>({id:m.id,kind:'draw'}))];
}
export async function run(p,key,r){
  if(r.task!=='draw')return compatible.run(p,key,r);
  const res=await request('https://router.huggingface.co/hf-inference/models/'+r.model,
    {headers:bearer(key),body:{inputs:r.prompt},raw:true,timeout:120000});
  return {media:await media(res,'image/png'),units:1,unit:'image'};
}
