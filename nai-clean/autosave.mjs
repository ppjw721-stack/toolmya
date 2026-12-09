// 변환 결과 자동 저장. 폴더 권한은 메모리에만 두고 저장하지 않는다.
let dir=null;
export const isMobile=()=>navigator.userAgentData?.mobile??/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
export const canPickFolder=()=>typeof window.showDirectoryPicker==='function';
export const folderName=()=>dir?dir.name:null;
export function forgetFolder(){dir=null;}
export async function pickFolder(){
 if(!canPickFolder())throw Error('이 브라우저는 폴더 선택을 지원하지 않아요. 브라우저 다운로드를 사용할 수 있어요.');
 try{dir=await window.showDirectoryPicker({id:'nai-clean-save',mode:'readwrite',startIn:isMobile()?'pictures':'downloads'});}
 catch(e){if(e.name==='AbortError')return null;if(e.name==='SecurityError')throw Error('이 화면에서는 폴더 선택이 막혀 있어요. 도구를 새 탭에서 직접 열어 주세요.');throw Error('폴더를 열 수 없어요: '+e.message);}
 return dir.name;
}
async function exists(name){try{await dir.getFileHandle(name);return true;}catch(e){if(e.name==='NotFoundError'||e.name==='TypeMismatchError')return e.name==='TypeMismatchError';throw e;}}
async function freeName(name){const m=name.match(/^(.*?)(\.[^.]+)?$/),base=m[1],ext=m[2]||'';let n=name,i=2;while(await exists(n))n=`${base}_${i++}${ext}`;return n;}
function download(data,mime,name){const u=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);return name;}
// 반환값: {name, where:'folder'|'downloads'}
export async function save(data,mime,name){
 if(!dir)return {name:download(data,mime,name),where:'downloads'};
 if((await dir.queryPermission({mode:'readwrite'}))!=='granted'&&(await dir.requestPermission({mode:'readwrite'}))!=='granted'){dir=null;throw Error('폴더 쓰기 권한이 없어요. 저장 폴더를 다시 선택해 주세요.');}
 const final=await freeName(name),fh=await dir.getFileHandle(final,{create:true}),w=await fh.createWritable();
 try{await w.write(data);await w.close();}catch(e){try{await w.abort();}catch{}throw e;}
 return {name:final,where:'folder'};
}
