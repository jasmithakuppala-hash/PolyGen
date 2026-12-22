import {request,media,tokens,dataUri,Problem,wav,wait} from '../lib/http.js';
const auth=key=>({'x-goog-api-key':key});
export async function list(p,key){
  const j=await request(p.base+'/models?pageSize=1000',{headers:auth(key),timeout:8500});
  return j.models.filter(m=>m.supportedGenerationMethods?.some(x=>['generateContent','predictLongRunning','predict'].includes(x)))
    .map(m=>({id:m.name.replace('models/','')}));
}
async function video(base,headers,model,prompt){
  const job=await request(base+'/models/'+model+':predictLongRunning',{headers,body:{instances:[{prompt}],parameters:{aspectRatio:'16:9',durationSeconds:8}}});
  for(let n=0;n<60;n++){
    await wait(5000);
    const op=await request(base+'/'+job.name,{headers,timeout:15000});
    if(op.error)throw new Problem('Video job failed. Check model access and prompt.',502);
    if(!op.done)continue;
    const uri=op.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
    if(!uri||new URL(uri).origin!==new URL(base).origin)throw new Problem('No downloadable clip returned.',502);
    // Keep Google credentials on the original host only.
    const res=await fetch(uri,{headers,redirect:'manual',signal:AbortSignal.timeout(60000)});
    const url=res.headers.get('location');
    const clip=res.status>=300&&res.status<400&&url?.startsWith('https://')?await request(url,{raw:true}):res;
    if(!clip.ok)throw new Problem('Could not retrieve the generated clip.',502);
    return {media:await media(clip,'video/mp4'),unit:'seconds',units:8};
  }
  throw new Problem('Video generation exceeded five minutes. Check the provider before retrying.',504);
}
export async function run(p,key,r){
  const {task,prompt,file,model,history=[]}=r,headers=auth(key);
  if(task==='film')return video(p.base,headers,model,prompt);
  if(model.startsWith('imagen-')){
    const j=await request(p.base+'/models/'+model+':predict',{headers,body:{instances:[{prompt}],parameters:{sampleCount:1}},timeout:120000});
    const img=j.predictions?.[0];
    if(!img?.bytesBase64Encoded)throw new Problem('No image was returned.');
    return {media:dataUri(img.mimeType||'image/png',img.bytesBase64Encoded),unit:'image',units:1};
  }
  const parts=[];
  if(file)parts.push({inlineData:{mimeType:file.mime,data:file.data}});
  parts.push({text:task==='tts'?'Read this aloud exactly as written:\n'+prompt:prompt});
  const contents=history.map(m=>({role:m.role==='user'?'user':'model',parts:[{text:m.content}]}));
  contents.push({role:'user',parts});
  const body={contents};
  if(task==='tts')body.generationConfig={responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:'Kore'}}}};
  if(task==='draw')body.generationConfig={responseModalities:['TEXT','IMAGE']};
  const j=await request(p.base+'/models/'+model+':generateContent',{headers,body,timeout:120000});
  const output=j.candidates?.[0]?.content?.parts?.filter(t=>!t.thought)||[];
  const blob=output.find(t=>t.inlineData)?.inlineData;
  if(['draw','tts'].includes(task)&&!blob)throw new Problem('No media returned. Check model access and prompt.',422);
  const usage=j.usageMetadata||{};
  return {text:output.map(v=>v.text).filter(Boolean).join('\n'),
    media:blob?(task==='tts'?wav(blob.data):dataUri(blob.mimeType,blob.data)):undefined,
    ...tokens(usage.promptTokenCount,(usage.candidatesTokenCount||0)+(usage.thoughtsTokenCount||0))};
}
