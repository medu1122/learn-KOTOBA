# learn KOTOBA

Web học từ vựng tiếng Nhật: trắc nghiệm, phát âm, nối từ, ôn tập từ sai và sổ tay từ vựng.

## Chạy local

Web tĩnh, không cần cài thư viện. Từ thư mục repository, chạy:

```sh
python -m http.server 8000 --directory dist
```

Mở http://localhost:8000. Phần Mondai nằm tại `/mondai/`.

Mã nguồn web và dữ liệu từ vựng nằm trong `dist/`.

## Ứng dụng iOS native

Mở `ios/KOTOBA.xcodeproj` bằng Xcode. App SwiftUI sử dụng bộ dữ liệu offline cùng website, phát âm native, trắc nghiệm, nối từ, tra cứu và Mondai. Xem [hướng dẫn iPhone/TestFlight](ios/README.md).

Cập nhật dữ liệu app từ website: `node ios/scripts/export-data.cjs`, rồi build phiên bản iOS mới. Dữ liệu học cá nhân của web và app hiện lưu riêng.

## Web app trên iPhone

Mở trang HTTPS trong Safari, chọn Chia sẻ → Thêm vào Màn hình chính. Bản web có manifest và service worker lưu nội dung học offline sau lần tải thành công. Khi sửa tài nguyên web, tăng version của cache trong `dist/sw.js` và các URL tương ứng để người dùng nhận dữ liệu mới.
