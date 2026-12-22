import {bearer,request,upload,media,tokens,dataUri,Problem} from '../lib/http.js';
export async function list(p,key){
  const {data}=await request(p.base+'/models',{headers:bearer(key),timeout:8500});
  return data.filter(m=>m.active!==false).map(m=>({...m,id:m.id}));
}
export async function run(p,key,r){
  const {model,task,prompt,file,history=[]}=r,headers=bearer(key);
  if(task==='stt'){
    const form=upload(r);
    if(model.startsWith('whisper'))form.append('response_format','verbose_json');
    const result=await request(p.base+'/audio/transcriptions',{headers,body:form});
    return {text:result.text,unit:'seconds',units:result.duration??file.seconds};
  }
  if(task==='tts'){
    const response=await request(p.base+'/audio/speech',{headers,body:{model,input:prompt,voice:'alloy',response_format:'mp3'},raw:true});
    return {media:await media(response,'audio/mpeg'),units:prompt.length,unit:'characters'};
  }
  if(task==='draw'){
    const result=await request(p.base+'/images/generations',{headers,timeout:150000,
      body:{model,prompt,n:1,...(p.id==='xai'?{response_format:'b64_json'}:{size:'1024x1024',quality:'low'})}});
    const img=result.data?.[0];
    if(!img?.b64_json)throw new Problem('No image was returned. Try changing the prompt.',422);
    return {media:dataUri(p.id==='xai'?'image/jpeg':'image/png',img.b64_json),unit:'image',units:1};
  }
  const content=file?[{type:'text',text:prompt},{type:'image_url',image_url:{url:dataUri(file.mime,file.data)}}]:prompt;
  const body={model,messages:[...history,{role:'user',content}]};
  const result=await request(p.base+'/chat/completions',{headers,body});
  return {text:result.choices?.[0]?.message?.content,...tokens(result.usage?.prompt_tokens,result.usage?.completion_tokens),
    ...(result.usage?.cost!=null?{cost:result.usage.cost}:{})};
}
