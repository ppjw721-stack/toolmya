// 변환 결과를 브라우저 기본 다운로드 폴더로 바로 내려받는다.
export function save(data,mime,name){const u=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);return name;}
