# Tài liệu Prompt AI & Kết quả (1 điểm)

## 1. Prompt đã sử dụng cho AI
> **"Hãy giữ nguyên logic JS hiện tại của tôi (các biến `name`, `mssv`, `level`, `xp`, `skillPoints`, `strength`, `agility`, `intel`, kiểm tra tên `if (name == tenNhap)`, `switch (luachon)` chọn Chiến Binh / Sát Thủ / Thợ Săn, và vòng lặp chiến đấu với Rồng Già: `dragonHealth = 600`, `dragonStr = 100`, `dragonAgi = 15`, `dragonInt = 80`, xác suất đánh trúng, chí mạng, né đòn và các thông báo `TRẢM LONG!`, `CHÍ MẠNG!`, `XÍ HỤT!`, `HỎA CẦU!`, `CHIẾN THẮNG!!!`, `THẤT BẠI!!!`). Hãy dùng HTML/CSS/JS và AI để tạo thêm hình ảnh anh hùng (theo từng nghề) và con rồng trên bối cảnh đấu trường, thanh máu HP, lịch sử đòn đánh & né, âm thanh chiến đấu (chém kiếm, chí mạng, cầu lửa, né đòn, lên cấp, thắng/thua) và hiệu ứng chuyển động tấn công, trúng đòn, né đòn trực quan trên web."**

## 2. Kết quả đạt được
- **Hình ảnh**: Đấu trường núi lửa đêm trăng (`arena-bg.svg`), 3 bộ trang phục Anh Hùng (`hero-warrior.svg`, `hero-assassin.svg`, `hero-hunter.svg`) và Rồng Già (`dragon.svg`).
- **Âm thanh**: 7 hiệu ứng âm thanh `.wav` (`slash`, `crit`, `fireball`, `dodge`, `levelup`, `victory`, `defeat`) trong `assets/sfx/` kèm Web Audio API fallback trong `audio.js`.
- **Hiệu ứng chiến đấu & chuyển động**:
  - Anh hùng lao tới vung kiếm/chém phát sáng (`slash arc` + tia lửa trên Canvas), Rồng giật lùi chớp đỏ khi trúng đòn, hoặc lướt né khi `XÍ HỤT!`.
  - Rồng phóng quả cầu lửa (`fireball`) bay sang Anh hùng và phát nổ khi trúng đòn; rung màn hình (`screen shake`) và số sát thương bay lên khi `CHÍ MẠNG!`.
  - Thanh máu của Anh Hùng và Rồng cập nhật theo thời gian thực cùng bảng **Lịch sử các đòn đánh & né** và **Kết quả Logic JS (Quest 1 → 5)**.

## 3. Hình ảnh kết quả chạy thực tế
- `screenshots/01_khoi_tao_chien_binh.png`: Giao diện khởi tạo Anh Hùng & Sàn đấu ban đầu.
- `screenshots/02_tan_cong_rong.png`: Anh Hùng Sát Thủ tung đòn `TRẢM LONG!` gây 44 sát thương kèm hiệu ứng chém & tia lửa.
- `screenshots/03_ket_qua_tran_dau.png`: Rồng Già tung `HỎA CẦU!` + `CHÍ MẠNG!` và màn hình `THẤT BẠI!!!`.
- `screenshots/04_chien_thang.png`: Kết quả `CHIẾN THẮNG!!!` với lớp Thợ Săn (93% né đòn), lên cấp 6 & danh hiệu Dũng sĩ diệt Rồng.
