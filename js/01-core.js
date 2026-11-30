/* ============ helpers ============ */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Math.random().toString(36).slice(2,9);
const f1=n=>n==null||isNaN(n)?'–':(Math.round(n*10)/10).toLocaleString('vi-VN');
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const now=()=>new Date().toISOString();
const dt=s=>{try{return new Date(s).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})}catch{return s}};
const wcount=t=>(String(t).replace(/\[unclear:[^\]]*\]/g,' ').match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)||[]).length;
const CRIT=['TR','CC','LR','GRA'];
const CEN={TR:'Task Response',CC:'Coherence & Cohesion',LR:'Lexical Resource',GRA:'Grammatical Range & Accuracy'};
const CVI={TR:'Hoàn thành nhiệm vụ',CC:'Mạch lạc & liên kết',LR:'Từ vựng',GRA:'Ngữ pháp'};
const CVS={TR:'Task Fulfilment',CC:'Organization',LR:'Vocabulary',GRA:'Grammar'};
const STATUS={chua:'Chưa chấm',dang:'Đang chấm',da:'Đã chấm',viet_lai:'Cần viết lại'};
const DONE=s=>s==='da'||s==='viet_lai';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)};

/* ============ default configuration (reused across rounds) ============ */
const DESC={
TR:['Lạc đề hoặc quá ngắn; hầu như không đáp ứng yêu cầu.','Đáp ứng một phần; ý chính mơ hồ, thiếu phát triển; chưa đủ độ dài.','Đáp ứng các phần chính; ý có nêu nhưng phát triển chưa đều, ví dụ chung chung.','Đáp ứng đầy đủ; quan điểm rõ; ý được giải thích, có ví dụ phù hợp.','Đáp ứng trọn vẹn; lập luận sắc, ví dụ cụ thể và thuyết phục.'],
CC:['Không chia đoạn, ý rời rạc; gần như không có từ nối.','Bố cục sơ khai; từ nối hạn chế hoặc sai; tham chiếu gây khó hiểu.','Có mở – thân – kết; từ nối cơ bản đúng nhưng lặp, máy móc.','Đoạn có câu chủ đề; ý sắp xếp logic; liên kết đa dạng, phần lớn chính xác.','Mạch lạc tự nhiên; liên kết linh hoạt, gần như không lỗi.'],
LR:['Vốn từ rất hạn chế; lỗi từ cản trở hiểu.','Từ cơ bản, lặp nhiều; lỗi chính tả, từ loại thường xuyên.','Đủ từ cho chủ đề quen thuộc; còn lỗi kết hợp từ, từ loại nhưng vẫn hiểu được.','Từ vựng khá đa dạng, đúng ngữ cảnh; dùng được collocation; lỗi thỉnh thoảng.','Từ vựng phong phú, chính xác, đúng văn phong học thuật.'],
GRA:['Chủ yếu là cụm từ rời; lỗi dày đặc.','Chủ yếu câu đơn; lỗi động từ, hòa hợp chủ – vị, số nhiều thường xuyên.','Có câu ghép, câu phức; lỗi còn nhiều nhưng ý vẫn rõ.','Cấu trúc đa dạng; nhiều câu không lỗi; lỗi ít ảnh hưởng nghĩa.','Cấu trúc phức tạp, linh hoạt, chính xác cao.']};
const CODES=[
['D_DEV','TR','Phát triển ý chưa đủ / ví dụ chưa khớp','Mỗi ý chính: nêu ý → giải thích → ví dụ cụ thể. Ví dụ phải chứng minh đúng ý đang nói.'],
['D_LOGIC','TR','Lập luận chưa chặt','Giải pháp hoặc hệ quả phải khớp với vấn đề: “Điều này có thật sự dẫn tới kết quả kia không?”'],
['TR_RELEV','TR','Ý lạc đề','Bám sát từ khóa của đề; bỏ ý không trả lời câu hỏi.'],
['TR_POS','TR','Thiếu luận đề / quan điểm','Mở bài cần một câu luận đề nêu rõ bài sẽ bàn gì và quan điểm người viết.'],
['TR_LEN','TR','Chưa đủ độ dài','Task 2 tối thiểu 250 từ; Task 1 tối thiểu 120 từ.'],
['TR_T1','TR','Task 1: thiếu mục đích thư / bỏ sót gợi ý','Thư nêu mục đích ngay đoạn đầu, trả lời đủ các gợi ý, lời chào – kết phù hợp người nhận.'],
['D_LINK','CC','Từ nối sai quan hệ','Thêm: Moreover · Đối lập: However · Ví dụ: For example · Kết quả: As a result.'],
['D_PARA','CC','Chia đoạn chưa hợp lý','Mỗi đoạn một ý lớn; phần bất lợi bắt đầu một đoạn mới.'],
['CC_TOPIC','CC','Thiếu câu chủ đề','Câu đầu mỗi đoạn thân nêu ý chính của cả đoạn.'],
['CC_CONCL','CC','Kết bài chưa tóm lược','Kết bài tóm lại hai mặt và nêu quan điểm; không đưa ý mới.'],
['L_CHOICE','LR','Chọn từ sai nghĩa','Chọn từ đúng nghĩa; tra từ điển Anh – Anh khi không chắc (community ≠ communication).'],
['L_FORM','LR','Sai từ loại','Sau be/very dùng tính từ (difficult); sau mạo từ, tính từ dùng danh từ.'],
['L_COLLOC','LR','Sai kết hợp từ','Học theo cụm: at your own pace, make progress, access information.'],
['M_SPELL','LR','Chính tả','Soát chính tả các từ dài; học từ theo họ từ.'],
['D_REGISTER','LR','Văn phong chưa phù hợp','Bài luận dùng giọng trang trọng; tránh lời gọi kiểu hội thoại, viết tắt.'],
['L_REPEAT','LR','Lặp từ','Thay từ lặp bằng từ đồng nghĩa hoặc từ tham chiếu (this, these tools).'],
['G_SVA','GRA','Hòa hợp chủ – vị','Chủ ngữ số ít ở hiện tại đơn → động từ thêm -s (it demands, learning depends).'],
['G_VFORM','GRA','Dạng động từ','Sau giới từ dùng V-ing (by using); choose/decide/want + to V.'],
['G_MODAL','GRA','Động từ khuyết thiếu','Can/should/must + V nguyên mẫu, không dùng to hay V-ing.'],
['G_NUM','GRA','Số ít / số nhiều, đếm được','Knowledge, pollution, information không thêm -s; danh từ đếm được số nhiều cần -s (students).'],
['G_MISSING','GRA','Thiếu thành phần câu','Mỗi mệnh đề cần chủ ngữ và động từ (wherever you are; This essay will discuss…).'],
['G_ORDER','GRA','Trật tự từ','Đặt bổ ngữ đúng chỗ (have fewer opportunities); danh từ bổ nghĩa dùng số ít (eye problems).'],
['G_PREP','GRA','Giới từ','Một số động từ không cần giới từ (access knowledge, discuss the issue).'],
['G_REL','GRA','Mệnh đề quan hệ','Which + động từ chia (which allows), hoặc rút gọn bằng V-ing (allowing).'],
['G_REF','GRA','Từ chỉ định / sở hữu','their (của họ) ≠ there; these + danh từ số nhiều.'],
['G_TENSE','GRA','Thì động từ','Giữ thì nhất quán; hiện tại đơn cho sự thật chung.'],
['G_ART','GRA','Mạo từ','Danh từ đếm được số ít cần a/an/the.'],
['G_STRUCT','GRA','Cấu trúc câu','Mỗi câu một khung rõ: chủ ngữ + động từ + bổ ngữ; tách câu dài thành hai câu.'],
['G_SENT','GRA','Câu dính / câu cụt','Hai mệnh đề độc lập cần dấu chấm hoặc từ nối (and, but, so); câu phụ cần mệnh đề chính.'],
['G_PUNCT','GRA','Dấu câu / viết hoa','Viết hoa đầu câu; không nối hai mệnh đề độc lập chỉ bằng dấu phẩy.']
].map(([code,grp,label,rule])=>({code,grp,label,rule}));
const TPL=[
['TR',0,'Bài chưa trả lời đủ các phần của đề. Trước khi viết, em gạch chân từ khóa và lập dàn ý: 2 lợi ích – 2 bất lợi – kết luận.'],
['TR',1,'Em đã nêu được ý cho cả hai mặt. Để nâng band, mỗi ý cần thêm một câu giải thích (This means… / As a result…) và một ví dụ cụ thể.'],
['TR',2,'Lập luận rõ, ví dụ phù hợp. Thử thêm một câu nhượng bộ (Although…, …) và nêu quan điểm cá nhân rõ ở kết bài.'],
['CC',0,'Bài cần chia 4 đoạn: mở bài – lợi ích – bất lợi – kết bài. Mỗi đoạn thân bắt đầu bằng một câu chủ đề.'],
['CC',1,'Bố cục rõ. Chọn từ nối đúng quan hệ ý: However (đối lập), For example (ví dụ), As a result (kết quả); tránh lặp Firstly/Secondly.'],
['CC',2,'Mạch ý tốt. Dùng thêm từ tham chiếu (this problem, these tools) để nối câu tự nhiên hơn.'],
['LR',0,'Vốn từ còn hạn chế, còn lỗi chính tả và từ loại. Em lập bảng họ từ (convenience – convenient – conveniently) cho chủ đề của đề.'],
['LR',1,'Từ vựng đủ cho chủ đề. Học thêm cụm kết hợp từ như at your own pace, access online resources, lack of interaction để thay từ lặp.'],
['LR',2,'Từ vựng phong phú, đúng ngữ cảnh. Giữ văn phong học thuật, tránh lời gọi người đọc kiểu hội thoại.'],
['GRA',0,'Lỗi ngữ pháp cơ bản lặp lại (chia động từ, số nhiều). Sau khi viết, em dành 5 phút soát riêng từng động từ và danh từ.'],
['GRA',1,'Em đã thử câu phức. Ưu tiên sửa hòa hợp chủ – vị (it demands, learning depends) và dạng động từ sau modal (should + V).'],
['GRA',2,'Cấu trúc đa dạng, khá chính xác. Thử thêm mệnh đề quan hệ và câu điều kiện để mở rộng phạm vi ngữ pháp.'],
['ALL',-1,'Yêu cầu viết lại: sửa các lỗi đã đánh dấu, bổ sung ví dụ cho mỗi ý chính và nộp lại vào buổi học tới.'],
['TR',-1,'Task 1 (thư): nêu rõ mục đích viết thư ở câu đầu, trả lời đủ ba gợi ý của đề, giữ giọng văn phù hợp người nhận.']
].map(([c,lv,t],i)=>({id:'t'+(i+1),c,lv,t}));
const DEF={v:1,active:'m04',rubrics:[
 {id:'m04',name:'Lớp FL012H · 0–5 mỗi tiêu chí (tổng 20)',scale:5,step:.5,desc:clone(DESC)},
 {id:'vstep10',name:'VSTEP · 0–10 mỗi tiêu chí',scale:10,step:.5,desc:clone(DESC)}],
 codes:CODES,templates:TPL};
