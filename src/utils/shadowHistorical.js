// Browser-local port of the shadow-hedge-v1 candidate. No network or storage.
const cutoff = '20261209100050401';
const zeros = () => Array(10).fill(0);
const sum = a => a.reduce((s,x)=>s+x,0);
const smooth = (a,prior=Array(10).fill(.1), k=10) => a.map((x,i)=>(x+k*prior[i])/(sum(a)+k));
const pick = p => [sum(p.slice(5))>.5+1e-12, p.indexOf(Math.max(...p))];

export function screenHistoricalRows(rows) {
  if (!Array.isArray(rows) || rows.length !== 2346) throw Error('Expected exactly 2,326 warm-up rows and 20 replay rows.');
  for (let i=0; i<rows.length; i++) {
    const row=rows[i];
    if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== 'string' ||
        !/^\d{8}10005\d{4}$/.test(row[0]) || !Number.isInteger(row[1]) || row[1]<0 || row[1]>9 ||
        (i && row[0] <= rows[i-1][0])) throw Error('Use sorted, unique [issue ID, digit] rows for the 30-second game.');
  }
  if (rows[2325][0]!==cutoff) throw Error('Warm-up must end at issue '+cutoff+'.');
  const counts=zeros(), recent=[], prev=[], t1=new Map(), t2=new Map(), weights=new Map(), loss=Array(5).fill(0);
  const counter=(m,k)=>{ if(!m.has(k))m.set(k,zeros()); return m.get(k); };
  const output=[];
  let last;
  for(const [index,[issue,d]] of rows.entries()){
    if (!last || last.slice(0,13)!==issue.slice(0,13) || BigInt(issue)!==BigInt(last)+1n) prev.length=0;
    const k1=prev.at(-1), k2=prev.length===2?prev.join(','):null;
    const base=smooth(counts), m1=smooth(t1.get(k1)||zeros(),base,40),
      m2=smooth(t2.get(k2)||zeros(),m1,30), rc=zeros();
    for(const y of recent)rc[y]++;
    const features=[['bias',1]];
    if(prev.length)features.push(['digit-'+k1,1],['side-'+(k1>=5),1]);
    if(prev.length===2)features.push(['sides-'+(prev[0]>=5)+'-'+(k1>=5),1]);
    if(recent.length)features.push(['rate',2*sum(recent.map(y=>+(y>=5)))/recent.length-1]);
    const logits=zeros().map((_,i)=>sum(features.map(([k,v])=>counter(weights,k)[i]*v)));
    const ex=logits.map(x=>Math.exp(x-Math.max(...logits)));
    const ml=ex.map(x=>x/sum(ex)), experts=[base,smooth(rc,base,24),m1,m2,ml];
    const w=loss.map(x=>Math.exp(-.05*(x-Math.min(...loss))));
    const mix=zeros().map((_,i)=>sum(experts.map((p,k)=>(.04+.8*w[k]/sum(w))*p[i])));
    if(index>=2326)output.push({issue, candidate:pick(mix), frequency:pick(base), actual:d});
    for(let i=0;i<5;i++)loss[i]-=Math.log(experts[i][d]);
    const step=.12/Math.sqrt(1+index/150);
    for(const [k,v] of features){const ww=counter(weights,k);for(let i=0;i<10;i++)ww[i]+=step*(((i===d?1:0)-ml[i])*v-.015*ww[i]);}
    if(prev.length)counter(t1,k1)[d]++;
    if(k2!==null)counter(t2,k2)[d]++;
    counts[d]++;recent.push(d);if(recent.length>96)recent.shift();prev.push(d);if(prev.length>2)prev.shift();last=issue;
  }
  return output;
}
