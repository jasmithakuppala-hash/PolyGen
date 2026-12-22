export class Problem extends Error {
  constructor(message,status=400){super(message);this.status=status}
}
// Never relay untrusted upstream error bodies, headers or URLs to the client.
export async function request(url,{headers={},body,timeout=65000,raw=false,method}={}){
  const form=body instanceof FormData;
  const opts={method:method||(body?'POST':'GET'),signal:AbortSignal.timeout(timeout),
    headers:{...(body&&!form?{'Content-Type':'application/json'}:{}),...headers},
    body:form?body:JSON.stringify(body)};
  try{
    const res=await fetch(url,opts);
    if(!res.ok){
      const msg=await res.text();
      const quota=/insufficient_quota|insufficient (funds|balance|credits)|credit balance|billing_hard_limit|exceeded your current quota|resource_exhausted.*limit: 0/i.test(msg);
      if(res.status===402||quota) throw new Problem('Not configured · check credits or account quota.',402);
      if(res.status===401||res.status===403||/api_key_invalid/i.test(msg)) throw new Problem('Not configured · check key or model access.',401);
      if(res.status===429)throw new Problem('Rate limit reached. Wait a minute or choose another model.',429);
      if(res.status===404)throw new Problem('Model unavailable. Refresh providers or choose another model.',404);
      if(res.status===413)throw new Problem('Upload too large for this model.',413);
      if(res.status===408||res.status===504)throw new Problem('Provider timed out. Retry with a shorter input.',504);
      throw new Problem('Provider rejected this request ('+res.status+'). Check input format and model support.',502);
    }
    if(raw)return res;
    return await res.json();
  }catch(e){
    if(e instanceof Problem)throw e;
    if(opts.signal.aborted||e.cause?.code==='ETIMEDOUT') throw new Problem('Provider timed out. Try a different model.',504);
    throw new Problem('Provider unreachable. Check the connection and retry.',503);
  }
}
export const bearer=key=>({Authorization:'Bearer '+key});
export const dataUri=(mime,data)=>'data:'+mime+';base64,'+data;
export async function media(res,mime){
  const bytes=Buffer.from(await res.arrayBuffer());
  if(bytes.length>45*1024*1024)throw new Problem('Media exceeds the 45 MB preview limit.');
  return dataUri(res.headers.get('content-type')?.split(';')[0].match(/^(audio|video|image)\/[a-z0-9.+-]+$/i)?.[0]||mime,bytes.toString('base64'))
}
export function upload({file,model}){
  const form=new FormData();
  form.append('file',new Blob([Buffer.from(file.data,'base64')],{type:file.mime}),file.name);
  form.append('model',model);
  return form;
}
export function wav(pcm){
  const data=Buffer.from(pcm,'base64'), h=Buffer.alloc(44);
  h.write('RIFF');h.writeUInt32LE(data.length+36,4);h.write('WAVEfmt ',8);
  h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);
  h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);
  h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(data.length,40);
  return dataUri('audio/wav',Buffer.concat([h,data]).toString('base64'));
}
export const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export const tokens=(input=0,output=0)=>({input,output,units:input+output,unit:'tokens'});
