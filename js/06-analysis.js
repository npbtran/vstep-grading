/* ============ charts ============ */
const RO=new ResizeObserver(es=>es.forEach(x=>x.target._draw&&x.target._draw()));
function fig(el,draw){el._draw=()=>{if(el.clientWidth<60||el.clientHeight<60)return;try{draw(el.querySelector('svg'),el.clientWidth,el.clientHeight)}catch(e){console.error(e)}};RO.observe(el);el._draw()}
function vbars(svg,W,H,cats,series,max,fmt){
  const m={l:34,r:8,t:12,b:34},w=W-m.l-m.r,h=H-m.t-m.b,n=cats.length,gw=w/Math.max(n,1),bw=Math.max(3,Math.min(36,(gw-10)/Math.max(1,series.length)));
  max=max||Math.max(1,...series.flatMap(s=>s.v));const y=v=>m.t+h-v/max*h;let o='';
  for(let i=0;i<=4;i++){const v=max*i/4;o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${y(v)+4}" font-size="11" text-anchor="end" fill="var(--mute)">${fmt?fmt(v):Math.round(v)}</text>`}
  cats.forEach((c,i)=>{const x0=m.l+gw*i+(gw-bw*series.length)/2;series.forEach((s,j)=>{const v=s.v[i]||0;o+=`<rect x="${x0+j*bw+1}" y="${y(v)}" width="${bw-2}" height="${Math.max(0,m.t+h-y(v))}" rx="2" fill="${s.c}"><title>${esc(s.n+' · '+c+': '+(fmt?fmt(v):v))}</title></rect>`});
    if(W>380||i%2===0)o+=`<text x="${m.l+gw*i+gw/2}" y="${H-m.b+16}" font-size="11.5" text-anchor="middle" fill="var(--mute)">${esc(c)}</text>`});
  svg.innerHTML=o;
}
function lines(svg,W,H,xs,series,max){
  const m={l:34,r:14,t:14,b:30},w=W-m.l-m.r,h=H-m.t-m.b;const x=i=>m.l+(xs.length<2?w/2:i/(xs.length-1)*w),y=v=>m.t+h-v/max*h;let o='';
  for(let i=0;i<=5;i++){const v=max*i/5;o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${y(v)+4}" font-size="11" text-anchor="end" fill="var(--mute)">${v}</text>`}
  xs.forEach((t,i)=>o+=`<text x="${x(i)}" y="${H-8}" font-size="11.5" text-anchor="middle" fill="var(--mute)">${esc(t)}</text>`);
  [4,6].forEach(v=>o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--red)" stroke-dasharray="4 4" opacity=".6"/><text x="${W-m.r}" y="${y(v)-4}" font-size="11" text-anchor="end" fill="var(--red)">${v===4?'B1':'B2'}</text>`);
  series.forEach(s=>{const pts=s.v.map((v,i)=>v==null?null:[x(i),y(v)]).filter(Boolean);if(!pts.length)return;o+=`<polyline fill="none" stroke="${s.c}" stroke-width="2.5" points="${pts.map(p=>p.join(',')).join(' ')}"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${s.c}"><title>${esc(s.n)}</title></circle>`).join('')});
  svg.innerHTML=o;
}
const PAL=['var(--TR)','var(--GRA)','var(--CC)','var(--LR)','#6d5bd0','#7a7a7a'];

/* ============ 3. SUMMARY ============ */
function unitPicker(st,id){const us=units(st.mode);if(!st.unit||!us.some(u=>u.k===st.unit))st.unit=(us[0]||{}).k||'';
  return`<div class="row" style="margin-bottom:10px"><label style="margin:0" for="${id}M">Tổng hợp theo</label><select id="${id}M" style="width:auto">${opts([['batch','Đợt (nhóm · tuần)'],['grp','Nhóm (mọi tuần)'],['week','Tuần (mọi nhóm)']],st.mode)}</select></div>
  <div class="units">${us.map(u=>`<button class="card unit${u.k===st.unit?' on':''}" data-u="${esc(u.k)}"><b>${esc(unitLabel(u.k,st.mode))}</b><span class="small muted">${u.done}/${u.n} bài đã chấm · ${[...u.tasks].map(t=>'Task '+t).join(', ')}</span><div class="meter"><i style="width:${u.done/u.n*100}%"></i></div><span class="st ${u.done===u.n?'st-da':'st-chua'}">${u.done===u.n?'Đã hoàn tất – tổng hợp chính thức':'Còn '+(u.n-u.done)+' bài'}</span></button>`).join('')}</div>`}
function bindUnits(st,id,fn){$('#'+id+'M').onchange=ev=>{st.mode=ev.target.value;st.unit='';fn()};$$('[data-u]').forEach(b=>b.onclick=()=>{st.unit=b.dataset.u;fn()})}
function renderSummary(){
  const v=$('#vTong');if(!Object.keys(S.essays).length){v.innerHTML=emptyState();return}
  let h=unitPicker(T,'t');const list=inUnit(T.mode,T.unit),done=list.filter(e=>DONE(e.status)),complete=list.length&&done.length===list.length;
  const sug=complete?false:T.sug,src=complete?done:(sug?list:done),A=agg(src,sug),per=x=>A.words?x/A.words*1000:0;
  h+=complete?`<div class="note" style="border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,transparent)">Tổng hợp chính thức · ${esc(unitLabel(T.unit,T.mode))}: ${list.length}/${list.length} bài đã chấm, chỉ tính lỗi đã duyệt.</div>`
   :`<div class="note red">Chưa hoàn tất: còn ${list.length-done.length}/${list.length} bài chưa chấm xong. Đây là bản <b>xem trước</b>${sug?' gồm cả gợi ý chưa duyệt của mọi bài':' chỉ từ '+done.length+' bài đã chấm'}. <label style="display:inline-flex;gap:6px;align-items:center;margin:0 0 0 8px;color:inherit"><input type="checkbox" id="tSug" ${sug?'checked':''} style="width:auto;min-height:0">Gồm gợi ý chưa duyệt</label> <button class="sm" onclick="location.hash='cham'">Tiếp tục chấm</button></div>`;
  if(sug)h+=`<p class="small muted">Lưu ý: lỗi gợi ý nhập kèm dữ liệu (ví dụ gói M04) có thể chỉ là ví dụ chọn lọc để dạy, không phải toàn bộ lỗi của mỗi bài.</p>`;
  h+=`<div class="kpis"><div class="kpi"><b>${src.length}</b><span>bài được tính</span></div><div class="kpi"><b>${A.words.toLocaleString('vi-VN')}</b><span>từ</span></div><div class="kpi"><b>${A.total}</b><span>lỗi ${sug?'(gồm gợi ý)':'đã duyệt'}</span></div><div class="kpi"><b>${f1(per(A.total))}</b><span>lỗi / 1.000 từ</span></div><div class="kpi"><b>${A.rows.length}</b><span>loại lỗi</span></div></div>`;
  if(!A.rows.length){h+=`<p class="muted">Chưa có lỗi nào để tổng hợp${complete?'':' – hãy chấm và duyệt lỗi ở bước 2, hoặc bật “Gồm gợi ý chưa duyệt”'}.</p>`;v.innerHTML=h;bindUnits(T,'t',renderSummary);const c=$('#tSug');c&&(c.onchange=ev=>{T.sug=ev.target.checked;renderSummary()});return}
  const mx=Math.max(...A.rows.map(r=>r.n));
  h+=`<div class="grid g2"><div class="card"><h3>Lỗi theo tiêu chí</h3>${CRIT.map(g=>`<div class="hb"><span class="c-${g}"><b>${g}</b> ${CVI[g]}</span><span class="t"><i style="width:${A.total?A.byG[g]/A.total*100:0}%;background:var(--${g})"></i></span><span class="num">${A.byG[g]} · ${pct(A.byG[g],A.total)}</span></div>`).join('')}
   <h3 style="margin-top:16px">Mã lỗi phổ biến</h3>${A.rows.slice(0,12).map(r=>`<div class="hb"><span title="${esc(codeOf(r.code).label)}">${esc(codeOf(r.code).label)}</span><span class="t"><i style="width:${r.n/mx*100}%;background:var(--${r.grp})"></i></span><span class="num">${r.n}</span></div>`).join('')}</div>
   <div class="card"><h3>Sinh viên cần chú ý (mật độ lỗi cao)</h3><table class="stack"><thead><tr><th>Bài</th><th class="num">Lỗi</th><th class="num">/1.000 từ</th><th>Mã lỗi chính</th></tr></thead><tbody>${src.map(e=>{const E=errs(e,sug),c={};E.forEach(x=>c[x.code]=(c[x.code]||0)+1);return{e,n:E.length,d:e.wc?E.length/e.wc*1000:0,top:Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(', ')}}).sort((a,b)=>b.d-a.d).slice(0,8).map(r=>`<tr><td><a href="#cham" data-open="${esc(r.e.id)}">${esc(who(r.e))}</a></td><td class="num">${r.n}</td><td class="num">${f1(r.d)}</td><td class="small">${esc(r.top)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Bảng tổng hợp lỗi</h3><div class="row"><button class="sm" id="tWs">Tạo worksheet</button><button class="sm" id="tSl">Tạo slide</button><button class="sm" id="tCsv">Xuất CSV</button></div></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Mã</th><th>Loại lỗi</th><th>Tiêu chí</th><th class="num">Số lần</th><th class="num">Số bài</th><th class="num">/1.000 từ</th><th>Ví dụ từ bài làm</th></tr></thead><tbody>
  ${A.rows.map(r=>`<tr><td><span class="chip bg-${r.grp} c-${r.grp}">${esc(r.code)}</span></td><td>${esc(codeOf(r.code).label)}<div class="small muted">${esc(codeOf(r.code).rule)}</div></td><td>${r.grp}</td><td class="num">${r.n}</td><td class="num">${r.ess.size}</td><td class="num">${f1(per(r.n))}</td><td class="small">${r.ex.slice(0,3).map(x=>`<div><s style="color:var(--red)">${esc(x.src)}</s> → <b style="color:var(--ok)">${esc(x.fix)}</b></div>`).join('')}</td></tr>`).join('')}</tbody></table></div></div>`;
  v.innerHTML=h;bindUnits(T,'t',renderSummary);
  const c=$('#tSug');c&&(c.onchange=ev=>{T.sug=ev.target.checked;renderSummary()});
  $$('#vTong [data-open]').forEach(a=>a.onclick=()=>{CUR=a.dataset.open});
  const toMat=type=>{Object.assign(H,{mode:T.mode,unit:T.unit,sug,type});go('hoclieu')};
  $('#tWs').onclick=()=>toMat('ws');$('#tSl').onclick=()=>toMat('sl');
  $('#tCsv').onclick=()=>offer('tong_hop_loi_'+T.unit.replace(/\W+/g,'_')+'.csv',toCSV([['ma_loi','loai_loi','tieu_chi','so_lan','so_bai','tren_1000_tu','vi_du_sai','vi_du_sua']].concat(A.rows.map(r=>[r.code,codeOf(r.code).label,r.grp,r.n,r.ess.size,f1(per(r.n)),r.ex[0]&&r.ex[0].src,r.ex[0]&&r.ex[0].fix]))));
}

/* ============ 4. DASHBOARD ============ */
function renderDash(){
  const v=$('#vDash');if(!Object.keys(S.essays).length){v.innerHTML=emptyState();return}
  const L0=filtered(),scored=L0.map(e=>({e,s:scoreOf(e,F.prov)})).filter(x=>x.s),bands=scored.map(x=>b10(x.s));
  const nOff=L0.filter(e=>full(e.scores)).length,nProv=scored.length-scored.filter(x=>x.s.off).length;
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  let h=`<div class="card soft"><div class="fl"><div><label for="dC">Lớp</label><select id="dC">${opts(uniq('cls'),F.cls,'Tất cả')}</select></div><div><label for="dG">Nhóm</label><select id="dG">${opts(uniq('grp'),F.grp,'Tất cả')}</select></div><div><label for="dW">Tuần</label><select id="dW">${opts(uniq('week').map(w=>[w,'Tuần '+w]),F.week,'Tất cả')}</select></div><div><label for="dT">Task</label><select id="dT">${opts([['1','Task 1'],['2','Task 2']],F.task,'Cả hai')}</select></div><div><label for="dK">Tiêu chí</label><select id="dK">${opts(CRIT.map(k=>[k,k+' · '+CVI[k]]),F.crit,'Tất cả')}</select></div><div><label for="dE">Loại lỗi</label><select id="dE"><option value="">Tất cả</option>${codeOpts(F.code)}</select></div></div>
   <label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;color:var(--ink)"><input type="checkbox" id="dP" ${F.prov?'checked':''} style="width:auto;min-height:0">Gồm điểm tạm thời (AI hỗ trợ, chưa thẩm định) cho bài chưa chấm</label></div>`;
  h+=`<div class="kpis"><div class="kpi"><b>${L0.length}</b><span>bài trong bộ lọc</span></div><div class="kpi"><b>${pct(L0.filter(e=>DONE(e.status)).length,L0.length)}</b><span>đã chấm xong</span></div><div class="kpi"><b>${f1(avg(bands))}</b><span>điểm TB thang 10</span></div><div class="kpi"><b>${pct(bands.filter(b=>b>=4).length,bands.length)}</b><span>đạt B1 trở lên</span></div><div class="kpi"><b>${pct(bands.filter(b=>b>=6).length,bands.length)}</b><span>đạt B2 trở lên</span></div></div>
  <p class="small muted">Điểm dùng: ${nOff} bài có điểm chính thức${F.prov?', '+nProv+' bài dùng điểm tạm thời':''}. Thang 10 = trung bình 4 tiêu chí quy đổi, làm tròn 0,5; bậc: B1 4,0–5,5 · B2 6,0–8,0 · C1 từ 8,5.</p>`;
  const grps=[...new Set(L0.map(e=>e.grp))].sort();
  h+=`<div class="grid g2"><div class="card"><h3>Phân bố điểm (thang 10)</h3><div class="legend">${grps.map((g,i)=>`<span><i style="background:${PAL[i%6]}"></i>${esc(g)}</span>`).join('')}</div><div class="fig" id="fHist"><svg role="img" aria-label="Phân bố điểm"></svg></div></div>
   <div class="card"><h3>Điểm trung bình theo tiêu chí và nhóm</h3><div class="legend">${grps.map((g,i)=>`<span><i style="background:${PAL[i%6]}"></i>${esc(g)}</span>`).join('')}</div><div class="fig" id="fCrit"><svg role="img" aria-label="Điểm theo tiêu chí"></svg></div></div>
   <div class="card"><h3>Tiến bộ theo thời gian</h3><p class="small muted">Điểm TB thang 10 theo tuần, mỗi đường một nhóm. Bản viết lại được tính ở tuần nộp.</p><div class="fig" id="fLine"><svg role="img" aria-label="Tiến bộ theo tuần"></svg></div><div id="revStat" class="small"></div></div>
   <div class="card"><h3>Tần suất lỗi</h3><p class="small muted">Chỉ lỗi đã duyệt trong bài đã chấm${F.prov?' và gợi ý trong bài chưa chấm':''}; tính trên 1.000 từ.</p><div id="fErr"></div></div></div>`;
  h+=`<div class="grid g2" style="margin-top:16px"><div class="card"><h3>So sánh giữa các nhóm</h3><div id="cmp"></div></div><div class="card"><h3>Bài viết tiêu biểu</h3><div id="exem"></div></div></div>`;
  v.innerHTML=h;
  [['dC','cls'],['dG','grp'],['dW','week'],['dT','task'],['dK','crit'],['dE','code']].forEach(([id,k])=>$('#'+id).onchange=ev=>{F[k]=ev.target.value;renderDash()});$('#dP').onchange=ev=>{F.prov=ev.target.checked;renderDash()};
  const ser=(fn)=>grps.map((g,i)=>({n:g,c:PAL[i%6],v:fn(scored.filter(x=>x.e.grp===g))}));
  const bins=['<3','3–3,5','4–4,5','5–5,5','6–6,5','7–7,5','8+'],bi=b=>b<3?0:b<4?1:b<5?2:b<6?3:b<7?4:b<8?5:6;
  fig($('#fHist'),(svg,W,H)=>vbars(svg,W,H,bins,ser(l=>{const c=bins.map(()=>0);l.forEach(x=>c[bi(b10(x.s))]++);return c})));
  const ck=F.crit?[F.crit]:CRIT;
  fig($('#fCrit'),(svg,W,H)=>vbars(svg,W,H,ck,ser(l=>ck.map(k=>avg(l.map(x=>c10(x.s,k)))||0)),10,v=>f1(v)));
  const weeks=[...new Set(L0.map(e=>+e.week))].sort((a,b)=>a-b);
  fig($('#fLine'),(svg,W,H)=>lines(svg,W,H,weeks.map(w=>'T'+w),ser(l=>weeks.map(w=>{const a=l.filter(x=>+x.e.week===w).map(x=>F.crit?c10(x.s,F.crit):b10(x.s));return a.length?avg(a):null})),10));
  const pairs=L0.filter(e=>e.root&&S.essays[e.root]).map(e=>[scoreOf(S.essays[e.root],F.prov),scoreOf(e,F.prov)]).filter(p=>p[0]&&p[1]);
  $('#revStat').innerHTML=pairs.length?`Bản viết lại: <b>${pairs.length}</b> cặp, điểm TB thay đổi <b>${avg(pairs.map(p=>b10(p[1])-b10(p[0])))>=0?'+':''}${f1(avg(pairs.map(p=>b10(p[1])-b10(p[0]))))}</b> điểm.`:'<span class="muted">Chưa có bản viết lại được chấm để so sánh.</span>';
  const errSrc=L0.filter(e=>DONE(e.status)||F.prov).map(e=>Object.assign({},e,{errors:(e.errors||[]).filter(x=>x.st==='ok'||(F.prov&&!DONE(e.status)&&x.st==='goi_y')).map(x=>Object.assign({},x,{st:'ok'}))}));
  const A=agg(errSrc,false),rows=A.rows.filter(r=>!F.crit||r.grp===F.crit).slice(0,14),mx=Math.max(1,...rows.map(r=>r.n));
  $('#fErr').innerHTML=rows.map(r=>`<div class="hb${F.code&&F.code!==r.code?' dim':''}"><span>${esc(codeOf(r.code).label)}</span><span class="t"><i style="width:${r.n/mx*100}%;background:var(--${r.grp})"></i></span><span class="num">${f1(A.words?r.n/A.words*1000:0)}</span></div>`).join('')||'<p class="muted small">Chưa có lỗi.</p>';
  $('#cmp').innerHTML=grps.length<2?`<p class="muted">Hiện chỉ có nhóm ${esc(grps[0]||'')}. Nhập bài của nhóm khác (ví dụ M03) ở bước 1 để so sánh.</p>${cmpTable(grps,scored,errSrc)}`:cmpTable(grps,scored,errSrc);
  const byB=scored.slice().sort((a,b)=>b10(b.s)-b10(a.s));
  const row=x=>`<tr><td><a href="#cham" data-open="${esc(x.e.id)}">${esc(who(x.e))}</a><div class="small muted">${esc(x.e.grp)} · T${x.e.week}${x.s.off?'':' · điểm tạm'}</div></td><td class="num">${f1(b10(x.s))}</td><td>${lvl(b10(x.s))}</td><td class="small">${CRIT.map(k=>k+' '+x.s[k]).join(' · ')}</td></tr>`;
  const bestBy=CRIT.map(k=>{const t=scored.slice().sort((a,b)=>c10(b.s,k)-c10(a.s,k))[0];return t?`<li><b class="c-${k}">${k}</b>: <a href="#cham" data-open="${esc(t.e.id)}">${esc(who(t.e))}</a> (${t.s[k]}/${t.s.scale})</li>`:''}).join('');
  $('#exem').innerHTML=`<h3 class="small">Điểm cao nhất</h3><table class="stack"><thead><tr><th>Bài</th><th class="num">/10</th><th>Bậc</th><th>Tiêu chí</th></tr></thead><tbody>${byB.slice(0,3).map(row).join('')}</tbody></table><h3 class="small" style="margin-top:12px">Cần hỗ trợ nhiều nhất</h3><table class="stack"><thead><tr><th>Bài</th><th class="num">/10</th><th>Bậc</th><th>Tiêu chí</th></tr></thead><tbody>${byB.slice(-3).reverse().map(row).join('')}</tbody></table><h3 class="small" style="margin-top:12px">Bài mẫu theo từng tiêu chí</h3><ul class="small">${bestBy}</ul>`;
  $$('#vDash [data-open]').forEach(a=>a.onclick=()=>{CUR=a.dataset.open});
}
function cmpTable(grps,scored,errSrc){
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const cols=grps.map(g=>{const l=scored.filter(x=>x.e.grp===g),A=agg(errSrc.filter(e=>e.grp===g),false);return{g,n:l.length,b:avg(l.map(x=>b10(x.s))),c:Object.fromEntries(CRIT.map(k=>[k,avg(l.map(x=>c10(x.s,k)))])),b1:pct(l.filter(x=>b10(x.s)>=4).length,l.length),b2:pct(l.filter(x=>b10(x.s)>=6).length,l.length),wc:avg(errSrc.filter(e=>e.grp===g).map(e=>e.wc)),e:A.words?A.total/A.words*1000:null,eg:Object.fromEntries(CRIT.map(k=>[k,A.words?A.byG[k]/A.words*1000:null]))}});
  const tr=(lab,fn)=>`<tr><td>${lab}</td>${cols.map(c=>`<td class="num">${fn(c)}</td>`).join('')}</tr>`;
  return`<div class="scroll"><table><thead><tr><th>Chỉ số</th>${cols.map(c=>`<th class="num">${esc(c.g)}</th>`).join('')}</tr></thead><tbody>${tr('Số bài có điểm',c=>c.n)}${tr('Điểm TB /10',c=>f1(c.b))}${CRIT.map(k=>tr(`<span class="c-${k}">${k}</span> /10`,c=>f1(c.c[k]))).join('')}${tr('Đạt B1+',c=>c.b1)}${tr('Đạt B2+',c=>c.b2)}${tr('Số từ TB',c=>f1(c.wc))}${tr('Lỗi /1.000 từ',c=>f1(c.e))}${CRIT.map(k=>tr(`· lỗi ${k} /1.000 từ`,c=>f1(c.eg[k]))).join('')}</tbody></table></div>`;
}
