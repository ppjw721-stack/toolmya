import {clean,decode,encodePixels} from './core.mjs';
const mime={png:'image/png',webp:'image/webp',jpg:'image/jpeg'};
export function formatOf(b){b=new Uint8Array(b);if([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return 'png';if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(new TextDecoder().decode(b.slice(0,4))==='RIFF'&&new TextDecoder().decode(b.slice(8,12))==='WEBP')return 'webp';throw Error('PNG·WebP·JPG 파일만 지원합니다. 확장자가 아닌 실제 형식을 확인해 주세요.');}
function staticWebp(b){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);for(let p=12;p+8<=b.length;){let t=new TextDecoder().decode(b.subarray(p,p+4)),n=v.getUint32(p+4,true);if(p+8+n>b.length)throw Error('손상된 WebP입니다.');if(t==='ANIM'||t==='ANMF'||(t==='VP8X'&&n>0&&(b[p+8]&2)))throw Error('움직이는 WebP는 지원하지 않습니다. 정적 이미지를 사용해 주세요.');p+=8+n+(n&1);}}
export async function convert(buffer,{format='png',quality=(format==='webp'?95:92),background='#ffffff'}={}){
 if(!mime[format])throw Error('지원하지 않는 출력 형식');let input=formatOf(buffer),info,im;
 if(input==='png'){info=await clean(buffer);if(format==='png')return {...info,format,mime:mime[format],input,exact:true};im=await decode(info.data);}
 else{
  if(input==='webp')staticWebp(new Uint8Array(buffer));
  const bitmap=await createImageBitmap(new Blob([buffer],{type:mime[input]}));
  try{if(bitmap.width*bitmap.height>16000000)throw Error('최대 1,600만 픽셀까지 지원합니다.');const c=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);let pixels=new Uint8Array(ctx.getImageData(0,0,c.width,c.height).data);im={w:c.width,h:c.height,bpp:4,pixels};for(let i=3;i<pixels.length;i+=4)pixels[i]=pixels[i]<2?0:pixels[i]|1;info={warnings:[],preserveAlpha:pixels.some((v,i)=>i%4===3&&v<255)};}finally{bitmap.close();}
  if(format==='png'){const data=await encodePixels(im),test=await decode(data);if(!test.pixels.every((v,i)=>v===im.pixels[i]))throw Error('PNG 저장 검증 실패');return {data,w:im.w,h:im.h,format,mime:mime[format],input,exact:false,verified:true,preserveAlpha:info.preserveAlpha,warnings:[]};}
 }
 if(typeof OffscreenCanvas==='undefined')throw Error('이 브라우저는 형식 변환을 지원하지 않습니다. 최신 Chrome 또는 Safari에서 열어 주세요.');
 const canvas=new OffscreenCanvas(im.w,im.h),ctx=canvas.getContext('2d');const rgba=new Uint8ClampedArray(im.w*im.h*4);
 for(let p=0;p<im.w*im.h;p++){rgba.set(im.pixels.subarray(p*im.bpp,p*im.bpp+3),p*4);rgba[p*4+3]=im.bpp===4?im.pixels[p*4+3]:255;}
 // PNG decoding by the browser honors its color profile. Use the cleaned PNG only.
 if(input==='png'){const bm=await createImageBitmap(new Blob([info.data],{type:'image/png'}));try{ctx.drawImage(bm,0,0);}finally{bm.close();}}
 else ctx.putImageData(new ImageData(rgba,im.w,im.h),0,0);
 if(format==='jpg'){if(!/^#[0-9a-f]{6}$/i.test(background))throw Error('배경색이 올바르지 않습니다.');ctx.globalCompositeOperation='destination-over';ctx.fillStyle=background;ctx.fillRect(0,0,im.w,im.h);ctx.globalCompositeOperation='source-over';}
 const q=Math.max(1,Math.min(100,Number(quality)||(format==='webp'?95:92)));const blob=await canvas.convertToBlob({type:mime[format],quality:q/100}),data=new Uint8Array(await blob.arrayBuffer());
 if(blob.type!==mime[format]||formatOf(data)!==format)throw Error('이 브라우저는 '+format.toUpperCase()+' 저장을 지원하지 않습니다. PNG를 선택해 주세요.');
 const check=await createImageBitmap(blob);try{if(check.width!==im.w||check.height!==im.h)throw Error('해상도 검증 실패');}finally{check.close();}
 return {data,w:im.w,h:im.h,format,mime:mime[format],input,quality:q,exact:false,verified:true,preserveAlpha:format!=='jpg'&&info.preserveAlpha,warnings:info.warnings||[]};
}
