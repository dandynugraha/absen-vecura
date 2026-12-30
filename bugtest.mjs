import { chromium } from 'file:///E:/4.%20WAJAH%20BARU/TRI-U/ppt/web%203/node_modules/playwright/index.mjs';
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
let sent=null;
await p.route('**script.google.com/**', r=>{ sent=r.request().url(); r.abort(); });

// 1. tanam draft lama persis seperti yang bikin tab "online23"
await p.goto('http://localhost:8130/?v=1',{waitUntil:'networkidle'});
await p.evaluate(()=>localStorage.setItem('vcf26-absen-draft', JSON.stringify({
  a:{event:'online23', name:'Draft Lama', email:'draft.lama@apps.ipb.ac.id'}, i:3, t:Date.now()-60000 })));
await p.reload({waitUntil:'networkidle'}); await p.waitForTimeout(700);

const btn = await p.$('#go');
console.log('tombol lanjutkan draft:', (await btn.textContent()).trim());
await btn.click(); await p.waitForTimeout(600);

const st = await p.evaluate(()=>{const s=document.querySelector('.step.live');
  const h=s.querySelector('h2'); const sel=s.querySelectorAll('.opt.sel');
  return {q:h?h.textContent.trim():'', pilihanTerpilih:sel.length,
          adaOpsi:s.querySelectorAll('.opt').length};});
console.log('langkah setelah lanjut draft:', JSON.stringify(st));

// 2. coba paksa Next tanpa memilih
await p.click('#next'); await p.waitForTimeout(500);
const after = await p.evaluate(()=>{const s=document.querySelector('.step.live');
  const e=document.getElementById('err');
  return {q:s.querySelector('h2').textContent.trim(),
          pesan:e&&e.classList.contains('on')?e.textContent.trim():''};});
console.log('setelah tekan Lanjut tanpa memilih:', JSON.stringify(after));
console.log('errs:', errs.length, errs.slice(0,2));
await b.close();
