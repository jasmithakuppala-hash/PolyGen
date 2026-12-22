import {request,bearer,wait,media,Problem} from '../lib/http.js';
export async function run(p,key,{model,prompt}){
  const headers={...bearer(key),'X-Runway-Version':'2024-11-06'};
  const j=await request(p.base+'/text_to_video',{headers,body:{model,promptText:prompt,ratio:'1280:720',duration:5}});
  for(let i=0;i<60;i++){
    await wait(5000);
    const status=await request(p.base+'/tasks/'+j.id,{headers,timeout:15000});
    if(status.status==='SUCCEEDED'){
      const url=status.output?.[0];
      if(!url?.startsWith('https://'))throw new Problem('No video was returned.');
      return {media:await media(await request(url,{raw:true}),'video/mp4'),units:5,unit:'seconds'};
    }
    if(['FAILED','CANCELLED'].includes(status.status))throw new Problem('Generation failed or was cancelled.',502);
  }
  throw new Problem('Video generation exceeded five minutes. Check your account before retrying.',504);
}
