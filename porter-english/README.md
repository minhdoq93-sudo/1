# Voquest

App học tiếng Anh để chơi Death Stranding, theHunter: Call of the Wild và Euro Truck Simulator 2.
HTML, CSS và JavaScript thuần, không cần build.

Tên cũ là Porter English. Thư mục này và các khóa lưu trữ `porter-english-*` giữ tên cũ có chủ ý:
đổi địa chỉ hay đổi khóa là người đang dùng mất tiến độ.

Cùng một bộ mã chạy ở hai nơi:

- **Trong Claude (artifact):** tiến độ theo tài khoản, giọng Claude, dịch câu và ảnh.
- **Trang web riêng (GitHub Pages):** cho iPhone không lên được iOS 26.2. Không cần đăng nhập, chạy được khi mất mạng, tiến độ lưu trên máy. `app.js` nhận ra nơi này qua hằng `WEB`.

Tiến độ chuyển qua lại trong Cài đặt, mục Chuyển tiến độ.

| Tệp | Nội dung |
|---|---|
| `lessons*.js`, `examples.js` | Bài học, câu ví dụ, phiên âm |
| `brand.js` | Tên, biểu tượng app, bộ biểu tượng giao diện |
| `scene.js` | Tranh nền từng game |
| `sfx.js` | Âm thanh nhẹ kiểu ASMR khi học: gõ gỗ, kalimba, lật giấy, giọt nước. App tự tính ra, không có tệp âm thanh |
| `app.js` | Dữ liệu, buổi học và mọi màn hình |
| `sw.js`, `manifest.webmanifest`, `icons/`, `audio/` | Chỉ dùng cho bản web |

## Thêm hoặc sửa câu tiếng Anh

Đừng đổi cụm tiếng Anh hay thứ tự bài cũ: tiến độ người học dựa vào đó.
Câu mới cần thu giọng, nếu không app sẽ dùng giọng của máy:

1. `node tools/list-clips.js > list.json`
2. Đọc các câu chưa có trong `audio/` bằng Kokoro-82M (`af_heart`, `am_michael`), xuất MP3 mono 40 kbps, đặt tên theo trường `f`.

## Giấy phép thành phần

- Giọng đọc tạo bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache 2.0.
- Biểu tượng giao diện: [Lucide](https://lucide.dev), ISC.
- Phông Be Vietnam Pro và Literata, SIL Open Font License 1.1.

App do người chơi tự làm, không liên kết với các hãng game.
