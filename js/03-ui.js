/* ============ domain logic ============ */
const R=()=>S.settings.rubrics.find(r=>r.id===S.settings.active)||S.settings.rubrics[0];
const essays=()=>Object.values(S.essays).sort((a,b)=>a.id.localeCompare(b.id));
const codeOf=c=>S.settings.codes.find(x=>x.code===c)||{code:c,grp:'GRA',label:c,rule:''};
const who=e=>e.name||e.label||e.id;
const stuKey=e=>e.mssv||e.root||e.id;
function full(s){return s&&CRIT.every(k=>typeof s[k]==='number')}
function scoreOf(e,prov){if(full(e.scores))return Object.assign({off:true},e.scores);if(prov&&full(e.draft))return Object.assign({off:false},e.draft);return null}
function b10(s){if(!s)return null;return Math.round(CRIT.reduce((a,k)=>a+s[k],0)/4/s.scale*10*2)/2}
const c10=(s,k)=>s?s[k]/s.scale*10:null;
const lvl=b=>b==null?'–':b>=8.5?'C1':b>=6?'B2':b>=4?'B1':'Dưới B1';
const lvIdx=(v,scale)=>Math.max(0,Math.min(4,Math.ceil(v/scale*5)-1));
const tplLv=(v,scale)=>{const r=v/scale;return r<.5?0:r<.75?1:2};
function errs(e,sug){return (e.errors||[]).filter(x=>x.st==='ok'||(sug&&x.st==='goi_y'))}
const unitKey=(e,m)=>m==='grp'?e.grp:m==='week'?'Tuần '+e.week:e.grp+' · Tuần '+e.week;
const unitLabel=(k,m)=>m==='grp'?'Nhóm '+k:k;
function units(m){const u={};essays().forEach(e=>{const k=unitKey(e,m);const o=u[k]||(u[k]={k,n:0,done:0,tasks:new Set(),cls:new Set()});o.n++;if(DONE(e.status))o.done++;o.tasks.add(e.task);o.cls.add(e.cls)});return Object.values(u).sort((a,b)=>a.k.localeCompare(b.k,'vi',{numeric:true}))}
function inUnit(m,k){return essays().filter(e=>unitKey(e,m)===k)}
function agg(list,sug){const m={};let words=0;list.forEach(e=>{words+=e.wc||0;errs(e,sug).forEach(x=>{const r=m[x.code]||(m[x.code]={code:x.code,grp:codeOf(x.code).grp,n:0,ess:new Set(),ex:[]});r.n++;r.ess.add(e.id);if(r.ex.length<8)r.ex.push(Object.assign({eid:e.id},x))})});
 const rows=Object.values(m).sort((a,b)=>b.n-a.n);const byG={TR:0,CC:0,LR:0,GRA:0};rows.forEach(r=>byG[r.grp]=(byG[r.grp]||0)+r.n);return{rows,words,byG,total:rows.reduce((a,r)=>a+r.n,0)}}
const sentences=t=>String(t).split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
function ctx(e,src){const s=String(src||'').toLowerCase();if(!s)return'';return sentences(e.text).find(x=>x.toLowerCase().includes(s))||src}
function filtered(){return essays().filter(e=>(!F.cls||e.cls===F.cls)&&(!F.grp||e.grp===F.grp)&&(!F.week||String(e.week)===F.week)&&(!F.task||String(e.task)===F.task))}
const uniq=k=>[...new Set(essays().map(e=>String(e[k])))].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));
function opts(list,cur,all){return (all!==undefined?`<option value="">${esc(all)}</option>`:'')+list.map(v=>{const [val,lab]=Array.isArray(v)?v:[v,v];return`<option value="${esc(val)}"${String(val)===String(cur)?' selected':''}>${esc(lab)}</option>`}).join('')}
function codeOpts(cur){return CRIT.map(g=>`<optgroup label="${g} · ${CVI[g]}">${S.settings.codes.filter(c=>c.grp===g).map(c=>`<option value="${esc(c.code)}"${c.code===cur?' selected':''}>${esc(c.code)} – ${esc(c.label)}</option>`).join('')}</optgroup>`).join('')}

/* ============ modal ============ */
function modal(html){$('#modalBody').innerHTML=html;$('#modal').classList.add('on');const f=$('#modalBody').querySelector('textarea,input,button');f&&f.focus()}
const closeModal=()=>$('#modal').classList.remove('on');
function ask(msg,okText){return new Promise(res=>{modal(`<h3>${esc(msg)}</h3><div class="row" style="margin-top:14px"><button class="pri" id="mOk">${esc(okText||'Đồng ý')}</button><button id="mNo">Hủy</button></div>`);$('#mOk').onclick=()=>{closeModal();res(true)};$('#mNo').onclick=()=>{closeModal();res(false)}})}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

/* ============ downloads ============ */
function offer(filename,data){
  try{const ext=filename.split('.').pop();const type={csv:'text/csv;charset=utf-8',json:'application/json',html:'text/html;charset=utf-8'}[ext]||'text/plain';
    const b=new Blob([data],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('Đã tải '+filename)}
  catch{modal(`<h3>${esc(filename)}</h3><textarea style="min-height:260px">${esc(data)}</textarea><button id="cpClose" style="margin-top:8px">Đóng</button>`);$('#cpClose').onclick=closeModal}
}
const csvCell=v=>{v=v==null?'':String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=rows=>'﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\n');
function parseCSV(t){t=t.replace(/^﻿/,'');const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);rows.push(r);r=[];c=''}else c+=ch}if(c||r.length){r.push(c);rows.push(r)}
 const h=(rows.shift()||[]).map(x=>x.trim().toLowerCase());return rows.filter(x=>x.some(v=>v.trim())).map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]??''])))}

/* ============ router ============ */
let VIEWS={}; // được gán ở cuối js/09-export.js, sau khi mọi trang đã được nạp
function route(){const h=(location.hash||'#cham').slice(1);VIEW=VIEWS[h]?h:'cham';$$('section[data-v]').forEach(s=>s.classList.toggle('on',s.dataset.v===VIEW));$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===VIEW));renderView()}
function renderView(){try{VIEWS[VIEW]()}catch(err){console.error(err)}}
window.addEventListener('hashchange',route);
const go=(v)=>{if(location.hash==='#'+v)route();else location.hash=v};

/* ============ empty state ============ */
function emptyState(){return READONLY?'<div class="empty"><h3>Giáo viên này chưa có bài viết nào</h3></div>':`<div class="empty"><h3>Chưa có bài viết nào</h3><p class="muted">Nhập bài theo lớp, nhóm và tuần. Nếu có gói dữ liệu .json (ví dụ gói M04), vào Nhập bài → <b>Khôi phục bản sao lưu</b>.</p><a href="#nhap"><button class="pri">Nhập bài</button></a></div>`}
