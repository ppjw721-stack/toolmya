import {convert,formatOf} from './convert.mjs';
import {scan} from './scan.mjs';
self.onmessage=async({data})=>{try{if(data.action==='scan'&&formatOf(data.buffer)!=='png')throw Error('프롬프트 검사는 NAI 원본 PNG를 지원합니다. 이 파일은 형식 변환 기능으로 처리해 주세요.');const result=await(data.action==='scan'?scan(data.buffer):convert(data.buffer,data.options));self.postMessage({result},result.data?[result.data.buffer]:[]);}catch(e){self.postMessage({error:e.message});}};
