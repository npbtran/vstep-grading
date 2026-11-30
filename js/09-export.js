/* ============ 8. EXPORT ============ */
function renderExport(){
  const v=$('#vXuat');const L0=filtered();
  v.innerHTML=`<div class="card soft"><div class="fl"><div><label for="xC">Lớp</label><select id="xC">${opts(uniq('cls'),F.cls,'Tất cả')}</select></div><div><label for="xG">Nhóm</label><select id="xG">${opts(uniq('grp'),F.grp,'Tất cả')}</select></div><div><label for="xW">Tuần</label><select id="xW">${opts(uniq('week').map(w=>[w,'Tuần '+w]),F.week,'Tất cả')}</select></div></div><p class="small muted" style="margin:8px 0 0">${L0.length} bài trong phạm vi xuất (dùng chung bộ lọc với Dashboard).</p></div>
  <div class="grid g3" style="margin-top:16px">
   <div class="card"><h3>Báo cáo nhóm</h3><p class="small muted">Tổng quan điểm, so sánh nhóm, lỗi phổ biến – ẩn danh. Mở bằng trình duyệt hoặc Word.</p><button class="pri" id="xRep">Tải báo cáo (.html)</button></div>
   <div class="card"><h3>Bảng điểm & dữ liệu phân tích</h3><p class="small muted">Mỗi dòng một bài: điểm 4 tiêu chí, thang 10, bậc, số từ, MTLD, số lỗi theo tiêu chí và trên 1.000 từ.</p><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="xName" style="width:auto;min-height:0">Kèm họ tên, MSSV</label><button class="pri" id="xData">Tải dữ liệu (.csv)</button></div>
   <div class="card"><h3>Danh sách lỗi chi tiết</h3><p class="small muted">Mỗi dòng một lỗi: bài, mã, tiêu chí, đoạn sai, bản sửa, giải thích, trạng thái duyệt.</p><button class="pri" id="xErr">Tải danh sách lỗi (.csv)</button></div>
   <div class="card"><h3>Phản hồi cá nhân</h3><p class="small muted">Nhận xét mới nhất và lịch sử phản hồi của từng bài.</p><button class="pri" id="xFb">Tải phản hồi (.csv)</button></div>
   <div class="card"><h3>Sao lưu toàn bộ</h3><p class="small muted">Bài, điểm, lỗi, lịch sử và cấu hình – dùng để khôi phục hoặc chuyển sang đợt sau.</p><button class="pri" id="xBak">Tải sao lưu (.json)</button></div>
   <div class="card"><h3>Học liệu</h3><p class="small muted">Worksheet, phiếu sửa bài, slide và lộ trình được tải ở bước 5 và 6.</p><a href="#hoclieu"><button>Mở Học liệu</button></a></div></div>`;
  [['xC','cls'],['xG','grp'],['xW','week']].forEach(([id,k])=>$('#'+id).onchange=ev=>{F[k]=ev.target.value;renderExport()});
  const tag=[F.cls,F.grp,F.week&&'T'+F.week].filter(Boolean).join('_')||'tat_ca';
  $('#xData').onclick=()=>{const nm=$('#xName').checked;offer('du_lieu_phan_tich_'+tag+'.csv',toCSV([['essay_id'].concat(nm?['ho_ten','mssv']:[],['lop','nhom','tuan','task','trang_thai','nguon_diem','thang','TR','CC','LR','GRA','tong','thang10','bac','so_tu','MTLD','loi_TR','loi_CC','loi_LR','loi_GRA','tong_loi','loi_tren_1000_tu','bai_goc'])].concat(L0.map(e=>{const s=scoreOf(e,true),E=errs(e,false),g={TR:0,CC:0,LR:0,GRA:0};E.forEach(x=>g[codeOf(x.code).grp]++);return[e.id].concat(nm?[e.name||'',e.mssv||'']:[],[e.cls,e.grp,e.week,e.task,STATUS[e.status],s?(s.off?'chinh_thuc':'tam_thoi'):'',s?s.scale:'',s?s.TR:'',s?s.CC:'',s?s.LR:'',s?s.GRA:'',s?CRIT.reduce((a,k)=>a+s[k],0):'',s?b10(s):'',s?lvl(b10(s)):'',e.wc,e.mtld||'',g.TR,g.CC,g.LR,g.GRA,E.length,e.wc?f1(E.length/e.wc*1000):'',e.root||''])}))))};
  $('#xErr').onclick=()=>offer('danh_sach_loi_'+tag+'.csv',toCSV([['essay_id','nhom','tuan','ma_loi','tieu_chi','loai_loi','doan_sai','ban_sua','giai_thich','trang_thai','nguon']].concat(L0.flatMap(e=>(e.errors||[]).map(x=>[e.id,e.grp,e.week,x.code,codeOf(x.code).grp,codeOf(x.code).label,x.src,x.fix,x.note,{ok:'da_duyet',goi_y:'goi_y',bo:'bo_qua'}[x.st],x.by]))))) ;
  $('#xFb').onclick=()=>offer('phan_hoi_'+tag+'.csv',toCSV([['essay_id','trang_thai','nhan_xet_moi_nhat','so_lan_luu','lich_su']].concat(L0.map(e=>[e.id,STATUS[e.status],e.feedback||'',(e.history||[]).length,(e.history||[]).map(h=>dt(h.ts)+' ['+(STATUS[h.status]||h.status)+'] '+(h.feedback||'')).join(' || ')]))));
  $('#xBak').onclick=()=>offer('sao_luu_cham_vstep_'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({exported:now(),settings:S.settings,essays:L0},null,1));
  $('#xRep').onclick=()=>{const sc=L0.map(e=>({e,s:scoreOf(e,F.prov)})).filter(x=>x.s),grps=[...new Set(L0.map(e=>e.grp))].sort();const errSrc=L0.filter(e=>DONE(e.status));const A=agg(errSrc,false);
    const body=`<h1>Báo cáo chấm VSTEP Writing</h1><p class="meta">${esc(tag.replace(/_/g,' · '))} · ${L0.length} bài · ${L0.filter(e=>DONE(e.status)).length} đã chấm · xuất ${dt(now())}${F.prov?' · bài chưa chấm dùng điểm tạm thời (AI hỗ trợ)':''}</p>
    <h2>So sánh nhóm</h2>${cmpTable(grps,sc,errSrc).replace(/<span class="c-\w+">|<\/span>/g,'').replace(/class="[^"]*"/g,'')}
    <h2>Phân bố bậc</h2><table><tr>${['Dưới B1','B1','B2','C1'].map(l=>`<th>${l}</th>`).join('')}</tr><tr>${['Dưới B1','B1','B2','C1'].map(l=>`<td>${sc.filter(x=>lvl(b10(x.s))===l).length}</td>`).join('')}</tr></table>
    <h2>Lỗi phổ biến (lỗi đã duyệt trong bài đã chấm)</h2>${A.rows.length?`<table><tr><th>Mã</th><th>Loại lỗi</th><th>Tiêu chí</th><th>Số lần</th><th>Số bài</th><th>/1.000 từ</th><th>Ví dụ</th></tr>${A.rows.map(r=>`<tr><td>${esc(r.code)}</td><td>${esc(codeOf(r.code).label)}</td><td>${r.grp}</td><td>${r.n}</td><td>${r.ess.size}</td><td>${f1(A.words?r.n/A.words*1000:0)}</td><td>${r.ex[0]?esc(r.ex[0].src)+' → '+esc(r.ex[0].fix):''}</td></tr>`).join('')}</table>`:'<p>Chưa có bài đã chấm xong.</p>'}
    <h2>Ưu tiên giảng dạy</h2><ol>${weakOf(L0).map(w=>`<li>${w[0]} · ${CVI[w[0]]}: TB ${f1(w[1])}/10 – ${esc(MOD[w[0]].a[0])}</li>`).join('')}</ol>`;
    offer('bao_cao_'+tag+'.html',wrapDoc('Báo cáo chấm VSTEP',body))};
}

/* ============ boot ============ */
VIEWS={quantri:renderAdmin,nhap:renderImport,cham:renderMark,tonghop:renderSummary,dashboard:renderDash,hoclieu:renderMat,lotrinh:renderRoad,mau:renderTpl,xuat:renderExport};
initStore();
