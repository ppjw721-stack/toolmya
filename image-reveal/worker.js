// Image Reveal Studio integration, 2026-11-12. GPL-3.0. Encoder: toddoward/GammaTrick.
importScripts('gt-core.js');
self.onmessage=async({data:d})=>{try{const deflate=async a=>new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());const r=await GTCore.encodeCover(d.hidden,d.cover,d.w,d.h,{N:d.N,kernel:'floyd',simulate:true},deflate);self.postMessage(r,[r.png.buffer,r.stored.buffer,r.shown.buffer]);}catch(e){self.postMessage({error:e.message})}};
