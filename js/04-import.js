/* ============ 1. IMPORT ============ */
function renderImport(){
  const u=units('batch');
  $('#vNhap').innerHTML=`<div class="grid g2">
  <div class="card"><h3>Thông tin đợt chấm</h3><p class="small muted">Áp dụng cho mọi bài nhập ở các ô bên cạnh.</p>
   <div class="fl"><div><label for="iCls">Lớp / học phần</label><input id="iCls" value="${esc(uniq('cls')[0]||'FL012H')}"></div><div><label for="iGrp">Nhóm</label><input id="iGrp" value="M03"></div><div><label for="iWeek">Tuần</label><input id="iWeek" type="number" min="1" value="1"></div><div><label for="iTask">Task</label><select id="iTask"><option value="1">Task 1 – thư</option><option value="2" selected>Task 2 – luận</option></select></div></div>
   <div style="margin-top:10px"><label for="iTopic">Đề bài</label><input id="iTopic" value="Advantages and disadvantages of studying English online"></div>
   ${Object.keys(S.essays).length?'':'<div style="margin-top:14px">'+emptyState()+'</div>'}
  </div>
  <div class="card"><h3>Nhập một bài</h3><div><label for="iLab">Mã bài (không nhập họ tên, MSSV)</label><input id="iLab" placeholder="VD: SV 07"></div>
   <div style="margin-top:8px"><label for="iText">Bài viết</label><textarea id="iText" placeholder="Dán nguyên văn bài viết, giữ nguyên lỗi"></textarea></div><div class="row" style="margin-top:8px"><button class="pri" id="iAdd">Thêm bài</button><span class="small muted" id="iWc"></span></div></div>
  <div class="card"><h3>Tải lên nhiều bài</h3>
   <label for="iTxt">Nhiều file .txt – mỗi file một bài, tên file là mã bài</label><input id="iTxt" type="file" accept=".txt,text/plain" multiple>
   <label for="iCsv" style="margin-top:12px">Hoặc một file CSV (cột: id, lop, nhom, tuan, task, de_bai, ma_bai, bai_viet; tùy chọn TR, CC, LR, GRA). Cột họ tên, MSSV nếu có sẽ bị bỏ qua.</label><input id="iCsv" type="file" accept=".csv,text/csv">
   <label for="iPaste" style="margin-top:12px">Hoặc dán nhiều bài, ngăn cách bằng một dòng ===</label><textarea id="iPaste" style="min-height:80px"></textarea><button id="iPasteBtn" style="margin-top:6px">Tách và thêm</button></div>
  <div class="card"><h3>Khôi phục & ẩn danh</h3>
   <p class="small muted">Site chỉ lưu mã bài. Hãy giữ bảng đối chiếu mã bài với họ tên sinh viên trên máy của bạn. Khi khôi phục, họ tên và MSSV có trong tệp sẽ tự bị xóa.</p>
   <label for="iBack" style="margin-top:8px">Khôi phục bản sao lưu (.json đã xuất từ trang này)</label><input id="iBack" type="file" accept=".json,application/json"></div>
  </div>
  <h3 style="margin-top:22px">Các đợt chấm hiện có</h3>
  <div class="scroll"><table class="stack"><thead><tr><th>Đợt (nhóm · tuần)</th><th>Lớp</th><th>Task</th><th class="num">Số bài</th><th class="num">Đã chấm</th><th>Tiến độ</th><th></th></tr></thead><tbody>
  ${u.map(x=>`<tr><td><b>${esc(x.k)}</b></td><td>${esc([...x.cls].join(', '))}</td><td>${[...x.tasks].map(t=>'Task '+t).join(', ')}</td><td class="num">${x.n}</td><td class="num">${x.done}</td><td style="min-width:120px"><div class="meter"><i style="width:${x.done/x.n*100}%"></i></div></td><td><div class="row"><button class="sm" data-move="${esc(x.k)}">Đổi nhóm/tuần</button><button class="sm" data-del="${esc(x.k)}">Xóa đợt</button></div></td></tr>`).join('')||'<tr><td colspan="7" class="muted">Chưa có đợt nào.</td></tr>'}
  </tbody></table></div>`;
  const base=()=>({cls:$('#iCls').value.trim()||'Lớp',grp:$('#iGrp').value.trim()||'Nhóm',week:+$('#iWeek').value||1,task:+$('#iTask').value,topic:$('#iTopic').value.trim()});
  const mk=(o)=>{let id=(o.id||'').replace(/[^A-Za-z0-9_-]/g,'_').slice(0,60)||(o.grp+'_T'+o.task+'_'+uid());while(S.essays[id])id+='_b';const e=Object.assign({id,label:o.label||id,text:'',status:'chua',errors:[],history:[],revisions:[],feedback:'',scores:null,draft:null,photos:[]},o,{id});e.wc=wcount(e.text);e.complete=true;return e};
  $('#iText').oninput=()=>{$('#iWc').textContent=wcount($('#iText').value)+' từ'};
  $('#iAdd').onclick=()=>{const t=$('#iText').value.trim();if(!t){toast('Chưa có nội dung bài');return}const e=mk(Object.assign(base(),{label:$('#iLab').value.trim(),text:t}));save(e,true);toast('Đã thêm '+e.id);$('#iText').value='';$('#iLab').value='';renderImport()};
  $('#iTxt').onchange=async ev=>{const fs=[...ev.target.files];for(const f of fs){const t=await f.text();save(mk(Object.assign(base(),{id:f.name.replace(/\.[^.]+$/,''),label:f.name.replace(/\.[^.]+$/,''),text:t.trim()})),true)}toast('Đã thêm '+fs.length+' bài');setTimeout(renderImport,200)};
  $('#iCsv').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;const rows=parseCSV(await f.text());let n=0;const b=base(),sc=R().scale;
    rows.forEach(r=>{const txt=r.bai_viet||r.text||r.text_original_transcription||'';if(!txt.trim())return;const o=Object.assign({},b,{id:r.id||r.essay_id,cls:r.lop||r.class||b.cls,grp:r.nhom||r.group||b.grp,week:+(r.tuan||r.week)||b.week,task:+r.task||b.task,topic:r.de_bai||r.topic||b.topic,label:r.ma_bai||r.label||r.id||r.essay_id,text:txt.trim()});
      if(['tr','cc','lr','gra'].every(k=>r[k]!==undefined&&r[k]!==''))o.draft={TR:+r.tr,CC:+r.cc,LR:+r.lr,GRA:+r.gra,scale:sc,src:'Điểm nhập từ CSV'};save(mk(o),true);n++});toast('Đã thêm '+n+' bài từ CSV');setTimeout(renderImport,200)};
  $('#iPasteBtn').onclick=()=>{const parts=$('#iPaste').value.split(/\n\s*={3,}\s*\n/).map(s=>s.trim()).filter(Boolean);parts.forEach((t,i)=>save(mk(Object.assign(base(),{label:'Bài '+(i+1),text:t})),true));toast('Đã thêm '+parts.length+' bài');$('#iPaste').value='';setTimeout(renderImport,200)};
  $('#iBack').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;let d;try{d=JSON.parse(await f.text())}catch{toast('Tệp không hợp lệ');return}const list=(d.essays||[]).map(e=>{delete e.name;delete e.mssv;delete e.photos;return e});if(!(await ask('Khôi phục '+list.length+' bài'+(d.settings?' và cấu hình':'')+'? Bài trùng mã sẽ bị ghi đè.','Khôi phục')))return;if(d.settings){S.settings=Object.assign(clone(DEF),d.settings);saveSettings()}if(await saveMany(list))toast('Đã khôi phục '+list.length+' bài');renderImport()};
  $$('#vNhap [data-del]').forEach(b=>b.onclick=async()=>{const k=b.dataset.del,l=inUnit('batch',k);if(!(await ask('Xóa '+l.length+' bài của đợt '+k+'? Nên xuất sao lưu trước.','Xóa đợt')))return;for(const e of l)await removeEssay(e.id);toast('Đã xóa đợt '+k);renderImport()});
  $$('#vNhap [data-move]').forEach(b=>b.onclick=()=>{const k=b.dataset.move,l=inUnit('batch',k);modal(`<h3>Đổi thông tin đợt ${esc(k)}</h3><div class="fl"><div><label for="mvG">Nhóm</label><input id="mvG" value="${esc(l[0].grp)}"></div><div><label for="mvW">Tuần</label><input id="mvW" type="number" value="${l[0].week}"></div><div><label for="mvC">Lớp</label><input id="mvC" value="${esc(l[0].cls)}"></div></div><div class="row" style="margin-top:12px"><button class="pri" id="mvOk">Cập nhật ${l.length} bài</button><button id="mvNo">Hủy</button></div>`);$('#mvNo').onclick=closeModal;$('#mvOk').onclick=()=>{l.forEach(e=>{e.grp=$('#mvG').value.trim()||e.grp;e.week=+$('#mvW').value||e.week;e.cls=$('#mvC').value.trim()||e.cls;save(e)});closeModal();toast('Đã cập nhật');setTimeout(renderImport,100)}});
}
