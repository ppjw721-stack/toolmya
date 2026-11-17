const sig=new Uint8Array([137,80,78,71,13,10,26,10]);
const te=new TextEncoder(),td=new TextDecoder();
export function crc(a){let c=0xffffffff;for(const b of a){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
export function join(parts){const a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let i=0;for(const p of parts){a.set(p,i);i+=p.length;}return a;}
function u32(n){const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n);return a;}
function chunk(t,d){let body=join([te.encode(t),d]);return join([u32(d.length),body,u32(crc(body))]);}
async function transform(a,compress,limit){const stream=new Blob([a]).stream().pipeThrough(compress?new CompressionStream('deflate'):new DecompressionStream('deflate'));const reader=stream.getReader(),p=[];let n=0;while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>limit){await reader.cancel();throw Error('압축 해제 크기가 허용 범위를 넘었습니다.');}p.push(r.value);}return join(p);}
const paeth=(a,b,c)=>{let p=a+b-c, x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
export async function decode(buf){const a=new Uint8Array(buf);if(!sig.every((v,i)=>a[i]===v))throw Error('원본 PNG 파일을 선택해 주세요.');let pos=8,header,ids=[],colors=[],removed=[],warnings=[],ended=false;while(pos<a.length){if(pos+12>a.length)throw Error('PNG가 손상되었습니다.');let n=new DataView(a.buffer,a.byteOffset+pos,4).getUint32(0);if(n>a.length-pos-12)throw Error('PNG 길이가 올바르지 않습니다.');let t=td.decode(a.subarray(pos+4,pos+8)),d=a.slice(pos+8,pos+8+n);if(crc(a.subarray(pos+4,pos+8+n))!==new DataView(a.buffer,a.byteOffset+pos+8+n,4).getUint32(0)){if(t==='eXIf'&&header){removed.push(t);warnings.push('EXIF 구역 CRC 오류: 해당 부가 정보를 제외하고 이미지 데이터를 검사했습니다.');pos+=n+12;continue;}throw Error('PNG 무결성 검사 실패 ('+t+')');}if(!header&&t!=='IHDR')throw Error('PNG 헤더 오류');if(t==='IHDR'){if(header||n!==13)throw Error('PNG 헤더 오류');header=d;}else if(t==='IDAT')ids.push(d);else if(t==='IEND'){ended=true;break;}else if(['acTL','fcTL','fdAT','tRNS'].includes(t))throw Error('APNG 또는 tRNS 방식 투명 PNG는 지원하지 않습니다. RGBA PNG로 내보낸 파일을 사용해 주세요.');else if(['sRGB','gAMA','cHRM','iCCP','cICP','sBIT'].includes(t))colors.push({t,d});else if(t[0]===t[0].toUpperCase())throw Error('지원하지 않는 PNG 구조입니다.');else removed.push(t);pos+=n+12;}
if(!ended||!ids.length)throw Error('불완전한 PNG입니다.');const v=new DataView(header.buffer),w=v.getUint32(0),h=v.getUint32(4),type=header[9],bpp=type===6?4:3;if(!w||!h||w*h>16000000)throw Error('최대 1,600만 픽셀까지 처리할 수 있습니다.');if(header[8]!==8||![2,6].includes(type)||header[10]||header[11]||header[12])throw Error('8비트 RGB/RGBA 비인터레이스 PNG만 지원합니다.');let stride=w*bpp,raw=await transform(join(ids),false,(stride+1)*h);if(raw.length!==(stride+1)*h)throw Error('픽셀 데이터 크기가 맞지 않습니다.');let pixels=new Uint8Array(stride*h);for(let y=0;y<h;y++){let f=raw[y*(stride+1)];if(f>4)throw Error('PNG 필터 오류');for(let x=0;x<stride;x++){let i=y*stride+x,l=x>=bpp?pixels[i-bpp]:0,u=y?pixels[i-stride]:0,ul=y&&x>=bpp?pixels[i-stride-bpp]:0;pixels[i]=(raw[y*(stride+1)+1+x]+[0,l,u,Math.floor((l+u)/2),paeth(l,u,ul)][f])&255;}}
return {w,h,bpp,pixels,colors,removed,warnings};}
function hidden(im){if(im.bpp!==4)return false;let s='';for(let b=0;b<15;b++){let n=0;for(let k=0;k<8;k++){let p=b*8+k;if(p>=im.w*im.h)return false;let x=Math.floor(p/im.h),y=p%im.h;n=n*2+(im.pixels[(y*im.w+x)*4+3]&1);}s+=String.fromCharCode(n);}return s.startsWith('stealth_png');}
export async function encodePixels(im){
 const stride=im.w*im.bpp,rows=new Uint8Array((stride+1)*im.h);
 for(let y=0;y<im.h;y++)rows.set(im.pixels.subarray(y*stride,(y+1)*stride),y*(stride+1)+1);
 const hd=join([u32(im.w),u32(im.h),new Uint8Array([8,im.bpp===4?6:2,0,0,0])]);
 return join([sig,chunk('IHDR',hd),...(im.colors||[]).map(c=>chunk(c.t,c.d)),chunk('IDAT',await transform(rows,true,rows.length*2+1024)),chunk('IEND',new Uint8Array())]);
}
export async function clean(buf){
 const im=await decode(buf);let min=255;
 if(im.bpp===4)for(let i=3;i<im.pixels.length;i+=4)min=Math.min(min,im.pixels[i]);
 const preserveAlpha=im.bpp===4&&min<254,bpp=preserveAlpha?4:3;
 const pixels=new Uint8Array(im.w*im.h*bpp);let alphaChanged=0,maxAlphaDiff=0;
 for(let p=0;p<im.w*im.h;p++){
  pixels.set(im.pixels.subarray(p*im.bpp,p*im.bpp+3),p*bpp);
  if(im.bpp===4){let old=im.pixels[p*4+3],value=preserveAlpha?(old<2?0:old|1):255;
   if(preserveAlpha)pixels[p*4+3]=value;
   if(value!==old)alphaChanged++;maxAlphaDiff=Math.max(maxAlphaDiff,Math.abs(value-old));
  }
 }
 const stride=im.w*bpp,rows=new Uint8Array((stride+1)*im.h);
 for(let y=0;y<im.h;y++)rows.set(pixels.subarray(y*stride,(y+1)*stride),y*(stride+1)+1);
 const hd=join([u32(im.w),u32(im.h),new Uint8Array([8,preserveAlpha?6:2,0,0,0])]);
 const data=join([sig,chunk('IHDR',hd),...im.colors.map(c=>chunk(c.t,c.d)),chunk('IDAT',await transform(rows,true,rows.length*2+1024)),chunk('IEND',new Uint8Array())]);
 const check=await decode(data);
 if(check.w!==im.w||check.h!==im.h||check.bpp!==bpp||check.removed.length||!pixels.every((v,i)=>v===check.pixels[i])||hidden(check))throw Error('저장 후 검증에 실패했습니다.');
 for(let p=0;p<im.w*im.h;p++)for(let c=0;c<3;c++)if(im.pixels[p*im.bpp+c]!==check.pixels[p*bpp+c])throw Error('RGB 검증 실패');
 if(maxAlphaDiff>1)throw Error('투명도 보존 검증 실패');
 return {data,w:im.w,h:im.h,hidden:hidden(im),removed:im.removed.length,alpha:im.bpp===4,preserveAlpha,alphaChanged,maxAlphaDiff,warnings:im.warnings,verified:true};
}
export function zip(files){let local=[],central=[],offset=0;const le=(n,len)=>{let a=new Uint8Array(len),v=new DataView(a.buffer);len===2?v.setUint16(0,n,true):v.setUint32(0,n,true);return a;};for(let f of files){let name=te.encode(f.name),d=f.data,c=crc(d);let h=join([le(0x04034b50,4),le(20,2),le(0x800,2),le(0,2),le(0,2),le(33,2),le(c,4),le(d.length,4),le(d.length,4),le(name.length,2),le(0,2),name]);local.push(h,d);central.push(join([le(0x02014b50,4),le(20,2),h.slice(4,26),le(name.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(offset,4),name]));offset+=h.length+d.length;}let cd=join(central);return join([...local,cd,le(0x06054b50,4),le(0,2),le(0,2),le(files.length,2),le(files.length,2),le(cd.length,4),le(offset,4),le(0,2)]);}
