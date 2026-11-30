/* ============ 2. MARKING ============ */
function renderMark(){
  if(!$('#desk')){$('#vCham').innerHTML=`<div class="desk" id="desk"><aside class="queue" id="queue"></aside><div id="paperCol"></div><div class="panel" id="panel"></div></div>`}
  if(!Object.keys(S.essays).length){$('#vCham').innerHTML=loaded?emptyState():'<p class="muted">Đang tải dữ liệu…</p>';return}
  renderQueue();renderGrader();
}
function qList(){return essays().filter(e=>(!Q.unit||unitKey(e,'batch')===Q.unit)&&(!Q.status||e.status===Q.status)&&(!Q.q||(who(e)+' '+e.id+' '+(e.mssv||'')).toLowerCase().includes(Q.q.toLowerCase())))}
function renderQueue(){
  const el=$('#queue');if(!el)return;const all=essays().filter(e=>!Q.unit||unitKey(e,'batch')===Q.unit);const cnt=k=>all.filter(e=>e.status===k).length;
  const list=qList();if(!CUR||!S.essays[CUR])CUR=(list.find(e=>e.status!=='da')||list[0]||{}).id;
  el.innerHTML=`<div><label for="qU">Đợt chấm</label><select id="qU">${opts(units('batch').map(u=>[u.k,u.k+' ('+u.done+'/'+u.n+')']),Q.unit,'Tất cả đợt')}</select></div>
  <div class="row small">${['chua','dang','da','viet_lai'].map(k=>`<button class="sm${Q.status===k?' pri':''}" data-qs="${k}">${STATUS[k]} ${cnt(k)}</button>`).join('')}</div>
  <input id="qQ" placeholder="Tìm tên, mã bài…" value="${esc(Q.q)}" aria-label="Tìm bài">
  <div class="qlist">${list.map(e=>{const s=scoreOf(e,false);return`<button class="qi${e.id===CUR?' on':''}" data-id="${esc(e.id)}"><span class="n">${esc(who(e))}</span><span class="st st-${e.status}">${STATUS[e.status]}</span><span class="m">${esc(e.id)} · ${e.wc} từ</span><span class="m num">${s?f1(b10(s))+' · '+lvl(b10(s)):''}</span></button>`}).join('')||'<p class="muted small" style="padding:12px">Không có bài phù hợp.</p>'}</div>`;
  $('#qU').onchange=ev=>{Q.unit=ev.target.value;CUR=null;renderMark()};
  $$('#queue [data-qs]').forEach(b=>b.onclick=()=>{Q.status=Q.status===b.dataset.qs?'':b.dataset.qs;renderQueue()});
  $('#qQ').oninput=ev=>{Q.q=ev.target.value;const p=ev.target.selectionStart;renderQueue();const i=$('#qQ');i.focus();i.setSelectionRange(p,p)};
  $$('#queue .qi').forEach(b=>b.onclick=()=>{CUR=b.dataset.id;renderQueue();renderGrader();if(innerWidth<900)$('#paperCol').scrollIntoView({behavior:'smooth'})});
}
function highlight(e){
  const t=e.text||'',low=t.toLowerCase(),marks=[];
  (e.errors||[]).forEach((x,i)=>{if(x.st==='bo'||!x.src)return;const s=x.src.toLowerCase();let p=low.indexOf(s);while(p>=0&&marks.some(m=>p<m.b&&p+s.length>m.a))p=low.indexOf(s,p+1);if(p>=0)marks.push({a:p,b:p+s.length,x,i})});
  marks.sort((a,b)=>a.a-b.a);let out='',k=0;
  marks.forEach(m=>{out+=esc(t.slice(k,m.a))+`<mark tabindex="0" class="g-${codeOf(m.x.code).grp} s-${m.x.st}" data-ei="${m.i}" title="${esc(m.x.code+': '+(m.x.fix||''))}">${esc(t.slice(m.a,m.b))}<sup>${esc(m.x.code.replace(/^[A-Z]+_/,''))}</sup></mark>`;k=m.b});
  return out+esc(t.slice(k));
}
function renderGrader(){
  const e=S.essays[CUR],pc=$('#paperCol'),pn=$('#panel');if(!pc)return;
  if(!e){pc.innerHTML='<p class="muted">Chọn một bài ở danh sách bên trái.</p>';pn.innerHTML='';return}
  rendered[e.id]=e.upd;const r=R(),sc=e.scores&&e.scores.scale||r.scale,step=sc===r.scale?r.step:(sc>5?.5:.5);
  const cur=e.scores||{},dr=e.draft,s=scoreOf(e,false),nSug=(e.errors||[]).filter(x=>x.st==='goi_y').length;
  pc.innerHTML=`<article class="paper"><div class="phead"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${esc(who(e))} <span class="st st-${e.status}">${STATUS[e.status]}</span></h3><div class="small muted">${esc(e.id)} · ${esc(e.cls)} · Nhóm ${esc(e.grp)} · Tuần ${e.week} · Task ${e.task} · <b>${e.wc}</b> từ${e.mtld?' · MTLD '+e.mtld:''}${e.root?' · bản viết lại của '+esc(e.root):''}</div></div>
   <div class="row"><button class="sm" id="gPrev" aria-label="Bài trước">←</button><button class="sm" id="gNext">Bài chưa chấm tiếp →</button></div></div>
   <div class="small" style="margin-top:6px"><b>Đề:</b> ${esc(e.topic||'—')}</div>
   ${e.task==2&&e.wc<250?`<div class="note">Bài ${e.wc} từ, dưới mức 250 từ của Task 2.</div>`:''}${e.task==1&&e.wc<120?`<div class="note">Bài ${e.wc} từ, dưới mức 120 từ của Task 1.</div>`:''}
   ${e.tnote?`<div class="note">Ghi chú bản chép: ${esc(e.tnote)}</div>`:''}
   <div class="row small" style="margin-top:6px"><span class="muted">Bôi đen một đoạn trong bài để ghi lỗi.</span>${e.photoUrls&&e.photoUrls.length?`<button class="sm" id="gPh">Ảnh gốc (${e.photoUrls.length})</button>`:''}<button class="sm" id="gEditT">Sửa bản chép</button></div></div>
   <div id="phBox" hidden class="photos">${(e.photoUrls||[]).filter(u=>/^https:\/\//.test(u)).map(p=>`<img loading="lazy" alt="Ảnh bài viết gốc" src="${esc(p)}">`).join('')}</div>
   <div class="essay" id="essayText">${highlight(e)}</div>
   <div class="legend" style="padding:0 18px 14px">${CRIT.map(g=>`<span><i style="background:var(--${g})"></i>${g} · ${CVI[g]}</span>`).join('')}<span>— nét đứt: gợi ý chưa duyệt</span></div></article>`;
  pn.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Điểm theo rubric</h3><span class="small muted">${esc(r.name)}</span></div>
   ${dr&&full(dr)?`<div class="note small">${esc(dr.src||'Điểm tạm')}: ${CRIT.map(k=>k+' '+dr[k]).join(' · ')} /${dr.scale}. <button class="sm" id="gUseDr">Dùng làm điểm khởi đầu</button></div>`:''}
   ${CRIT.map(k=>{const v=cur[k];const vals=[];for(let x=0;x<=sc+1e-9;x+=step)vals.push(Math.round(x*10)/10);
     return`<div class="crit"><div class="h"><b class="c-${k}">${k} · ${CVI[k]}</b><span class="small muted">${CVS[k]}</span></div><div class="vals" role="group" aria-label="${k}">${vals.map(x=>`<button class="${v===x?'on':''}${dr&&dr[k]===x&&dr.scale===sc?' dr':''}" data-k="${k}" data-v="${x}">${String(x).replace('.',',')}</button>`).join('')}</div><div class="desc">${typeof v==='number'?esc(r.desc[k][lvIdx(v,sc)]):'Chưa chấm tiêu chí này.'}</div></div>`}).join('')}
   <div class="total"><div><div class="big">${s?f1(CRIT.reduce((a,k)=>a+s[k],0)):'–'}<span class="small muted">/${sc*4}</span></div><span class="small muted">tổng</span></div><div><div class="big">${s?f1(b10(s)):'–'}</div><span class="small muted">thang 10</span></div><div><div class="big c-TR">${s?lvl(b10(s)):'–'}</div><span class="small muted">bậc ước tính</span></div></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Ghi chú lỗi (${(e.errors||[]).filter(x=>x.st!=='bo').length})</h3>${nSug?`<button class="sm" id="gAccAll">Duyệt cả ${nSug} gợi ý</button>`:''}</div>
   <div id="errList">${(e.errors||[]).map((x,i)=>{const c=codeOf(x.code);return`<div class="err${x.st==='bo'?' bo':''}" id="er${i}"><span class="chip bg-${c.grp} c-${c.grp}">${esc(x.code)}</span><span><s>${esc(x.src)}</s> → <ins>${esc(x.fix||'')}</ins></span><span class="row">${x.st==='goi_y'?`<button class="sm" data-ok="${i}" title="Duyệt lỗi">✓</button>`:''}${x.st!=='bo'?`<button class="sm ghost" data-bo="${i}" title="Bỏ qua">✕</button>`:`<button class="sm ghost" data-ok="${i}">Khôi phục</button>`}<button class="sm ghost" data-ed="${i}" title="Sửa">✎</button></span><span class="fx small muted">${esc(c.label)}${x.note?' — '+esc(x.note):''}${x.st==='goi_y'?' · <b>gợi ý'+(x.by==='claude'?' của Claude':'')+'</b>':''}</span></div>`}).join('')||'<p class="small muted">Chưa có lỗi nào.</p>'}</div>
   <details id="addErr" open style="margin-top:10px"><summary>Thêm lỗi</summary><div class="grid" style="gap:8px;margin-top:8px"><div><label for="nSrc">Đoạn sai (bôi đen trong bài để điền nhanh)</label><input id="nSrc"></div><div class="fl"><div><label for="nCode">Mã lỗi</label><select id="nCode">${codeOpts(H.lastCode||'G_SVA')}</select></div><div><label for="nFix">Sửa thành</label><input id="nFix"></div></div><div><label for="nNote">Giải thích cho sinh viên</label><input id="nNote" placeholder="Để trống sẽ dùng quy tắc mặc định của mã lỗi"></div><button class="pri" id="nAdd">Ghi lỗi</button></div></details></div>
  <div class="card"><h3>Phản hồi cá nhân</h3>
   <div class="tpls">${tplFor(e).map(t=>`<button class="sm" data-tp="${esc(t.id)}" title="Chèn mẫu"><b class="c-${t.c==='ALL'?'TR':t.c}">${t.c==='ALL'?'Chung':t.c}</b> ${esc(t.t.slice(0,58))}…</button>`).join('')}</div>
   <textarea id="gFb" style="min-height:150px" placeholder="Nhận xét cho sinh viên">${esc(e.feedback||'')}</textarea>
   <div class="row" style="margin-top:8px"><button class="sm" id="gAuto">Soạn tự động từ điểm và lỗi</button></div></div>
  <div class="card"><h3>Hoàn tất</h3>${nSug?`<div class="note small">Còn ${nSug} gợi ý lỗi chưa duyệt; gợi ý không được tính vào tổng hợp chính thức.</div>`:''}
   <div class="row"><button class="pri" id="gDone">Hoàn tất chấm</button><button class="red" id="gRe">Cần viết lại</button><button id="gDraft">Lưu nháp</button></div>
   <div class="row" style="margin-top:8px"><button class="sm" id="gRev">Nhập bản viết lại</button><button class="sm" id="gDel">Xóa bài</button></div>
   <h3 style="margin-top:14px">Lịch sử phản hồi</h3>${(e.history||[]).slice().reverse().map((h,i)=>`<div class="hist"><b>${dt(h.ts)}</b> · ${STATUS[h.status]||h.status} · ${h.band!=null?f1(h.band)+'/10':''}<div class="muted">${esc((h.feedback||'').slice(0,140))}${(h.feedback||'').length>140?'…':''}</div><button class="sm ghost" data-hr="${(e.history.length-1-i)}">Khôi phục nhận xét này</button></div>`).join('')||'<p class="small muted">Chưa có phiên bản nào được lưu.</p>'}</div>`;
  bindGrader(e,sc);
}
function tplFor(e){const s=e.scores||{},sc=e.scores&&e.scores.scale||R().scale;return S.settings.templates.filter(t=>{if(t.lv<0)return t.c==='ALL'||(t.c==='TR'&&e.task==1&&/Task 1/.test(t.t))||(e.task!=1&&!/Task 1/.test(t.t)&&t.c==='ALL');const v=s[t.c];return typeof v==='number'?tplLv(v,sc)===t.lv:t.lv===1})}
function touch(e){if(e.status==='chua')e.status='dang'}
function snapshot(e,status){e.history=e.history||[];const s=scoreOf(e,false);e.history.push({ts:now(),status,band:s?b10(s):null,scores:s?Object.fromEntries(CRIT.map(k=>[k,s[k]]).concat([['scale',s.scale]])):null,feedback:e.feedback||''});if(e.history.length>30)e.history=e.history.slice(-30)}
function bindGrader(e,sc){
  const re=()=>{save(e);renderGrader();renderQueue()};
  $('#gPrev').onclick=()=>{const l=qList(),i=l.findIndex(x=>x.id===e.id);if(i>0){CUR=l[i-1].id;renderQueue();renderGrader()}};
  $('#gNext').onclick=()=>{const l=qList(),i=l.findIndex(x=>x.id===e.id);const n=l.slice(i+1).concat(l.slice(0,i)).find(x=>!DONE(x.status));if(n){CUR=n.id;renderQueue();renderGrader();$('#paperCol').scrollIntoView({behavior:'smooth'})}else toast('Đã chấm hết các bài trong danh sách')};
  const ph=$('#gPh');ph&&(ph.onclick=()=>{const b=$('#phBox');b.hidden=!b.hidden});
  $('#gEditT').onclick=()=>{modal(`<h3>Sửa bản chép ${esc(e.id)}</h3><p class="small muted">Sửa lỗi chép (không sửa lỗi của sinh viên). Số từ sẽ được đếm lại.</p><textarea id="mT" style="min-height:300px">${esc(e.text)}</textarea><label for="mN" style="margin-top:8px">Ghi chú bản chép</label><input id="mN" value="${esc(e.tnote||'')}"><div class="row" style="margin-top:10px"><button class="pri" id="mS">Lưu</button><button id="mC">Hủy</button></div>`);$('#mC').onclick=closeModal;$('#mS').onclick=()=>{e.text=$('#mT').value;e.tnote=$('#mN').value;e.wc=wcount(e.text);closeModal();re()}};
  const ud=$('#gUseDr');ud&&(ud.onclick=()=>{const d=e.draft;e.scores={scale:d.scale};CRIT.forEach(k=>e.scores[k]=d[k]);touch(e);re()});
  $$('#panel .vals button').forEach(b=>b.onclick=()=>{e.scores=e.scores&&e.scores.scale===sc?e.scores:{scale:sc};e.scores[b.dataset.k]=+b.dataset.v;touch(e);re()});
  $('#essayText').addEventListener('mouseup',()=>{const s=String(getSelection()).trim();if(s&&s.length<300){$('#nSrc').value=s;$('#addErr').open=true;$('#nFix').value||($('#nFix').value=s);$('#nCode').focus()}});
  $('#essayText').addEventListener('touchend',()=>setTimeout(()=>{const s=String(getSelection()).trim();if(s&&s.length<300){$('#nSrc').value=s;$('#addErr').open=true}},300));
  $$('#essayText mark').forEach(m=>{const f=()=>{const el=$('#er'+m.dataset.ei);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}};m.onclick=f;m.onkeydown=ev=>{if(ev.key==='Enter')f()}});
  $('#nAdd').onclick=()=>{const src=$('#nSrc').value.trim();if(!src){toast('Nhập hoặc bôi đen đoạn sai');return}const code=$('#nCode').value;H.lastCode=code;e.errors=e.errors||[];e.errors.push({id:uid(),code,grp:codeOf(code).grp,src,fix:$('#nFix').value.trim(),note:$('#nNote').value.trim()||codeOf(code).rule,st:'ok',by:'gv'});touch(e);re()};
  $$('#errList [data-ok]').forEach(b=>b.onclick=()=>{e.errors[+b.dataset.ok].st='ok';touch(e);re()});
  $$('#errList [data-bo]').forEach(b=>b.onclick=()=>{e.errors[+b.dataset.bo].st='bo';touch(e);re()});
  $$('#errList [data-ed]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ed,x=e.errors[i];modal(`<h3>Sửa ghi chú lỗi</h3><div class="grid" style="gap:8px"><div><label for="eS">Đoạn sai</label><input id="eS" value="${esc(x.src)}"></div><div><label for="eC">Mã lỗi</label><select id="eC">${codeOpts(x.code)}</select></div><div><label for="eF">Sửa thành</label><input id="eF" value="${esc(x.fix||'')}"></div><div><label for="eN">Giải thích</label><textarea id="eN" style="min-height:70px">${esc(x.note||'')}</textarea></div></div><div class="row" style="margin-top:10px"><button class="pri" id="eOk">Lưu và duyệt</button><button id="eDel">Xóa hẳn</button><button id="eNo">Hủy</button></div>`);$('#eNo').onclick=closeModal;$('#eDel').onclick=()=>{e.errors.splice(i,1);closeModal();re()};$('#eOk').onclick=()=>{Object.assign(x,{src:$('#eS').value.trim(),code:$('#eC').value,grp:codeOf($('#eC').value).grp,fix:$('#eF').value.trim(),note:$('#eN').value.trim(),st:'ok'});touch(e);closeModal();re()}});
  const aa=$('#gAccAll');aa&&(aa.onclick=()=>{e.errors.forEach(x=>{if(x.st==='goi_y')x.st='ok'});touch(e);re()});
  $$('#panel [data-tp]').forEach(b=>b.onclick=()=>{const t=S.settings.templates.find(x=>x.id===b.dataset.tp);const ta=$('#gFb');ta.value=(ta.value.trim()?ta.value.trim()+'\n':'')+t.t;e.feedback=ta.value;touch(e);save(e)});
  $('#gFb').oninput=ev=>{e.feedback=ev.target.value;touch(e);save(e)};
  $('#gAuto').onclick=()=>{$('#gFb').value=autoFeedback(e);e.feedback=$('#gFb').value;touch(e);save(e)};
  const finish=async st=>{if(!full(e.scores)){toast('Chấm đủ 4 tiêu chí trước khi hoàn tất');return}if(!e.feedback.trim()){if(!(await ask('Bài chưa có nhận xét. Soạn tự động rồi hoàn tất?','Soạn & hoàn tất')))return;e.feedback=autoFeedback(e)}
    if(st==='viet_lai'&&!/viết lại/i.test(e.feedback))e.feedback+='\n'+(S.settings.templates.find(t=>t.c==='ALL')||{t:''}).t;e.status=st;snapshot(e,st);save(e,true);toast(st==='da'?'Đã hoàn tất chấm':'Đã đánh dấu cần viết lại');renderGrader();renderQueue()};
  $('#gDone').onclick=()=>finish('da');$('#gRe').onclick=()=>finish('viet_lai');
  $('#gDraft').onclick=()=>{touch(e);snapshot(e,'dang');save(e,true);toast('Đã lưu nháp');renderGrader();renderQueue()};
  $$('#panel [data-hr]').forEach(b=>b.onclick=()=>{e.feedback=e.history[+b.dataset.hr].feedback;save(e);renderGrader()});
  $('#gDel').onclick=async()=>{if(!(await ask('Xóa bài '+e.id+'? Thao tác không hoàn tác.','Xóa')))return;await removeEssay(e.id);CUR=null;renderMark()};
  $('#gRev').onclick=()=>{modal(`<h3>Bản viết lại của ${esc(who(e))}</h3><p class="small muted">Tạo một bài mới liên kết với bài gốc để theo dõi tiến bộ.</p><div class="fl"><div><label for="rvW">Tuần</label><input id="rvW" type="number" value="${(+e.week||1)+1}"></div><div><label for="rvG">Nhóm</label><input id="rvG" value="${esc(e.grp)}"></div></div><label for="rvT" style="margin-top:8px">Bài viết lại</label><textarea id="rvT" style="min-height:240px"></textarea><div class="row" style="margin-top:10px"><button class="pri" id="rvOk">Tạo bài viết lại</button><button id="rvNo">Hủy</button></div>`);$('#rvNo').onclick=closeModal;
    $('#rvOk').onclick=()=>{const t=$('#rvT').value.trim();if(!t){toast('Chưa có nội dung');return}const root=e.root||e.id;let n=2,id;do{id=root+'_v'+n++}while(S.essays[id]);const ne={id,root,cls:e.cls,grp:$('#rvG').value.trim()||e.grp,week:+$('#rvW').value||e.week,task:e.task,topic:e.topic,label:e.label,name:e.name,mssv:e.mssv,text:t,wc:wcount(t),complete:true,status:'chua',errors:[],history:[],revisions:[],feedback:'',scores:null,draft:null,photos:[]};save(ne,true);closeModal();CUR=id;toast('Đã tạo '+id);setTimeout(()=>{renderQueue();renderGrader()},100)}};
}
function autoFeedback(e){
  const s=scoreOf(e,true);const E=errs(e,false);const cnt={};E.forEach(x=>cnt[x.code]=(cnt[x.code]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3);
  if(!s)return 'Bài đã được đọc. Giáo viên sẽ bổ sung điểm và nhận xét.';
  const sorted=CRIT.slice().sort((a,b)=>s[b]-s[a]);const best=sorted[0],weak=sorted.slice(2).reverse();
  const tp=(k)=>(S.settings.templates.find(t=>t.c===k&&t.lv===tplLv(s[k],s.scale))||{}).t||'';
  let out=`Điểm: ${CRIT.map(k=>k+' '+String(s[k]).replace('.',',')).join(' · ')} (/${s.scale} mỗi tiêu chí) ≈ ${f1(b10(s))}/10, bậc ước tính ${lvl(b10(s))}.\n`;
  out+=`Điểm mạnh: ${CVI[best]} (${best}). ${tp(best)}\n`;
  out+=`Ưu tiên cải thiện:\n`+weak.map(k=>`• ${CVI[k]} (${k}): ${tp(k)}`).join('\n')+'\n';
  if(top.length){out+='Lỗi cần sửa nhiều nhất:\n'+top.map(([c,n])=>{const ex=E.find(x=>x.code===c);return`• ${codeOf(c).label} (${n} lần) — ví dụ: “${ex.src}” → “${ex.fix}”. ${codeOf(c).rule}`}).join('\n')}
  if(e.task==2&&e.wc<250)out+=`\nBài mới có ${e.wc} từ; Task 2 cần tối thiểu 250 từ.`;
  return out.trim();
}
