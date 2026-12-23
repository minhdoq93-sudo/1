# Porter English

App học tiếng Anh để chơi Death Stranding, theHunter: Call of the Wild và Euro Truck Simulator 2.
HTML, CSS và JavaScript thuần, không cần build.

Cùng một bộ mã chạy ở hai nơi:

- **Trong Claude (artifact):** tiến độ theo tài khoản, giọng Claude, dịch câu và ảnh.
- **Trang web riêng (GitHub Pages):** cho iPhone không lên được iOS 26.2. Không cần đăng nhập, chạy được khi mất mạng, tiến độ lưu trên máy. `app.js` nhận ra nơi này qua hằng `WEB`.

Tiến độ chuyển qua lại bằng mã ở cuối trang Lộ trình.

| Tệp | Nội dung |
|---|---|
| `lessons*.js`, `examples.js` | Bài học, câu ví dụ, phiên âm |
| `scene.js` | Tranh nền từng game |
| `sw.js`, `manifest.webmanifest`, `icons/`, `audio/` | Chỉ dùng cho bản web |

## Thêm hoặc sửa câu tiếng Anh

Đừng đổi cụm tiếng Anh hay thứ tự bài cũ: tiến độ người học dựa vào đó.
Câu mới cần thu giọng, nếu không app sẽ dùng giọng của máy:

1. `node tools/list-clips.js > list.json`
2. Đọc các câu chưa có trong `audio/` bằng Kokoro-82M (`af_heart`, `am_michael`), xuất MP3 mono 40 kbps, đặt tên theo trường `f`.

## Giấy phép thành phần

- Giọng đọc tạo bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache 2.0.
- Phông Be Vietnam Pro và Literata, SIL Open Font License 1.1.

App do người chơi tự làm, không liên kết với các hãng game.
