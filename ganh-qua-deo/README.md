# Gánh Qua Đèo

Game 3D gốc thể loại vượt địa hình giao hàng, chơi trong trình duyệt. Bạn là Mây, gánh hàng Tết qua sáu bản bị lở núi chia cắt.

Mở `index.html` bằng trình duyệt có WebGL (cần mạng để tải three.js và phông chữ). Không cần cài đặt hay build.

| Phím | Việc |
| --- | --- |
| W A S D, chuột | Đi, nhìn quanh |
| Q, E | Đẩy gánh sang trái, sang phải để giữ thăng bằng |
| Shift, Space, C | Chạy, nhảy, khom người |
| F | Nói chuyện, nhặt hàng, chặt tre, lên ngựa |
| B, M | Dựng công trình, bản đồ |
| G, H | Thổi sáo, gọi ngựa |
| P, Esc | Ẩn giao diện, tạm nghỉ |

Trên điện thoại có cần điều khiển và nút bấm trên màn hình.

## Bản cài cho Windows

Thư mục `desktop/` đóng gói game thành ứng dụng Windows 64-bit chạy không cần mạng (F11 để bật toàn màn hình).

```bash
cd desktop && npm install && npm run dist
```

Bộ cài nằm ở `desktop/dist/`. Đóng gói trên Linux cần Wine bản 32-bit và 64-bit, trên Windows thì không. Bộ cài chưa có chữ ký số.

## Mã nguồn

- `js/data.js`: bản làng, loại hàng, cốt truyện, giá nâng cấp. Sửa ở đây để thêm chuyến hàng.
- `js/terrain.js`: sinh địa hình, sông, đường mòn.
- `js/render.js`, `js/scenery.js`: bầu trời, mặt đất, nước, cây, nhà, thời tiết.
- `js/actors.js`, `js/player.js`: nhân vật, vật lý đòn gánh, ngựa, trâu, gió.
- `js/audio.js`: âm thanh tổng hợp. `js/ui.js`: giao diện và điều khiển. `js/main.js`: vòng lặp, chuyến hàng, lưu game.
