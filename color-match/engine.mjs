const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export function analyze(data){
  const hist=new Float64Array(256), hues=new Float64Array(360);
  let n=0,s=0,v=0,r=0,g=0,b=0;
  for(let i=0;i<data.length;i+=4){
    const R=data[i],G=data[i+1],B=data[i+2],a=data[i+3]/255;
    const M=Math.max(R,G,B),d=M-Math.min(R,G,B);
    if(!a||M<=255*.05||M>=255*.95)continue;
    n+=a;r+=a*R;g+=a*G;b+=a*B;s+=a*d/M;v+=a*M;hist[M]+=a;
    if(d){
      const h=M===R?(G-B)/d:M===G?2+(B-R)/d:4+(R-G)/d;
      hues[Math.round(h*60+360)%360]+=a*d/M;
    }
  }
  if(!n)return null;
  let peak=0,hue=null;
  for(let h=0;h<360;h++){
    let score=0;
    for(let k=-12;k<=12;k++)score+=hues[(h+k+360)%360]*(13-Math.abs(k));
    if(score>peak){peak=score;hue=h}
  }
  return {s:s/n,v:v/(255*n),rgb:[r,g,b].map(x=>x/(r+g+b)),hue,hist,n};
}
export function average(stats){
  const list=stats.filter(Boolean);
  if(!list.length)return null;
  const mean=fn=>list.reduce((a,x)=>a+fn(x),0)/list.length;
  return {s:mean(x=>x.s),v:mean(x=>x.v),rgb:[0,1,2].map(i=>mean(x=>x.rgb[i]))};
}
// Solve on the sampled value distribution instead of assuming all pixels have the mean value.
function exponent(a,target){
  if(Math.abs(a.v-target)<1e-7)return 1;
  let l=.05,h=20;
  for(let j=0;j<20;j++){
    const mid=(l+h)/2;
    let sum=0;
    for(let i=1;i<255;i++)if(a.hist[i])sum+=a.hist[i]*(i/255)**mid;
    if(sum/a.n>target)l=mid;else h=mid;
  }
  return (l+h)/2;
}
export function plan(a,t,settings,trim){
  const auto=a&&t, mix=settings.mix/100;
  const sat=auto&&settings.sat&&a.s?t.s/a.s:1;
  const gamma=auto&&settings.light?exponent(a,t.v):1;
  const gains=[0,1,2].map(i=>auto&&settings.tone?clamp((t.rgb[i]+.0001)/(a.rgb[i]+.0001),.15,6):1);
  const temp=trim.temp/100;
  gains[0]*=2**temp;gains[2]*=2**(-temp);
  const lut=Float64Array.from({length:256},(_,i)=>255*(i/255)**(gamma*2**(-trim.light/50)));
  return {sat:sat*(1+trim.sat/100),lut,gains,mix};
}
export function apply(data,{sat,lut,gains:[kr,kg,kb],mix}){
  if(!mix)return;
  for(let i=0;i<data.length;i+=4){
    const r=data[i],g=data[i+1],b=data[i+2],v=Math.max(r,g,b);
    if(!v||!data[i+3])continue;
    // Normalize balanced channels before adjusting HSV value, keeping highlights in gamut.
    const R=r*kr,G=g*kg,B=b*kb,hi=Math.max(R,G,B),span=hi-Math.min(R,G,B);
    const scale=span?Math.min(sat/hi,1/span):0,V=lut[v];
    data[i]=r+mix*(V*(1-(hi-R)*scale)-r);
    data[i+1]=g+mix*(V*(1-(hi-G)*scale)-g);
    data[i+2]=b+mix*(V*(1-(hi-B)*scale)-b);
  }
}
// ZIP32, stored PNGs, UTF-8 names. Keep compressed blobs instead of duplicating the whole batch.
const crcTable=Uint32Array.from({length:256},(_,v)=>{
  for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);
  return v;
});
function header(size,fields){
  const d=new DataView(new ArrayBuffer(size));
  for(const [pos,value,bytes] of fields)bytes===4?d.setUint32(pos,value,true):d.setUint16(pos,value,true);
  return d.buffer;
}
export class Zip {
  files=[]; directory=[]; offset=0; length=0; count=0;
  async add(name,blob){
    const bytes=new TextEncoder().encode(name),size=blob.size;
    if(this.count>=65535||bytes.length>65535||this.offset+this.length+size+98+bytes.length*2>=2**32)
      throw Error('ZIP 크기 한도를 넘었어요. 사진을 나눠 저장해 주세요.');
    let crc=-1;
    for(let i=0;i<size;i+=1048576){
      const chunk=new Uint8Array(await blob.slice(i,i+1048576).arrayBuffer());
      for(let j=0;j<chunk.length;j++)crc=(crc>>>8)^crcTable[(crc^chunk[j])&255];
    }
    const common=[[4,20],[6,2048],[12,33],[14,~crc,4],[18,size,4],[22,size,4],[26,bytes.length]];
    this.files.push(header(30,[[0,0x04034b50,4],...common]),bytes,blob);
    this.directory.push(header(46,[[0,0x02014b50,4],[4,20],...common.map(([p,...rest])=>[p+2,...rest]),[42,this.offset,4]]),bytes);
    this.offset+=30+bytes.length+size;this.length+=46+bytes.length;this.count++;
  }
  finish(){
    const end=header(22,[[0,0x06054b50,4],[8,this.count],[10,this.count],[12,this.length,4],[16,this.offset,4]]);
    return new Blob([...this.files,...this.directory,end],{type:'application/zip'});
  }
}
