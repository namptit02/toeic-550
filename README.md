# TOEIC 550+ — Lộ trình 42 bài

Web tĩnh (HTML/CSS/JS thuần), không cần build. Học theo **một lộ trình duy nhất**: mở web → bấm "Học hôm nay" → làm lần lượt các bài.

- 42 bài / 6 tuần, mỗi bài ~1,5–2 giờ; tự tính nhịp học theo ngày thi
- 591 từ vựng TOEIC, ôn theo lịch lặp lại ngắt quãng (Leitner)
- 10 chủ đề ngữ pháp, 150 câu Part 5, 12 đoạn Part 6, 16 bài Part 7
- 80 câu Part 2, 32 bài Part 3–4, 100 câu nghe chép (giọng đọc của trình duyệt)
- Kiểm tra đầu vào + thi thử định kỳ, sổ lỗi sai tự động
- Sao lưu/khôi phục tiến độ bằng mã (Thêm → Cài đặt)

## Part 5 cấp tốc — `/part5`
Trang riêng `part5.html`: lộ trình 2 ngày, lý thuyết gọn, luyện theo 12 chủ đề, thi thử 30 câu / 11 phút, sổ câu sai. Dùng câu hỏi trong `data/reading*.js` + `data/part5-extra.js`.

## Sửa nội dung
- Từ vựng: `data/vocab.js`, `data/vocab2.js`
- Part 5–7: `data/reading.js`, `data/reading2.js`
- Part 2–4, nghe chép: `data/listening.js`, `data/listening2.js`
- Ngữ pháp, mẹo, tài liệu: `data/guide.js`
- Lộ trình: hàm `lessonPlan()` trong `app.js`
