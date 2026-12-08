export function rows(ps,count,w,gap,r={}) {
 if(!ps.length||w<=0)return [];
 const ratio=p=>Math.max(.1,p.ratio||r[p.image]||1.5), n=ps.length, target=w/(count*1.5), cost=Array(n+1).fill(Infinity), next=[];
 cost[n]=0;
 for(let i=n-1;i>=0;i--)for(let k=1;k<=Math.min(count+1,n-i);k++){
 if(k>1&&ps[i+k-1].rowBreak)break;
 const h=(w-gap*(k-1))/ps.slice(i,i+k).reduce((s,p)=>s+ratio(p),0);
 if(h<=0)continue;
 const c=Math.log(h/target)**2+.12*(k-count)**2+(i+k===n&&k===1&&n>1?1:0)+cost[i+k];
 if(c<cost[i]){cost[i]=c;next[i]=k}
 }
 const out=[];for(let i=0;i<n;){const k=next[i]||1,row=ps.slice(i,i+k),h=(w-gap*(k-1))/row.reduce((s,p)=>s+ratio(p),0);out.push(row.map((p,j)=>({p,i:i+j,w:h*ratio(p),h})));i+=k}return out;
}