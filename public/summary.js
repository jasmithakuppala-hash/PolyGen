(function(root){
  const words=s=>String(s||'').trim().split(/\s+/u).filter(Boolean);
  const count=s=>words(s).length;
  const fits=(s,n)=>count(s)>=Math.ceil(n*0.9)&&count(s)<=Math.floor(n*1.1);
  const stop=new Set('the with from and that this have are was had their were for but into you they has not than can been its our'.split(' '));
  // Three local extractive models. Rank sentences, then restore document order.
  function extract(source,target,model='TextRank'){
    const sentences=(source.match(/[^.!?。\n]+(?:[.!?。]+|$|\n)/gu)||[source]).map(s=>s.trim()).filter(Boolean);
    const rows=sentences.map((s,i)=>({s,i,terms:new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(t=>t.length>2&&!stop.has(t))),score:0}));
    const freq=new Map();
    for(const r of rows)for(const term of r.terms)freq.set(term,(freq.get(term)||0)+1);
    if(model==='TextRank'&&rows.length<350){
      const edges=rows.map(a=>rows.map(b=>{
        if(a===b)return 0;
        let n=0;for(const t of a.terms)if(b.terms.has(t))n++;
        return n/Math.sqrt((1+a.terms.size)*(1+b.terms.size));
      }));
      const totals=edges.map(row=>row.reduce((a,b)=>a+b,0)||1);
      let scores=rows.map(()=>1);
      for(let step=0;step<10;step++)scores=rows.map((r,i)=>0.15+0.85*edges[i].reduce((sum,v,j)=>sum+v*scores[j]/totals[j],0));
      rows.forEach((r,i)=>r.score=scores[i]);
    }else if(model!=='Lead'){
      for(const r of rows)r.score=[...r.terms].reduce((a,t)=>a+freq.get(t),0)/Math.sqrt(1+r.terms.size);
    }
    const selected=[];let taken=0;
    for(const r of rows.sort((a,b)=>b.score-a.score||a.i-b.i)){
      const len=count(r.s);
      if(taken+len<=Math.floor(target*1.1)){selected.push(r);taken+=len}
      if(taken>=target)break;
    }
    if(taken<Math.ceil(target*.9)){
      for(const r of rows){
        if(selected.includes(r))continue;
        const part=words(r.s).slice(0,target-taken);
        selected.push({...r,s:part.join(' ')+(part.length<count(r.s)?'…':'')});
        taken+=part.length;if(taken>=target)break;
      }
    }
    return selected.sort((a,b)=>a.i-b.i).map(r=>r.s).join(' ');
  }
  root.WordControl={count,words,fits,extract};
})(globalThis);
