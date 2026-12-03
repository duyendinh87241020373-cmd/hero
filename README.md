# ⚔️ Anh Hùng Javascript vs Rồng Già

Bài tập **Chương 4: JavaScript** (Quest 1 → Quest 5 & Bài tập 6) — xây dựng game Anh Hùng diệt Rồng Già, **giữ nguyên 100% logic JavaScript trên lớp** kết hợp giao diện đấu trường, hình ảnh nhân vật, âm thanh chiến đấu và hiệu ứng trực quan.

## 📁 Cấu trúc thư mục

- `index.html`, `Bai1.html`: Giao diện đấu trường chính (chạy trực tiếp hoặc qua GitHub Pages).
- `anhhung.js`: Logic Quest 1 → Quest 5 giữ nguyên biến, công thức & xác suất gốc, tích hợp điều khiển từng lượt chiến đấu & Canvas VFX.
- `audio.js`: Bộ phát âm thanh chiến đấu (`assets/sfx/*.wav` + Web Audio API fallback).
- `styles.css`: Giao diện đấu trường, thanh máu HP bar, animation tấn công/né đòn/trúng đòn/rung màn hình.
- `assets/images/`: Hình ảnh bối cảnh đấu trường, 3 lớp Anh Hùng (`Chiến Binh`, `Sát Thủ`, `Thợ Săn`) và `Rồng Già`.
- `assets/sfx/`: 7 file âm thanh `.wav` (`slash`, `crit`, `fireball`, `dodge`, `levelup`, `victory`, `defeat`).
- `classic/Bai1.html`, `classic/anhhung.js`: Bản code gốc trên lớp (`document.write` + `prompt` + `alert`).
- `screenshots/`: Ảnh chụp kết quả chạy thực tế.
- `AI_PROMPTS_AND_RESULTS.md` & `BaoCao_BaiTapJS.docx`: Tài liệu tổng hợp code, prompt AI, ảnh kết quả và hướng dẫn nộp bài.

## 🚀 Cách đưa lên GitHub & bật GitHub Pages (1 điểm)

1. Tạo repository mới trên GitHub (ví dụ `anh-hung-js`), sau đó chạy trong thư mục dự án:
   ```bash
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
2. Vào **Settings → Pages** trên GitHub, chọn **Source: Deploy from a branch**, chọn branch `main` và thư mục `/ (root)`, bấm **Save**.
3. Sau ~1 phút, truy cập link GitHub Pages: `https://<username>.github.io/<repo-name>/` (hoặc `/Bai1.html`).
