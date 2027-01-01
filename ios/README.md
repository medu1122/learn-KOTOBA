# KOTOBA for iPhone & iPad

Ứng dụng SwiftUI native (không phải WebView), học offline. Dữ liệu được xuất trực tiếp từ web hiện tại: 1.498 từ và 68 mục Mondai. Tiến độ của app được lưu cục bộ trên thiết bị, chưa đồng bộ với website. Giọng đọc sử dụng AVSpeechSynthesizer; tải giọng Nhật trên iPhone nếu cần.

## Chạy thử bằng Mac
1. Cài Xcode 26 hoặc mới hơn từ Apple.
2. Mở `ios/KOTOBA.xcodeproj`, chọn scheme **KOTOBA**. Có thể thử trên iPhone Simulator trước.
3. Để cài lên iPhone thật, chọn target KOTOBA → Signing & Capabilities → chọn Team từ Apple Account của bạn; đổi Bundle Identifier nếu bị trùng. Kết nối iPhone, tin cậy máy Mac, bật Developer Mode nếu iOS yêu cầu, chọn iPhone và Run.
4. Personal Team miễn phí cần ký/cài lại khi provisioning profile hết hạn (thường 7 ngày). Không nhập hay lưu mật khẩu/cert vào repo.

## App Store / TestFlight
- Apple Developer Program, App Store Connect app record, bundle ID riêng của chủ sở hữu.
- Xcode 26+ / iOS 26 SDK theo yêu cầu hiện hành (kiểm tra lại trước khi gửi).
- iOS deployment target 16.0; bản 1.0.0.
- Archive → Validate → Distribute → TestFlight; thử trên thiết bị thật trước.
- Cần hoàn tất metadata, ảnh chụp, chính sách riêng tư, rà soát nguồn và quyền sử dụng nội dung từ vựng/Mondai trước phát hành công khai.
- Xcode build và ký chưa thể kiểm chứng trên máy Linux. Không có IPA đã ký.

## Dữ liệu
Chạy `node ios/scripts/export-data.cjs` từ repo sau khi cập nhật dữ liệu web, rồi build bản iOS mới. Script kiểm số mục của bản 1.0; cập nhật số đếm khi thêm nội dung chính thức.
