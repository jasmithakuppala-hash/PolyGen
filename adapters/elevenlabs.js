import {request,media,upload} from '../lib/http.js';
const auth=key=>({'xi-api-key':key});
export async function list(p,key){
  const models=await request(p.base+'/models',{headers:auth(key),timeout:8500});
  return [...models.filter(m=>m.can_do_text_to_speech).map(m=>({id:m.model_id})),{id:'scribe_v1'},{id:'scribe_v2'}];
}
export async function run(p,key,r){
  const headers=auth(key);
  if(r.task==='stt'){
    const form=upload(r);form.delete('model');form.append('model_id',r.model);
    const j=await request(p.base+'/speech-to-text',{headers,body:form});
    return {text:j.text,units:r.file.seconds,unit:'seconds'};
  }
  const voice=process.env.ELEVENLABS_VOICE_ID||'21m00Tcm4TlvDq8ikWAM';
  const res=await request(p.base+'/text-to-speech/'+voice,{headers,raw:true,body:{text:r.prompt,model_id:r.model}});
  return {media:await media(res,'audio/mpeg'),unit:'characters',units:r.prompt.length};
}
