'use strict';
$('thumbnail-size').onclick=()=>{
 remember();
 if($('thumbnail-fit').checked){
  const scale=Math.min(1080/doc.w,1620/doc.h),dx=(1080-doc.w*scale)/2,dy=(1620-doc.h*scale)/2;
  for(const e of doc.elements){e.x=e.x*scale+dx;e.y=e.y*scale+dy;e.w*=scale;e.h*=scale;for(const k of ['size','spacing','sw','outline','fxPower','radius'])if(Number.isFinite(e[k]))e[k]*=scale;}
 }
 doc.w=1080;doc.h=1620;doc.mode='card';refresh();fit();$('viewport').scrollTop=0;
 toast('1080 × 1620px 세로 썸네일 규격을 적용했어요. 실행 취소로 되돌릴 수 있어요.');
};
