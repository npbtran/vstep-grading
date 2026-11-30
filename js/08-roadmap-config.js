/* ============ 6. ROADMAP ============ */
const MOD={
TR:{t:'Hoàn thành nhiệm vụ',a:['Phân tích đề 3 phút: gạch từ khóa, xác định dạng đề','Dàn ý PEEL: Point – Explain – Example – Link cho mỗi đoạn','Task 1: câu mục đích + trả lời đủ 3 gợi ý','Viết đủ độ dài trong 40 phút (Task 2) / 20 phút (Task 1)'],m:'Mọi ý chính có giải thích và ví dụ; đủ số từ'},
CC:{t:'Mạch lạc & liên kết',a:['Câu chủ đề và câu kết đoạn','Bảng từ nối theo quan hệ: thêm · đối lập · nguyên nhân · ví dụ · kết quả','Tham chiếu this/these/such + danh từ để nối câu','Mở bài – luận đề – kết bài theo khung'],m:'Không còn lỗi D_LINK/D_PARA; mỗi đoạn có câu chủ đề'},
LR:{t:'Từ vựng',a:['Collocation theo chủ đề đề thi (học online, công nghệ, môi trường…)','Họ từ: danh – động – tính – trạng','Thay từ lặp bằng đồng nghĩa và cụm danh từ','Văn phong học thuật và thư thân mật / trang trọng'],m:'Lỗi từ vựng / 1.000 từ giảm ≥ 30%; ≥ 5 collocation đúng mỗi bài'},
GRA:{t:'Ngữ pháp',a:['Hòa hợp chủ – vị, số ít/số nhiều, danh từ không đếm được','Động từ sau modal, giới từ; to V và V-ing','Câu phức: because, although, which, if','Tự soát lỗi 5 phút theo checklist cá nhân'],m:'Lỗi ngữ pháp / 1.000 từ giảm ≥ 30%; ≥ 3 câu phức đúng mỗi bài'}};
function weakOf(list){const avg=k=>{const a=list.map(e=>scoreOf(e,true)).filter(Boolean).map(s=>c10(s,k));return a.length?a.reduce((x,y)=>x+y,0)/a.length:10};return CRIT.map(k=>[k,avg(k)]).sort((a,b)=>a[1]-b[1])}
function plan(weak,topCodes,weeks,target){
  const order=weak.map(w=>w[0]);const rows=[];
  rows.push({f:'Chẩn đoán & viết lại',g:'Hiểu điểm rubric và sửa '+(topCodes.length?topCodes.slice(0,3).map(c=>codeOf(c).label.toLowerCase()).join(', '):'các lỗi được đánh dấu'),t1:'Đọc phản hồi, lập checklist lỗi cá nhân',t2:'Viết lại bài vừa chấm theo phiếu sửa bài',p:'Bản viết lại + checklist',m:'Lỗi đã đánh dấu được sửa ≥ 80%'});
  const mods=[order[0],order[1],order[0],order[2]||order[1],order[3]||order[0]];
  for(let i=0;i<weeks-2;i++){const k=mods[i%mods.length],M=MOD[k],a=M.a[Math.floor(i/2)%M.a.length],b=M.a[(Math.floor(i/2)+1)%M.a.length];
    rows.push({f:`${k} · ${M.t}`,g:a,t1:i%2?'Task 1: thư 120 từ áp dụng trọng tâm tuần':'Task 1: sửa một thư mẫu có lỗi',t2:`Task 2: luyện “${b.toLowerCase()}” trong một đoạn thân bài, rồi viết bài đầy đủ`,p:'1 bài Task 1 + 1 bài Task 2',m:M.m})}
  rows.push({f:'Thi thử & so sánh',g:'Viết đủ 2 task trong 60 phút, đạt '+target,t1:'Task 1 trong 20 phút',t2:'Task 2 trong 40 phút',p:'Bài thi thử được chấm theo rubric',m:'So sánh điểm và lỗi / 1.000 từ với tuần 1'});
  return rows.slice(0,weeks);
}
const planTable=rows=>`<div class="scroll"><table class="stack"><thead><tr><th>Tuần</th><th>Trọng tâm</th><th>Mục tiêu</th><th>Hoạt động Task 1</th><th>Hoạt động Task 2</th><th>Sản phẩm</th><th>Đo tiến bộ</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td><b>${i+1}</b></td><td>${esc(r.f)}</td><td>${esc(r.g)}</td><td>${esc(r.t1)}</td><td>${esc(r.t2)}</td><td>${esc(r.p)}</td><td>${esc(r.m)}</td></tr>`).join('')}</tbody></table></div>`;
function renderRoad(){
  const v=$('#vLo');if(!Object.keys(S.essays).length){v.innerHTML=emptyState();return}
  let h=`<p class="lead">Lộ trình được suy ra từ điểm rubric và lỗi đã chấm. Bài chưa chấm dùng điểm tạm thời để ước lượng; khi chấm xong, lộ trình tự cập nhật.</p>`+unitPicker(L,'l');
  const list=inUnit(L.mode,L.unit),sc=list.map(e=>({e,s:scoreOf(e,true)})).filter(x=>x.s);
  const weak=weakOf(list),A=agg(list.filter(e=>DONE(e.status)).length?list.filter(e=>DONE(e.status)):list,!list.some(e=>DONE(e.status))),top=A.rows.slice(0,4).map(r=>r.code);
  const target=sc.length&&sc.filter(x=>b10(x.s)>=4).length/sc.length>.6?'B2 (6,0)':'B1 (4,0)';
  h+=`<div class="card"><h3>Bậc thang VSTEP của ${esc(unitLabel(L.unit,L.mode))}</h3><div class="fig ladder" id="fLad"><svg role="img" aria-label="Phân bố sinh viên theo bậc"></svg></div><p class="small muted">Mỗi chấm là một sinh viên (ước tính từ bài Task 2). VSTEP: B1 4,0–5,5 · B2 6,0–8,0 · C1 8,5–10. Điểm Writing chính thức = (Task 1 + 2 × Task 2) / 3.</p></div>`;
  const clusters={};sc.forEach(x=>{const w=CRIT.slice().sort((a,b)=>c10(x.s,a)-c10(x.s,b))[0];(clusters[w]=clusters[w]||[]).push(x)});
  h+=`<h3 style="margin-top:20px">Nhóm học theo nhu cầu</h3><div class="grid g3">${CRIT.map(k=>`<div class="card"><b class="c-${k}">${k} · ${CVI[k]} yếu nhất</b><div class="small muted">${(clusters[k]||[]).length} sinh viên</div><div class="small" style="margin:6px 0">${(clusters[k]||[]).map(x=>esc(who(x.e))).join(', ')||'—'}</div><div class="small"><b>Học phần:</b> ${MOD[k].a.slice(0,2).map(esc).join('; ')}</div></div>`).join('')}</div>`;
  h+=`<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Lộ trình chung ${L.weeks} tuần · mục tiêu ${target}</h3><div class="row"><select id="lW" style="width:auto" aria-label="Số tuần">${opts([[4,'4 tuần'],[6,'6 tuần'],[8,'8 tuần']],L.weeks)}</select><button class="sm" id="lDl">Tải lộ trình</button></div></div>
   <p class="small muted">Thứ tự ưu tiên tiêu chí (từ yếu nhất): ${weak.map(w=>w[0]+' '+f1(w[1])).join(' → ')}. Lỗi trọng tâm: ${top.map(c=>esc(codeOf(c).label)).join(', ')||'—'}.</p>${planTable(plan(weak,top,L.weeks,target))}</div>`;
  const stus=sc;if(!L.stu||!S.essays[L.stu])L.stu=(stus[0]||{e:{}}).e.id||'';
  const me=S.essays[L.stu];
  if(me){const ms=scoreOf(me,true),mb=b10(ms),mt=mb<4?'B1 (4,0)':mb<6?'B2 (6,0)':'B2 vững (7,0+)',mw=CRIT.map(k=>[k,c10(ms,k)]).sort((a,b)=>a[1]-b[1]);const E=errs(me,!DONE(me.status)),cnt={};E.forEach(x=>cnt[x.code]=(cnt[x.code]||0)+1);const mtop=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,3);
    const hist=essays().filter(e=>stuKey(e)===stuKey(me)||e.root===me.id||e.id===me.root).map(e=>({e,s:scoreOf(e,true)})).filter(x=>x.s);
    L._me={me,mt,mw,mtop,rows:plan(mw,mtop,4,mt)};
    h+=`<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Lộ trình cá nhân</h3><div class="row"><select id="lS" style="width:auto" aria-label="Chọn sinh viên">${opts(stus.map(x=>[x.e.id,who(x.e)]),L.stu)}</select><button class="sm" id="lSd">Tải lộ trình cá nhân</button></div></div>
     <div class="kpis"><div class="kpi"><b>${f1(mb)}</b><span>hiện tại /10 (${lvl(mb)})${ms.off?'':' · điểm tạm'}</span></div><div class="kpi"><b>${mt}</b><span>mục tiêu tiếp theo</span></div><div class="kpi"><b class="c-${mw[0][0]}">${mw[0][0]}</b><span>tiêu chí ưu tiên</span></div><div class="kpi"><b>${hist.length}</b><span>bài đã có điểm</span></div></div>
     <p class="small">Lỗi cần xử lý trước: ${mtop.map(c=>esc(codeOf(c).label)+' – '+esc(codeOf(c).rule)).join(' · ')||'—'}</p>${planTable(L._me.rows)}</div>`}
  v.innerHTML=h;bindUnits(L,'l',renderRoad);
  $('#lW').onchange=ev=>{L.weeks=+ev.target.value;renderRoad()};const ls=$('#lS');ls&&(ls.onchange=ev=>{L.stu=ev.target.value;renderRoad()});
  $('#lDl').onclick=()=>offer('lo_trinh_'+String(L.unit).replace(/\W+/g,'_')+'.html',wrapDoc('Lộ trình nâng band',`<h1>Lộ trình nâng band VSTEP Writing – ${esc(unitLabel(L.unit,L.mode))}</h1><p class="meta">${sc.length} sinh viên · mục tiêu ${target} · ưu tiên ${weak.map(w=>w[0]).join(' → ')}</p>${planTable(plan(weak,top,L.weeks,target)).replace(/class="[^"]*"/g,'')}`));
  const sd=$('#lSd');sd&&(sd.onclick=()=>{const p=L._me;offer('lo_trinh_'+p.me.id+'.html',wrapDoc('Lộ trình cá nhân',`<h1>Lộ trình cá nhân 4 tuần</h1><p class="meta">${esc(p.me.label||p.me.id)} · mục tiêu ${p.mt} · ưu tiên ${p.mw.map(w=>w[0]).join(' → ')}</p><h2>Lỗi cần xử lý trước</h2><ul>${p.mtop.map(c=>`<li><b>${esc(codeOf(c).label)}</b>: ${esc(codeOf(c).rule)}</li>`).join('')}</ul>${planTable(p.rows).replace(/class="[^"]*"/g,'')}`))});
  fig($('#fLad'),(svg,W,H)=>{const steps=[['Dưới B1',0,4,'dưới 4,0'],['B1',4,6,'4,0–5,5'],['B2',6,8.5,'6,0–8,0'],['C1',8.5,10,'8,5–10']],m=24,w=(W-m*2)/4;let o='';
    steps.forEach((s,i)=>{const top=H-40-(i+1)*(H-90)/4,x=m+i*w;o+=`<rect x="${x}" y="${top}" width="${w-4}" height="${H-40-top}" rx="6" fill="${['var(--soft2)','color-mix(in srgb,var(--TR) 20%,var(--bg))','color-mix(in srgb,var(--TR) 38%,var(--bg))','color-mix(in srgb,var(--TR) 58%,var(--bg))'][i]}"/><text x="${x+10}" y="${top+22}" font-size="15" font-weight="800" fill="var(--ink)">${s[0]}</text><text x="${x+10}" y="${top+40}" font-size="11.5" fill="var(--mute)">${s[3]}</text>`;
      const inS=sc.filter(q=>{const b=b10(q.s);return b>=s[1]&&(b<s[2]||(i===3&&b<=10))});const per=Math.max(1,Math.floor((w-24)/14));
      inS.forEach((q,j)=>{o+=`<circle cx="${x+14+(j%per)*14}" cy="${H-52-Math.floor(j/per)*14}" r="5" fill="${q.s.off?'var(--red)':'var(--mute)'}"><title>${esc(who(q.e)+': '+b10(q.s))}</title></circle>`});
      o+=`<text x="${x+w/2}" y="${H-16}" font-size="13" text-anchor="middle" fill="var(--ink)">${inS.length} SV</text>`});
    svg.innerHTML=o+`<text x="${W-m}" y="16" font-size="11.5" text-anchor="end" fill="var(--mute)"><tspan fill="var(--red)">●</tspan> điểm chính thức · <tspan>●</tspan> điểm tạm</text>`});
}

/* ============ 7. TEMPLATES ============ */
function renderTpl(){
  const st=S.settings,r=R();
  $('#vMau').innerHTML=`<div class="grid g2"><div class="card"><h3>Rubric đang dùng</h3><div class="fl"><div><label for="mR">Rubric</label><select id="mR">${opts(st.rubrics.map(x=>[x.id,x.name]),st.active)}</select></div><div><label for="mSc">Điểm tối đa mỗi tiêu chí</label><input id="mSc" type="number" min="1" max="10" value="${r.scale}"></div><div><label for="mSt">Bước điểm</label><select id="mSt">${opts([[.5,'0,5'],[1,'1']],r.step)}</select></div></div>
   <div class="row" style="margin-top:8px"><input id="mRn" class="grow" value="${esc(r.name)}" aria-label="Tên rubric"><button class="sm" id="mRcopy">Nhân bản rubric</button></div>
   <p class="small muted">Bài đã chấm giữ nguyên thang điểm lúc chấm; thang 10 luôn được quy đổi khi phân tích.</p>
   ${CRIT.map(k=>`<details><summary class="c-${k}">${k} · ${CVI[k]} – mô tả 5 mức</summary>${r.desc[k].map((d,i)=>`<label for="d${k}${i}" style="margin-top:6px">Mức ${i+1} (≈ ${f1((i+1)/5*r.scale)} điểm)</label><input id="d${k}${i}" data-dk="${k}" data-di="${i}" value="${esc(d)}">`).join('')}</details>`).join('')}</div>
  <div class="card"><h3>Mẫu nhận xét</h3><div id="tplList">${st.templates.map((t,i)=>`<div class="err" style="grid-template-columns:auto 1fr auto"><span class="chip">${t.c==='ALL'?'Chung':t.c} · ${t.lv<0?'mọi mức':['thấp','TB','khá'][t.lv]}</span><textarea data-ti="${i}" style="min-height:60px" aria-label="Nội dung mẫu">${esc(t.t)}</textarea><button class="sm ghost" data-tdel="${i}" aria-label="Xóa mẫu">✕</button></div>`).join('')}</div>
   <div class="fl" style="margin-top:10px"><div><label for="ntC">Tiêu chí</label><select id="ntC">${opts(CRIT.concat(['ALL']).map(k=>[k,k==='ALL'?'Chung':k]))}</select></div><div><label for="ntL">Mức</label><select id="ntL">${opts([[0,'Thấp'],[1,'Trung bình'],[2,'Khá'],[-1,'Mọi mức']],1)}</select></div></div><textarea id="ntT" style="min-height:60px;margin-top:8px" placeholder="Nội dung mẫu nhận xét"></textarea><button id="ntAdd" style="margin-top:6px">Thêm mẫu</button></div></div>
  <div class="card" style="margin-top:16px"><h3>Mã lỗi</h3><div class="scroll"><table class="stack"><thead><tr><th>Mã</th><th>Tiêu chí</th><th>Tên lỗi</th><th>Quy tắc cho sinh viên</th></tr></thead><tbody>${st.codes.map((c,i)=>`<tr><td><b>${esc(c.code)}</b></td><td><select data-cg="${i}" aria-label="Tiêu chí">${opts(CRIT,c.grp)}</select></td><td><input data-cl="${i}" value="${esc(c.label)}" aria-label="Tên lỗi"></td><td><input data-cr="${i}" value="${esc(c.rule)}" aria-label="Quy tắc"></td></tr>`).join('')}</tbody></table></div>
   <div class="fl" style="margin-top:10px"><div><label for="ncC">Mã mới</label><input id="ncC" placeholder="VD: G_COND"></div><div><label for="ncG">Tiêu chí</label><select id="ncG">${opts(CRIT)}</select></div><div><label for="ncL">Tên lỗi</label><input id="ncL"></div><div><label for="ncR">Quy tắc</label><input id="ncR"></div></div><button id="ncAdd" style="margin-top:8px">Thêm mã lỗi</button></div>
  <div class="row" style="margin-top:16px"><button id="cfgOut">Xuất cấu hình (.json)</button><label class="small" style="margin:0" for="cfgIn">Nhập cấu hình:</label><input id="cfgIn" type="file" accept=".json" style="width:auto"><button id="cfgReset">Khôi phục mặc định</button></div>`;
  const ch=()=>saveSettings();
  $('#mR').onchange=ev=>{st.active=ev.target.value;ch();renderTpl()};
  $('#mSc').onchange=ev=>{r.scale=Math.max(1,Math.min(10,+ev.target.value||5));ch();renderTpl()};$('#mSt').onchange=ev=>{r.step=+ev.target.value;ch()};
  $('#mRn').onchange=ev=>{r.name=ev.target.value;ch()};
  $('#mRcopy').onclick=()=>{const n=clone(r);n.id='r'+uid();n.name=r.name+' (bản sao)';st.rubrics.push(n);st.active=n.id;ch();renderTpl()};
  $$('[data-dk]').forEach(i=>i.onchange=()=>{r.desc[i.dataset.dk][+i.dataset.di]=i.value;ch()});
  $$('[data-ti]').forEach(t=>t.onchange=()=>{st.templates[+t.dataset.ti].t=t.value;ch()});
  $$('[data-tdel]').forEach(b=>b.onclick=()=>{st.templates.splice(+b.dataset.tdel,1);ch();renderTpl()});
  $('#ntAdd').onclick=()=>{const t=$('#ntT').value.trim();if(!t)return;st.templates.push({id:'t'+uid(),c:$('#ntC').value,lv:+$('#ntL').value,t});ch();renderTpl()};
  $$('[data-cg]').forEach(s=>s.onchange=()=>{st.codes[+s.dataset.cg].grp=s.value;ch()});$$('[data-cl]').forEach(s=>s.onchange=()=>{st.codes[+s.dataset.cl].label=s.value;ch()});$$('[data-cr]').forEach(s=>s.onchange=()=>{st.codes[+s.dataset.cr].rule=s.value;ch()});
  $('#ncAdd').onclick=()=>{const c=$('#ncC').value.trim().toUpperCase().replace(/[^A-Z0-9_]/g,'');if(!c||st.codes.some(x=>x.code===c)){toast('Mã trống hoặc đã có');return}st.codes.push({code:c,grp:$('#ncG').value,label:$('#ncL').value.trim()||c,rule:$('#ncR').value.trim()});ch();renderTpl()};
  $('#cfgOut').onclick=()=>offer('cau_hinh_cham_vstep.json',JSON.stringify(st,null,1));
  $('#cfgIn').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());S.settings=Object.assign(clone(DEF),d.settings||d);ch();toast('Đã nhập cấu hình');renderTpl()}catch{toast('Tệp không hợp lệ')}};
  $('#cfgReset').onclick=async()=>{if(await ask('Khôi phục rubric, mã lỗi và mẫu nhận xét mặc định?','Khôi phục')){S.settings=clone(DEF);ch();renderTpl()}};
}
