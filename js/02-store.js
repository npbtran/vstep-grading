/* ============ state & storage (Supabase) ============ */
let S={settings:clone(DEF),essays:{}},SB=null,DL=null,AI=null,loaded=false;
let ME=null,PROFILE=null,VIEWAS=null,READONLY=false;
const dirty=new Set(),timers={};
let CUR=null,VIEW='cham',rendered={};
const Q={unit:'',status:'',q:''};
const F={cls:'',grp:'',week:'',task:'',crit:'',code:'',prov:true};
const T={mode:'batch',unit:'',sug:false};
const H={mode:'batch',unit:'',sug:false,top:5,type:'ws',stu:''};
const L={mode:'batch',unit:'',stu:'',weeks:6};
function setSave(t,ok){const s=$('#saveState');s.classList.toggle('off',!ok);s.lastElementChild.textContent=t}
const roMsg=()=>toast('Đang xem dữ liệu của giáo viên khác: chỉ xem, không sửa.');
const row=e=>({owner:ME.id,id:e.id,data:e,updated_at:new Date().toISOString()});
function save(e,quick){
  if(READONLY){roMsg();return}
  e.upd=Date.now();S.essays[e.id]=e;dirty.add(e.id);clearTimeout(timers[e.id]);
  timers[e.id]=setTimeout(async()=>{setSave('Đang lưu…',true);const {error}=await SB.from('grading_essays').upsert(row(S.essays[e.id]));
    if(error){setSave('Lỗi lưu',false);toast('Chưa lưu được: '+error.message)}else setSave('Đã lưu',true);dirty.delete(e.id)},quick?50:700);
}
async function saveMany(list){if(READONLY){roMsg();return}list.forEach(e=>{e.upd=Date.now();S.essays[e.id]=e});for(let i=0;i<list.length;i+=200){const {error}=await SB.from('grading_essays').upsert(list.slice(i,i+200).map(row));if(error){toast('Lỗi lưu: '+error.message);return false}}setSave('Đã lưu '+list.length+' bài',true);return true}
let stimer;function saveSettings(){if(READONLY){roMsg();return}clearTimeout(stimer);stimer=setTimeout(async()=>{const {error}=await SB.from('grading_settings').upsert({owner:ME.id,data:S.settings,updated_at:new Date().toISOString()});if(error)toast('Chưa lưu được cấu hình');else setSave('Đã lưu cấu hình',true)},500)}
async function removeEssay(id){if(READONLY){roMsg();return}delete S.essays[id];const {error}=await SB.from('grading_essays').delete().eq('owner',ME.id).eq('id',id);if(error)toast('Chưa xóa được')}
async function loadData(uid){
  const out=[];for(let from=0;;from+=1000){const {data,error}=await SB.from('grading_essays').select('id,data').eq('owner',uid).range(from,from+999);if(error)throw error;out.push(...data);if(data.length<1000)break}
  S.essays={};out.forEach(r=>S.essays[r.id]=r.data);
  const {data:st}=await SB.from('grading_settings').select('data').eq('owner',uid).maybeSingle();
  S.settings=Object.assign(clone(DEF),st&&st.data||{});loaded=true;CUR=null;
}
function authBox(html){$('main').hidden=true;$('#nav').hidden=true;const a=$('#auth');a.hidden=false;a.innerHTML=html}
function showAuth(msg){
  setSave('Chưa đăng nhập',false);
  authBox(`<div class="card auth"><h2>Đăng nhập</h2><p class="muted small">Dành cho giáo viên. Sử dụng miễn phí.</p>${msg?`<div class="note">${esc(msg)}</div>`:''}
  <form id="fLogin"><label for="aE">Email</label><input id="aE" type="email" autocomplete="email" required><label for="aP" style="margin-top:10px">Mật khẩu (ít nhất 8 ký tự)</label><input id="aP" type="password" autocomplete="current-password" minlength="8" required>
  <div class="row" style="margin-top:14px"><button class="pri" type="submit">Đăng nhập</button><button type="button" id="aUp">Tạo tài khoản mới</button><button type="button" class="ghost" id="aFg">Quên mật khẩu</button></div></form><div id="aMsg" class="small" style="margin-top:10px"></div></div>`);
  const em=()=>$('#aE').value.trim(),pw=()=>$('#aP').value,say=t=>{$('#aMsg').textContent=t};
  $('#fLogin').onsubmit=async ev=>{ev.preventDefault();say('Đang đăng nhập…');const {data,error}=await SB.auth.signInWithPassword({email:em(),password:pw()});if(error){say(/confirm/i.test(error.message)?'Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư.':'Sai email hoặc mật khẩu.');return}afterLogin(data.user)};
  $('#aUp').onclick=async()=>{if(!em()||pw().length<8){say('Nhập email và mật khẩu ít nhất 8 ký tự, rồi bấm Tạo tài khoản mới.');return}say('Đang tạo tài khoản…');const {data,error}=await SB.auth.signUp({email:em(),password:pw(),options:{emailRedirectTo:location.origin+location.pathname}});if(error){say('Không tạo được: '+error.message);return}if(data.session)afterLogin(data.user);else say('Đã gửi thư xác nhận tới '+em()+'. Mở thư, bấm liên kết, rồi quay lại đăng nhập.')};
  $('#aFg').onclick=async()=>{if(!em()){say('Nhập email trước.');return}const {error}=await SB.auth.resetPasswordForEmail(em(),{redirectTo:location.origin+location.pathname});say(error?'Không gửi được: '+error.message:'Đã gửi thư đặt lại mật khẩu tới '+em()+'.')};
}
function showNewPassword(){authBox(`<div class="card auth"><h2>Đặt mật khẩu mới</h2><form id="fNp"><label for="nP">Mật khẩu mới (ít nhất 8 ký tự)</label><input id="nP" type="password" minlength="8" autocomplete="new-password" required><button class="pri" style="margin-top:12px" type="submit">Lưu mật khẩu</button></form><div id="npMsg" class="small"></div></div>`);
  $('#fNp').onsubmit=async ev=>{ev.preventDefault();const {data,error}=await SB.auth.updateUser({password:$('#nP').value});if(error){$('#npMsg').textContent=error.message;return}afterLogin(data.user)}}
const TERMS_V=2;
const DISCLAIMER='Điểm và bậc trên site chỉ là ước tính phục vụ dạy học, không phải kết quả thi VSTEP chính thức.';
function showTerms(p){
  authBox(`<div class="card auth"><h2>Điều khoản sử dụng</h2>
  <ol class="small terms"><li>Site <b>Sổ chấm VSTEP Writing</b> do TS. Nguyễn Phương Bảo Trân (Khoa Ngoại ngữ, Trường Đại học Cần Thơ) xây dựng và vận hành để hỗ trợ dạy học. Giáo viên được sử dụng miễn phí sau khi chủ site duyệt tài khoản.</li>
  <li>Dữ liệu bạn nhập (bài viết, điểm, ghi chú lỗi, nhận xét) được lưu trên máy chủ Supabase đặt tại Singapore. Mỗi giáo viên chỉ thấy dữ liệu của mình.</li>
  <li><b>Chủ site có quyền xem dữ liệu bạn nhập</b> để hỗ trợ kỹ thuật, cải tiến site và tổng hợp thống kê chung. Mỗi lần chủ site mở dữ liệu của bạn đều được ghi nhật ký; bạn xem nhật ký này trong mục Tài khoản.</li>
  <li><b>Không nhập họ tên, MSSV, email hay thông tin định danh sinh viên.</b> Chỉ dùng mã bài (ví dụ SV 07). Bạn tự giữ bảng đối chiếu mã với tên.</li>
  <li>Dữ liệu chỉ được dùng cho nghiên cứu công bố khi có sự đồng ý bằng văn bản của giáo viên sở hữu dữ liệu và của sinh viên, theo quy định đạo đức nghiên cứu của trường.</li>
  <li>${esc(DISCLAIMER)} Không dùng các con số này để cấp chứng nhận hay công bố kết quả thi.</li>
  <li>Không nhập đề thi, đáp án hay tài liệu chấm thi bảo mật vào site.</li>
  <li>Bạn có quyền xuất toàn bộ dữ liệu của mình, tự xóa dữ liệu bất cứ lúc nào (mục Xuất dữ liệu), và yêu cầu chủ site xóa tài khoản.</li></ol>
  <form id="fTerm"><div class="fl"><div><label for="tN">Họ tên giáo viên</label><input id="tN" required value="${esc(p&&p.display_name||'')}"></div><div><label for="tS">Đơn vị</label><input id="tS" value="${esc(p&&p.school||'')}"></div></div>
  <label style="display:flex;gap:8px;align-items:center;margin-top:12px;color:var(--ink)"><input type="checkbox" id="tOk" required style="width:auto;min-height:0">Tôi đã đọc và đồng ý với các điều khoản trên.</label>
  <div class="row" style="margin-top:12px"><button class="pri" type="submit">Đồng ý và tiếp tục</button><button type="button" id="tOut">Đăng xuất</button></div></form><div id="tMsg" class="small"></div></div>`);
  $('#tOut').onclick=()=>SB.auth.signOut();
  $('#fTerm').onsubmit=async ev=>{ev.preventDefault();const v={display_name:$('#tN').value.trim(),school:$('#tS').value.trim(),agreed_at:new Date().toISOString(),terms_version:TERMS_V};
    const {error}=p?await SB.from('grading_profiles').update(v).eq('id',ME.id):await SB.from('grading_profiles').insert(Object.assign({id:ME.id},v));
    if(error){$('#tMsg').textContent='Chưa lưu được: '+error.message;return}afterLogin(ME)};
}
function showPending(p){
  authBox(`<div class="card auth"><h2>Tài khoản đang chờ duyệt</h2><p>Chào ${esc(p.display_name||'')}. Tài khoản <b>${esc(ME.email||'')}</b> đã được tạo. Chủ site sẽ duyệt trước khi bạn lưu được dữ liệu.</p><p class="small muted">Hãy báo cho TS. Nguyễn Phương Bảo Trân (Khoa Ngoại ngữ, Trường Đại học Cần Thơ) rằng bạn đã đăng ký.</p><div class="row"><button class="pri" id="pRe">Kiểm tra lại</button><button id="pOut">Đăng xuất</button></div></div>`);
  $('#pRe').onclick=()=>afterLogin(ME);$('#pOut').onclick=()=>SB.auth.signOut();
}
async function afterLogin(user){
  ME=user;const {data:p}=await SB.from('grading_profiles').select('*').eq('id',user.id).maybeSingle();
  if(!p||!p.agreed_at||(p.terms_version||0)<TERMS_V){showTerms(p);return}
  if(!p.approved&&!p.is_admin){showPending(p);return}
  PROFILE=p;renderAccount();setSave('Đang tải dữ liệu…',true);
  try{await loadData(user.id);setSave('Đã đồng bộ',true)}catch(e){setSave('Không tải được dữ liệu',false)}
  $('#auth').hidden=true;$('main').hidden=false;$('#nav').hidden=false;route();
  const lb=S.settings.lastBackup;if(Object.keys(S.essays).length&&(!lb||Date.now()-Date.parse(lb)>14*864e5))setTimeout(()=>toast('Đã hơn 14 ngày chưa sao lưu. Vào Xuất dữ liệu → Tải sao lưu (.json).'),1200);
}
function renderAccount(){
  $('#acct').innerHTML=`<span class="small">${esc(PROFILE.display_name||ME.email)}${PROFILE.is_admin?' · <b>chủ site</b>':''}</span><button class="sm" id="acLog">Nhật ký truy cập</button><button class="sm" id="acOut">Đăng xuất</button>`;
  $('#acOut').onclick=()=>SB.auth.signOut();$('#acLog').onclick=showAccessLog;$('#navAdmin').hidden=!PROFILE.is_admin;
  const vb=$('#viewas');if(VIEWAS){vb.hidden=false;vb.innerHTML=`Đang xem dữ liệu của <b>${esc(VIEWAS.name)}</b> (chỉ xem). <button class="sm" id="vaBack">Về dữ liệu của tôi</button>`;$('#vaBack').onclick=async()=>{VIEWAS=null;READONLY=false;await loadData(ME.id);renderAccount();go('quantri')}}else vb.hidden=true;
}
async function initStore(){
  if(!window.supabase||!window.VG_CONFIG){authBox('<div class="card auth"><h2>Chưa cấu hình</h2><p>Thiếu tệp config.js hoặc thư viện Supabase.</p></div>');return}
  SB=window.supabase.createClient(VG_CONFIG.url,VG_CONFIG.key);
  SB.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_OUT')location.reload();if(ev==='PASSWORD_RECOVERY')setTimeout(showNewPassword,0)});
  const {data:{session}}=await SB.auth.getSession();
  if(/type=recovery/.test(location.hash))return;
  if(!session){showAuth();return}
  afterLogin(session.user);
}

/* ============ 9. ADMIN (chủ site) ============ */
async function renderAdmin(){
  const v=$('#vAdmin');if(!PROFILE||!PROFILE.is_admin){v.innerHTML='<p class="muted">Chỉ chủ site xem được trang này.</p>';return}
  v.innerHTML='<p class="muted">Đang tải…</p>';
  const [{data:profs,error:e1},{data:rows,error:e2}]=await Promise.all([SB.from('grading_profiles').select('*').order('created_at'),SB.from('grading_essays').select('owner,id,updated_at,status:data->>status,grp:data->>grp,cls:data->>cls,wc:data->>wc').limit(20000)]);
  if(e1||e2){v.innerHTML='<p>Không tải được: '+esc((e1||e2).message)+'</p>';return}
  const by={};rows.forEach(r=>{const o=by[r.owner]||(by[r.owner]={n:0,done:0,grp:new Set(),cls:new Set(),last:''});o.n++;if(DONE(r.status))o.done++;o.grp.add(r.grp);o.cls.add(r.cls);if(r.updated_at>o.last)o.last=r.updated_at});
  v.innerHTML=`<div class="kpis"><div class="kpi"><b>${profs.length}</b><span>giáo viên</span></div><div class="kpi"><b>${rows.length}</b><span>bài viết</span></div><div class="kpi"><b>${pct(rows.filter(r=>DONE(r.status)).length,rows.length)}</b><span>đã chấm xong</span></div><div class="kpi"><b>${new Set(rows.map(r=>r.owner+r.grp)).size}</b><span>nhóm lớp</span></div></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Giáo viên</th><th>Đơn vị</th><th>Email</th><th class="num">Bài</th><th class="num">Đã chấm</th><th>Lớp · nhóm</th><th>Cập nhật</th><th>Trạng thái</th><th></th></tr></thead><tbody>
  ${profs.map(p=>{const o=by[p.id]||{n:0,done:0,grp:new Set(),cls:new Set(),last:''};return`<tr><td><b>${esc(p.display_name||'—')}</b>${p.is_admin?' <span class="chip">chủ site</span>':''}</td><td>${esc(p.school||'')}</td><td class="small">${esc(p.email||'')}</td><td class="num">${o.n}</td><td class="num">${o.done}</td><td class="small">${esc([...o.cls].join(', '))} · ${esc([...o.grp].join(', '))}</td><td class="small">${o.last?dt(o.last):'—'}</td><td>${p.is_admin?'<span class="st st-da">Chủ site</span>':p.approved?`<span class="st st-da">Đã duyệt</span> <button class="sm ghost" data-ap="${esc(p.id)}" data-v="0">Khóa</button>`:`<span class="st st-viet_lai">Chờ duyệt</span> <button class="sm pri" data-ap="${esc(p.id)}" data-v="1">Duyệt</button>`}</td><td>${p.id===ME.id?'':`<button class="sm" data-va="${esc(p.id)}" data-nm="${esc(p.display_name||p.email||'')}">Xem dữ liệu</button>`}</td></tr>`}).join('')}</tbody></table></div>
  <p class="small muted">Khi xem dữ liệu của giáo viên khác, mọi trang hiển thị dữ liệu của họ ở chế độ chỉ xem, và lần xem được ghi vào nhật ký mà giáo viên đó thấy được. Chỉ mở dữ liệu khi có lý do hỗ trợ hoặc cải tiến site.</p>`;
  $$('#vAdmin [data-ap]').forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await SB.rpc('grading_set_approved',{target:b.dataset.ap,val:b.dataset.v==='1'});if(error)toast('Chưa cập nhật được: '+error.message);else toast(b.dataset.v==='1'?'Đã duyệt tài khoản':'Đã khóa tài khoản');renderAdmin()});
  $$('#vAdmin [data-va]').forEach(b=>b.onclick=async()=>{b.disabled=true;VIEWAS={id:b.dataset.va,name:b.dataset.nm};READONLY=true;const lg=await SB.from('grading_access_log').insert({target:VIEWAS.id});if(lg.error){toast('Không ghi được nhật ký truy cập – dừng mở dữ liệu.');VIEWAS=null;READONLY=false;b.disabled=false;return}try{await loadData(VIEWAS.id)}catch{toast('Không tải được');return}renderAccount();go('dashboard')});
}

async function showAccessLog(){
  const {data,error}=await SB.from('grading_access_log').select('admin,target,at').eq('target',ME.id).order('at',{ascending:false}).limit(100);
  modal(`<h3>Nhật ký truy cập dữ liệu của bạn</h3><p class="small muted">Mỗi dòng là một lần chủ site mở dữ liệu của bạn ở chế độ chỉ xem.</p>${error?'<p>Không tải được nhật ký.</p>':(data.length?`<ul>${data.map(r=>`<li>${dt(r.at)}</li>`).join('')}</ul>`:'<p>Chưa có lần truy cập nào.</p>')}<button id="lgClose">Đóng</button>`);$('#lgClose').onclick=closeModal;
}
