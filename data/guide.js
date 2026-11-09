// Lý thuyết ngữ pháp trọng tâm cho TOEIC
window.GRAMMAR = [
 { t:'Từ loại & vị trí', k:'Chiếm ~30% Part 5 — học đầu tiên!', h:`
<table><tr><th>Cần</th><th>Vị trí thường gặp</th><th>Ví dụ</th></tr>
<tr><td><b>Danh từ</b></td><td>sau a/an/the, my/his/their, tính từ, giới từ; làm chủ ngữ</td><td>the <u>construction</u> of…, her <u>attention</u></td></tr>
<tr><td><b>Tính từ</b></td><td>trước danh từ; sau be/become/seem/remain; sau very</td><td>a <u>creative</u> plan, is <u>helpful</u></td></tr>
<tr><td><b>Trạng từ</b></td><td>bổ nghĩa động từ, tính từ, phân từ; giữa be/have và V</td><td>increased <u>sharply</u>, is <u>currently</u> hiring</td></tr>
<tr><td><b>Động từ</b></td><td>sau chủ ngữ; sau can/will/must; sau to</td><td>will <u>expand</u></td></tr></table>
<p><b>Đuôi nhận biết:</b><br>N: -tion, -sion, -ment, -ness, -ity, -ance/-ence, -er/-or (người), -ist, -ship<br>Adj: -ful, -less, -ous, -ive, -able/-ible, -al, -ic, -ent/-ant<br>Adv: thường là adj + <b>-ly</b> (nhưng friendly, costly, timely là tính từ!)<br>V: -ize, -ify, -en, -ate</p>
<p class="hint">Mẹo: câu đã đủ S + V + O mà còn chỗ trống → gần như chắc chắn là <b>trạng từ</b>.</p>`},
 { t:'Từ nối: giới từ vs liên từ', k:'Nhìn phía sau chỗ trống', h:`
<table><tr><th>Ý nghĩa</th><th>+ Cụm danh từ / V-ing</th><th>+ Mệnh đề (S + V)</th><th>Nối 2 câu (; ___ ,)</th></tr>
<tr><td>Nguyên nhân</td><td>because of, due to, owing to, thanks to</td><td>because, since, as</td><td>therefore, consequently, as a result</td></tr>
<tr><td>Nhượng bộ</td><td>despite, in spite of</td><td>although, even though, though</td><td>however, nevertheless</td></tr>
<tr><td>Mục đích</td><td>in order to + V, to + V</td><td>so that, in order that</td><td>—</td></tr>
<tr><td>Điều kiện</td><td>in case of</td><td>if, unless, provided that, as long as</td><td>otherwise</td></tr>
<tr><td>Thời gian</td><td>during, before/after + V-ing</td><td>while, when, before, after, once, until</td><td>meanwhile</td></tr>
<tr><td>Bổ sung</td><td>in addition to, besides</td><td>—</td><td>moreover, furthermore, in addition</td></tr></table>
<p><b>Cặp cố định:</b> both…and · either…or · neither…nor · not only…but also · whether…or</p>`},
 { t:'Mệnh đề quan hệ', k:'who / which / that / whose / where / when', h:`
<table><tr><th>Đại từ</th><th>Thay cho</th><th>Phía sau</th></tr>
<tr><td><b>who</b></td><td>người (chủ ngữ)</td><td>+ V: the man <u>who</u> called</td></tr>
<tr><td><b>whom</b></td><td>người (tân ngữ)</td><td>+ S + V: the person <u>whom</u> I met</td></tr>
<tr><td><b>which</b></td><td>vật</td><td>+ V hoặc + S + V</td></tr>
<tr><td><b>that</b></td><td>người/vật</td><td>KHÔNG dùng sau dấu phẩy, KHÔNG dùng sau giới từ</td></tr>
<tr><td><b>whose</b></td><td>sở hữu</td><td>+ <b>danh từ</b>: the client <u>whose</u> order…</td></tr>
<tr><td><b>where</b></td><td>nơi chốn</td><td>+ mệnh đề <b>đầy đủ</b> S + V + O</td></tr>
<tr><td><b>when</b></td><td>thời gian</td><td>+ mệnh đề đầy đủ</td></tr></table>
<p class="hint">Mẹo: thấy dấu phẩy trước chỗ trống → loại <i>that</i> ngay. Thấy danh từ ngay sau → <i>whose</i>.</p>`},
 { t:'Thì động từ', k:'Nhìn dấu hiệu thời gian', h:`
<table><tr><th>Thì</th><th>Dấu hiệu</th><th>Ví dụ</th></tr>
<tr><td>Hiện tại đơn</td><td>every day, usually, always; lịch trình</td><td>The store <u>opens</u> at 9.</td></tr>
<tr><td>Hiện tại tiếp diễn</td><td>now, currently, at the moment</td><td>We <u>are hiring</u> now.</td></tr>
<tr><td>Hiện tại hoàn thành</td><td>since, for, already, yet, recently, so far</td><td>She <u>has worked</u> here since 2020.</td></tr>
<tr><td>Quá khứ đơn</td><td>yesterday, last…, …ago, in 2019</td><td>We <u>launched</u> it last year.</td></tr>
<tr><td>Tương lai</td><td>tomorrow, next…, soon</td><td>He <u>will join</u> us next week.</td></tr>
<tr><td>Tương lai hoàn thành</td><td>by the time + HTĐ, by + mốc tương lai</td><td>By May, we <u>will have finished</u>.</td></tr></table>
<p class="hint">Mệnh đề <b>when / before / after / as soon as / once / by the time</b> chỉ tương lai → dùng <b>hiện tại đơn</b>, không dùng will.</p>`},
 { t:'Câu bị động', k:'be + V3 (+ by …)', h:`
<p>Dùng khi chủ ngữ <b>chịu</b> tác động: The report <u>was submitted</u>. The event <u>will be held</u>.</p>
<p><b>Dấu hiệu:</b> sau chỗ trống không có tân ngữ, hoặc có <i>by + người</i>; chủ ngữ là vật (meeting, package, report…).</p>
<table><tr><th>Thì</th><th>Bị động</th></tr>
<tr><td>Hiện tại đơn</td><td>is/are + V3</td></tr><tr><td>Quá khứ</td><td>was/were + V3</td></tr>
<tr><td>Hoàn thành</td><td>has/have been + V3</td></tr><tr><td>Tương lai / modal</td><td>will/must/can be + V3</td></tr>
<tr><td>Tiếp diễn</td><td>is/are being + V3</td></tr></table>`},
 { t:'V-ing hay To V', k:'Học thuộc theo nhóm', h:`
<p><b>+ to V:</b> decide, plan, hope, want, need, agree, offer, promise, refuse, fail, manage, expect, plan · be able to · be likely to · ask/encourage/allow/require sb to V</p>
<p><b>+ V-ing:</b> enjoy, finish, avoid, consider, suggest, recommend, mind, keep, delay, postpone</p>
<p><b>Giới từ + V-ing:</b> before/after/by/without + V-ing · <b>look forward to</b> V-ing · <b>be committed to</b> V-ing · <b>be used to</b> V-ing</p>`},
 { t:'So sánh', k:'than → hơn · the + ever → nhất', h:`
<p><b>So sánh hơn:</b> adj-er / more + adj + <b>than</b>. Nhấn mạnh: <b>much, far, even, a lot</b> + so sánh hơn (không dùng very).</p>
<p><b>So sánh nhất:</b> the + adj-est / the most + adj (+ ever, of all, in the industry).</p>
<p><b>So sánh bằng:</b> as + adj/adv + as.</p>
<p>Bất quy tắc: good → better → best · bad → worse → worst · far → farther/further.</p>`},
 { t:'Giới từ thời gian & nơi chốn', k:'in / on / at / by / within', h:`
<table><tr><th></th><th>in</th><th>on</th><th>at</th></tr>
<tr><td>Thời gian</td><td>tháng, năm, mùa; in the morning</td><td>ngày, thứ, ngày tháng</td><td>giờ; at noon, at night</td></tr>
<tr><td>Nơi chốn</td><td>trong (thành phố, phòng)</td><td>trên bề mặt; <b>on the 3rd floor</b></td><td>tại điểm cụ thể; at the front desk</td></tr></table>
<p><b>by</b> = trước/chậm nhất (hạn chót) · <b>until</b> = kéo dài đến · <b>within</b> = trong vòng · <b>for</b> + khoảng · <b>since</b> + mốc · <b>during</b> + danh từ · <b>from…to</b> / <b>between…and</b></p>`},
 { t:'Đại từ & hoà hợp chủ ngữ', k:'he / him / his / himself', h:`
<table><tr><th>Chủ ngữ</th><th>Tân ngữ</th><th>TT sở hữu (+N)</th><th>ĐT sở hữu</th><th>Phản thân</th></tr>
<tr><td>I</td><td>me</td><td>my</td><td>mine</td><td>myself</td></tr>
<tr><td>he / she</td><td>him / her</td><td>his / her</td><td>his / hers</td><td>himself / herself</td></tr>
<tr><td>they</td><td>them</td><td>their</td><td>theirs</td><td>themselves</td></tr></table>
<p><b>Số ít:</b> each, every, the number of, either/neither (đứng một mình), danh từ không đếm được.<br><b>Số nhiều:</b> a number of, both, several, many.</p>`},
 { t:'Câu điều kiện & đảo ngữ', k:'Should you need… = If you need…', h:`
<p><b>Loại 1:</b> If + HTĐ, will + V → <i>Should</i> + S + V, … (rất hay gặp trong email)</p>
<p><b>Loại 2:</b> If + QKĐ, would + V → <i>Were</i> + S + to V, …</p>
<p><b>Loại 3:</b> If + had V3, would have V3 → <i>Had</i> + S + V3, …</p>
<p><b>unless</b> = if … not · <b>provided (that) / as long as</b> = miễn là · <b>in case</b> = phòng khi</p>`},
];

window.TIPS = [
 ['P1','Tick trước khi chưa chắc','Nghe câu nào thấy có thể đúng thì cứ tick tạm. Câu sau rõ hơn thì đổi, tránh cuối cùng không chọn được. Cẩn thận đáp án có từ đúng nhưng động từ sai (is being cleaned vs has been cleaned).'],
 ['P2','Loại trừ là chìa khoá','Hai đáp án chắc chắn sai thì cái còn lại là đúng, kể cả khi bạn không nghe rõ hết. Né đáp án lặp lại âm/từ trong câu hỏi. Câu trả lời gián tiếp ("Let me check", "I haven\'t decided") thường là đáp án đúng.'],
 ['P3·4','Đọc câu hỏi trước, nghe hiểu cả đoạn','Tranh thủ lúc đọc hướng dẫn để lướt câu hỏi. Đáp án thường bị paraphrase (water and electricity → utilities). Câu hỏi ngụ ý (mean, imply) cần hiểu 2–3 câu liên tiếp.'],
 ['P5','Nhìn đáp án trước, rồi mới đọc câu','Nếu 4 đáp án cùng gốc (create/creative/…) → câu từ loại, chỉ cần nhìn quanh chỗ trống, không cần dịch cả câu. Đáp án là từ vựng khác nhau mới cần đọc nghĩa.'],
 ['P6','Câu chèn câu: đọc trước và sau','Dạng chèn câu cần đọc câu ngay trước và ngay sau chỗ trống. Câu đúng phải nối ý mạch lạc, thường có từ chỉ định (this, these, it) trỏ về ý trước.'],
 ['P7','Đọc câu hỏi trước, làm bài ngắn trước','Đọc hết câu hỏi rồi mới vào bài để biết cần tìm gì. Với aim 550, ưu tiên bài đơn (147–175), bài 3 đoạn cuối có thể đoán nếu hết giờ.'],
 ['550','Không cần đúng hết','Chỉ cần đúng khoảng 60% mỗi phần. Câu quá khó thì đoán rồi làm tiếp. Đừng bỏ trống câu nào vì làm sai không bị trừ điểm.'],
 ['🎧','Nghe chép + phim không sub','Nghe chép rèn phản xạ. Khi nản thì xem phim nhẹ nhàng không phụ đề (ví dụ hoạt hình Phineas and Ferb), từ vựng rất đời thường.'],
 ['📅','Ngày thi','Có mặt sớm khoảng 30–45 phút: thường phải chờ, gửi đồ, chụp ảnh, kiểm tra giấy tờ rồi mới vào phòng. Mang CCCD/hộ chiếu bản gốc còn hạn.'],
];

window.RESOURCES = [
 { g:'Chính thức', items:[
  ['ETS — Đề mẫu & cẩm nang thí sinh','https://www.ets.org/toeic/test-takers/sample-questions.html','Trang của đơn vị ra đề: tải đề mẫu Listening & Reading (PDF) và cẩm nang thí sinh. Nên làm đầu tiên để biết format chuẩn.'],
  ['IIBC — Câu hỏi mẫu từng Part (có audio)','https://www.iibc-global.org/english/toeic/test/lr/about/format.html','Đơn vị tổ chức TOEIC tại Nhật, có câu hỏi mẫu của ETS cho cả 7 Part kèm file nghe.'],
  ['IIG Việt Nam — Đăng ký thi online','https://online.iigvietnam.com/','Đơn vị duy nhất được ETS uỷ quyền tổ chức thi TOEIC ở Việt Nam. Đăng ký online, chọn lịch, tra điểm.'],
  ['IIG — Lịch thi tiếng Anh','https://online.iigvietnam.com/lich-thi-tieng-anh','Xem lịch thi mới nhất tại Hà Nội, Đà Nẵng, TP.HCM.'],
 ]},
 { g:'Luyện đề online miễn phí', items:[
  ['STUDY4','https://study4.com/','Thư viện đề lớn, giao diện giống thi trên máy, có thống kê lỗi sai. Bộ đề Collection trong bài review nằm ở đây.'],
  ['English Test Store','https://englishteststore.net/','Bài tập TOEIC theo từng Part, ngữ pháp, từ vựng. Miễn phí.'],
  ['Exam English','https://www.examenglish.com/TOEIC/','Bài thi thử ngắn miễn phí, giao diện đơn giản.'],
  ['Parroto','https://parroto.app/exams/toeic','Đề full 200 câu theo format ETS, chấm điểm và có giải thích.'],
 ]},
 { g:'Luyện nghe', items:[
  ['Daily Dictation','https://dailydictation.com/','Nghe chép chính tả miễn phí theo cấp độ, có phần dành riêng cho TOEIC Listening.'],
 ]},
 { g:'Sách gợi ý (mua bản chính hãng)', items:[
  ['ETS TOEIC Listening & Reading (bộ đề luyện)','','Bộ đề sát đề thi thật nhất, nên làm ở giai đoạn luyện đề. Bài review dùng bộ ETS 2026.'],
  ['600 Essential Words for the TOEIC','','Sách từ vựng kinh điển theo 50 chủ đề, phù hợp người nền yếu.'],
 ]},
];
