/* ============ 5. MATERIALS ============ */
const DOCCSS=`body{font:15px/1.55 Arial,sans-serif;color:#111;max-width:800px;margin:24px auto;padding:0 20px}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:22px 0 8px;border-bottom:2px solid #c8102e;padding-bottom:3px}h3{font-size:15px;margin:14px 0 6px}.meta{color:#555;font-size:13px}.rule{background:#f3f6fc;border-left:4px solid #1d4ed8;padding:6px 10px;margin:6px 0}ol li{margin:8px 0}.line{border-bottom:1px dotted #888;height:26px}.wrong{color:#c8102e;text-decoration:underline}.right{color:#0b7a3e;font-weight:bold}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:5px 7px;font-size:13.5px;text-align:left;vertical-align:top}.pb{page-break-before:always;margin-top:36px}.box{border:1px solid #999;padding:8px 12px;margin:8px 0}`;
const wrapDoc=(title,body)=>`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${DOCCSS}</style></head><body>${body}</body></html>`;
function matData(){const list=inUnit(H.mode,H.unit);const src=H.sug?list:list.filter(e=>DONE(e.status));const A=agg(src,H.sug);return{list,src,A,top:A.rows.slice(0,H.top)}}
function underline(sent,src){const i=sent.toLowerCase().indexOf(String(src).toLowerCase());return i<0?esc(sent):esc(sent.slice(0,i))+'<span class="wrong">'+esc(sent.slice(i,i+src.length))+'</span>'+esc(sent.slice(i+src.length))}
function buildWorksheet(D){
  const items=[];D.top.forEach(r=>r.ex.slice(0,3).forEach(x=>{const e=S.essays[x.eid];if(!e||!x.fix||x.fix===x.src||/^\[/.test(x.fix))return;items.push({r,x,sent:ctx(e,x.src)})}));
  const mc=items.slice(0,8);const hd=`<h1>Worksheet sửa lỗi – ${esc(unitLabel(H.unit,H.mode))}</h1><p class="meta">VSTEP Writing · dữ liệu từ ${D.src.length} bài ${H.sug?'(gồm gợi ý chưa duyệt)':'đã chấm'} · Họ tên: ........................ Lớp: ...........</p>`;
  let b=hd+`<h2>Phần A. ${D.top.length} điểm cần nhớ</h2>${D.top.map((r,i)=>`<h3>${i+1}. ${esc(codeOf(r.code).label)} <small>(${r.grp} · ${r.n} lần trong nhóm)</small></h3><div class="rule">${esc(codeOf(r.code).rule)}</div>${r.ex[0]?`<p>Ví dụ: <span class="wrong">${esc(r.ex[0].src)}</span> → <span class="right">${esc(r.ex[0].fix)}</span></p>`:''}`).join('')}`;
  b+=`<h2>Phần B. Tìm và sửa lỗi trong câu của các bạn</h2><p>Phần gạch chân có lỗi. Viết lại câu đúng.</p><ol>${items.map(it=>`<li>${underline(it.sent,it.x.src)}<div class="line"></div></li>`).join('')}</ol>`;
  b+=`<h2>Phần C. Chọn cách viết đúng</h2><ol>${mc.map((it,i)=>{const o=i%2?[it.x.fix,it.x.src]:[it.x.src,it.x.fix];return`<li>a) ${esc(o[0])} &nbsp;&nbsp; b) ${esc(o[1])}</li>`}).join('')}</ol>`;
  const g=CRIT.slice().sort((a,b)=>D.A.byG[b]-D.A.byG[a])[0];
  b+=`<h2>Phần D. Viết lại một đoạn</h2><div class="box">Chọn một đoạn thân bài trong bài của em. Viết lại đoạn đó (80–100 từ) và kiểm tra: ${g==='TR'||g==='CC'?'câu chủ đề rõ → giải thích → ví dụ cụ thể → câu kết nối; từ nối đúng quan hệ ý':'không còn các lỗi ở Phần A; dùng ít nhất 2 cụm từ mới và 1 câu phức'}.</div>${'<div class="line"></div>'.repeat(8)}`;
  b+=`<h2 class="pb">Đáp án (dành cho giáo viên)</h2><ol>${items.map(it=>`<li><span class="right">${esc(it.x.fix)}</span> – ${esc(it.x.note||codeOf(it.r.code).rule)}</li>`).join('')}</ol><h3>Phần C</h3><p>${mc.map((it,i)=>(i+1)+(i%2?'a':'b')).join(' · ')}</p>`;
  return b;
}
function buildPersonal(D){
  return D.src.map((e,i)=>{const E=errs(e,H.sug),s=scoreOf(e,true);return`<div class="${i?'pb':''}"><h1>Phiếu sửa bài cá nhân</h1><p class="meta">${esc(e.label||e.id)} · Nhóm ${esc(e.grp)} · Tuần ${e.week} · Task ${e.task} · ${e.wc} từ</p>
   ${s?`<table><tr>${CRIT.map(k=>`<th>${k} · ${CVI[k]}</th>`).join('')}<th>Thang 10</th></tr><tr>${CRIT.map(k=>`<td>${s[k]}/${s.scale}</td>`).join('')}<td><b>${f1(b10(s))}</b> (${lvl(b10(s))})</td></tr></table>`:''}
   <h2>Nhận xét của giáo viên</h2><div class="box">${esc(e.feedback||'—').replace(/\n/g,'<br>')}</div>
   <h2>Sửa các lỗi sau</h2><table><tr><th>#</th><th>Câu trong bài</th><th>Loại lỗi</th><th>Em sửa thành</th></tr>${E.map((x,j)=>`<tr><td>${j+1}</td><td>${underline(ctx(e,x.src),x.src)}</td><td>${esc(codeOf(x.code).label)}<br><small>${esc(x.note||'')}</small></td><td style="width:30%"></td></tr>`).join('')||'<tr><td colspan="4">Không có lỗi được đánh dấu.</td></tr>'}</table>
   <h2>Nhiệm vụ viết lại</h2><div class="box">${e.status==='viet_lai'?'<b>Bắt buộc viết lại.</b> ':''}Viết lại toàn bài sau khi sửa lỗi; ${e.task==2?'đủ 250 từ, ':'đủ 120 từ, '}mỗi ý chính có giải thích và ví dụ. Nộp kèm phiếu này.</div></div>`}).join('')||'<p>Chưa có bài đã chấm trong phạm vi này.</p>';
}
function buildSlides(D){
  const sc=D.src.map(e=>scoreOf(e,true)).filter(Boolean),avg=k=>sc.length?sc.reduce((a,s)=>a+c10(s,k),0)/sc.length:0;
  const S0=[];S0.push(`<h1>Chữa bài VSTEP Writing</h1><p class="big">${esc(unitLabel(H.unit,H.mode))}</p><p>${D.src.length} bài · ${D.A.total} lỗi được ghi nhận</p>`);
  S0.push(`<h2>Bức tranh chung</h2>${CRIT.map(k=>`<div class="bar"><span>${k} · ${CVI[k]}</span><span class="tr"><i style="width:${avg(k)*10}%"></i></span><b>${f1(avg(k))}/10</b></div>`).join('')}<p>Bậc: ${['Dưới B1','B1','B2','C1'].map(l=>l+' '+sc.filter(s=>lvl(b10(s))===l).length).join(' · ')}</p>`);
  S0.push(`<h2>${D.top.length} lỗi phổ biến nhất</h2><ol>${D.top.map(r=>`<li><b>${esc(codeOf(r.code).label)}</b> – ${r.n} lần, ${r.ess.size} bài</li>`).join('')}</ol>`);
  D.top.forEach(r=>S0.push(`<h2>${esc(codeOf(r.code).label)}</h2><p class="rule">${esc(codeOf(r.code).rule)}</p>${r.ex.slice(0,3).map(x=>`<p><span class="wrong">${esc(x.src)}</span> → <span class="right">${esc(x.fix)}</span></p>`).join('')}`));
  const prac=D.top.map(r=>r.ex.find(x=>x.fix&&x.fix!==x.src&&!/^\[/.test(x.fix))).filter(Boolean).slice(0,5);
  S0.push(`<h2>Luyện tập: sửa nhanh</h2><ol>${prac.map(x=>`<li>${underline(ctx(S.essays[x.eid],x.src),x.src)}</li>`).join('')}</ol>`);
  S0.push(`<h2>Đáp án</h2><ol>${prac.map(x=>`<li class="right">${esc(x.fix)}</li>`).join('')}</ol>`);
  S0.push(`<h2>Checklist 5 phút trước khi nộp</h2><ul><li>Đề: trả lời đủ mọi phần? Đủ số từ?</li><li>Mỗi đoạn: câu chủ đề → giải thích → ví dụ</li><li>Từ nối đúng quan hệ ý</li><li>Soát từng động từ: chủ ngữ số ít → -s; sau modal → V</li><li>Danh từ không đếm được, số nhiều, chính tả</li></ul>`);
  S0.push(`<h2>Tuần tới</h2><p>Viết lại bài theo phiếu sửa bài cá nhân. Mục tiêu: giảm ít nhất 30% lỗi ở ${D.top.slice(0,2).map(r=>esc(codeOf(r.code).label)).join(' và ')}.</p>`);
  return S0;
}
const SLCSS=`.sl{aspect-ratio:16/9;background:#fff;color:#14213d;border-radius:10px;padding:5% 6%;font:clamp(12px,1.9vw,20px)/1.45 Arial,sans-serif;overflow:hidden;border-top:8px solid #c8102e;box-shadow:0 2px 10px rgb(0 0 0/.12)}.sl h1{font-size:2.3em;margin:0 0 .3em}.sl h2{font-size:1.6em;margin:0 0 .5em;color:#1d4ed8}.sl .big{font-size:1.4em}.sl .rule{background:#f3f6fc;border-left:5px solid #1d4ed8;padding:.4em .7em}.sl .wrong{color:#c8102e;text-decoration:line-through}.sl .right{color:#0b7a3e;font-weight:bold}.sl .bar{display:grid;grid-template-columns:12em 1fr 5em;gap:.6em;align-items:center;margin:.35em 0}.sl .bar .tr{display:block;background:#e5e9f5;border-radius:4px}.sl .bar i{display:block;height:.8em;background:#1d4ed8;border-radius:4px}.sl li{margin:.3em 0}`;
function slidesDoc(sl){return`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Slide chữa bài</title><style>body{margin:0;background:#1b2236;font-family:Arial,sans-serif}.deck{height:100vh;overflow-y:auto;scroll-snap-type:y mandatory}.wrap{height:100vh;display:grid;place-items:center;scroll-snap-align:start;padding:2vh 2vw;box-sizing:border-box}.sl{width:min(96vw,160vh)}${SLCSS}</style></head><body><div class="deck">${sl.map(s=>`<div class="wrap"><div class="sl">${s}</div></div>`).join('')}</div><script>document.addEventListener('keydown',e=>{const d=document.querySelector('.deck');if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){d.scrollBy(0,innerHeight);e.preventDefault()}if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){d.scrollBy(0,-innerHeight);e.preventDefault()}})<\/script></body></html>`}
function renderMat(){
  const v=$('#vHoc');if(!Object.keys(S.essays).length){v.innerHTML=emptyState();return}
  let h=unitPicker(H,'h');const D=matData();
  h+=`<div class="card soft"><div class="fl"><div><label for="hT">Loại học liệu</label><select id="hT">${opts([['ws','Worksheet sửa lỗi cho cả nhóm'],['pp','Phiếu sửa bài cá nhân'],['sl','Slide hướng dẫn chữa bài']],H.type)}</select></div><div><label for="hN">Số lỗi trọng tâm</label><select id="hN">${opts([3,4,5,6,8],H.top)}</select></div></div>
   <label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;color:var(--ink)"><input type="checkbox" id="hS" ${H.sug?'checked':''} style="width:auto;min-height:0">Dùng cả bài chưa chấm và gợi ý chưa duyệt</label>
   <p class="small muted" style="margin:8px 0 0">Đang dùng ${D.src.length}/${D.list.length} bài · ${D.A.total} lỗi.${D.src.length<D.list.length&&!H.sug?' Bài chưa chấm xong không được đưa vào.':''}</p></div>`;
  let body='',slides=null;
  if(!D.A.total&&H.type!=='pp')body='<p>Chưa có lỗi đã duyệt trong phạm vi này. Chấm và duyệt lỗi ở bước 2, hoặc bật lựa chọn dùng gợi ý.</p>';
  else if(H.type==='ws')body=buildWorksheet(D);else if(H.type==='pp')body=buildPersonal(D);else slides=buildSlides(D);
  h+=`<div class="row" style="margin:14px 0"><button class="pri" id="hDl">Tải về (.html, mở được bằng Word / trình duyệt)</button><button id="hCp">Sao chép HTML</button></div>`;
  h+=slides?`<style>${SLCSS}</style><div class="preview slides" id="hPrev">${slides.map(s=>`<div class="sl">${s}</div>`).join('')}</div><p class="small muted">Vuốt ngang để xem ${slides.length} slide. Tệp tải về trình chiếu toàn màn hình, dùng phím mũi tên.</p>`
   :`<div class="preview" id="hPrev"><style>#hPrev{font:15px/1.55 Arial,sans-serif}#hPrev h1{font-size:24px}#hPrev h2{font-size:18px;margin:20px 0 8px;border-bottom:2px solid #c8102e}#hPrev .rule{background:#f3f6fc;border-left:4px solid #1d4ed8;padding:6px 10px}#hPrev .wrong{color:#c8102e;text-decoration:underline}#hPrev .right{color:#0b7a3e;font-weight:bold}#hPrev .line{border-bottom:1px dotted #888;height:24px}#hPrev .box{border:1px solid #999;padding:8px 12px}#hPrev table{border-collapse:collapse}#hPrev td,#hPrev th{border:1px solid #ccc;color:#111}#hPrev .pb{margin-top:30px;border-top:2px dashed #bbb;padding-top:16px}#hPrev .meta{color:#555;font-size:13px}</style>${body}</div>`;
  v.innerHTML=h;bindUnits(H,'h',renderMat);
  $('#hT').onchange=ev=>{H.type=ev.target.value;renderMat()};$('#hN').onchange=ev=>{H.top=+ev.target.value;renderMat()};$('#hS').onchange=ev=>{H.sug=ev.target.checked;renderMat()};
  const name={ws:'worksheet',pp:'phieu_sua_bai',sl:'slide_chua_bai'}[H.type]+'_'+String(H.unit).replace(/\W+/g,'_')+'.html';
  const docStr=()=>slides?slidesDoc(slides):wrapDoc(name,body);
  $('#hDl').onclick=()=>offer(name,docStr());$('#hCp').onclick=async()=>{try{await navigator.clipboard.writeText(docStr());toast('Đã sao chép HTML')}catch{offer(name,docStr())}};
}
