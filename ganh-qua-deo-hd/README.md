# Gánh Qua Đèo HD

Bản đồ hoạ cao của [Gánh Qua Đèo](../ganh-qua-deo), chỉ dành cho máy tính. Luật chơi và cốt truyện giống bản 1. Ứng dụng, bản lưu và thư mục cài tách riêng nên hai bản cài song song được.

Nhắm tới RTX 3050 6 GB, 16 GB RAM, màn hình 2560×1440. Game đo thời gian xử lý của card rồi tự chỉnh độ phân giải dựng hình để giữ khoảng 60 hình mỗi giây. Trong menu tạm nghỉ (Esc) có bốn mức đồ hoạ, độ sáng và bộ đếm khung hình.

## Cài nhanh trên Windows

1. Tải [ZIP của nhánh này](https://github.com/minhdoq93-sudo/1/archive/refs/heads/claude/dreamy-albattani-5g7p6y.zip) và giải nén (Extract All).
2. Mở thư mục `ganh-qua-deo-hd`, bấm đúp `CAI-DAT-WINDOWS.bat`.

Tệp này tải khung Electron từ trang chính thức, kiểm tra mã băm, ráp game vào `%LOCALAPPDATA%\GanhQuaDeoHD` và tạo biểu tượng trên Desktop.

## Đóng gói

```bash
cd desktop && npm install && npm run dist
```

Bộ cài nằm ở `desktop/dist/`. Đóng gói trên Linux cần Wine 32-bit và 64-bit. Bộ cài chưa có chữ ký số.

## Mã nguồn

- `js/engine.js`: ánh sáng, bóng ba tầng, bầu trời và mây, sương thể tích, AO, TAA, bloom, phóng nét, bốn mức đồ hoạ.
- `js/ground.js`: đất, núi xa, cỏ, nước. `js/flora.js`: cây, tre, bụi, đá và mức chi tiết theo khoảng cách.
- `js/village.js`: nhà sàn, đồ vật, công trình tre. `js/people.js`: người, ngựa, trâu, đòn gánh. `js/fx.js`: mưa, gió, khói, chim, đom đóm.
- `js/terrain.js`, `js/player.js`, `js/data.js`, `js/ui.js`, `js/main.js`, `js/audio.js`: luật chơi, phát triển từ bản 1.
- `tools/`: các bước tạo `assets/` từ nguồn gốc (Node và Blender). Chỉ cần khi muốn làm lại tài nguyên.
- `CREDITS.md`: nguồn và giấy phép.
