# 🎧 Ứng Dụng Kiểm Tra Kết Nối Bluetooth Tai Nghe

Một ứng dụng web đơn giản để kiểm tra khả năng kết nối với tai nghe Bluetooth thông qua Web Bluetooth API.

## 🚀 Tính Năng

- **Kết nối Bluetooth**: Tìm kiếm và kết nối với thiết bị tai nghe Bluetooth
- **Thông tin thiết bị**: Hiển thị tên, ID và trạng thái kết nối của thiết bị
- **Kiểm tra HFP**: Xác định xem thiết bị có hỗ trợ Hands-Free Profile (HFP) không
- **Khám phá dịch vụ**: Liệt kê tất cả các dịch vụ và đặc tính của thiết bị
- **Nhật ký hoạt động**: Theo dõi quá trình kết nối và các sự kiện
- **Giao diện tiếng Việt**: Hoàn toàn bằng tiếng Việt, dễ sử dụng

## 📋 Yêu Cầu Hệ Thống

### Trình Duyệt
- **Chrome** (phiên bản 56+)
- **Edge** (phiên bản 79+)
- **Opera** (phiên bản 43+)
- **Samsung Internet** (phiên bản 6.0+)

⚠️ **Lưu ý**: Firefox và Safari hiện tại chưa hỗ trợ Web Bluetooth API

### Kết Nối
- **HTTPS**: Web Bluetooth API chỉ hoạt động trên kết nối bảo mật (HTTPS)
- **Localhost**: Có thể sử dụng trên localhost để phát triển

### Hệ Thống
- **Bluetooth**: Bluetooth phải được bật trên máy tính
- **Quyền truy cập**: Cho phép trình duyệt truy cập Bluetooth

## 🎯 Cách Sử Dụng

### 1. Chuẩn Bị
1. Bật Bluetooth trên máy tính
2. Đưa tai nghe vào chế độ ghép nối (pairing mode)
3. Mở ứng dụng trong trình duyệt hỗ trợ

### 2. Kết Nối
1. Nhấn nút **"Tìm Kiếm & Kết Nối Thiết Bị"**
2. Chọn tai nghe từ danh sách thiết bị
3. Chờ quá trình kết nối hoàn tất

### 3. Xem Thông Tin
- **Thông tin thiết bị**: Tên, ID, trạng thái kết nối
- **Hỗ trợ HFP**: Kiểm tra khả năng hỗ trợ Hands-Free Profile
- **Dịch vụ**: Danh sách các dịch vụ và đặc tính

### 4. Ngắt Kết Nối
- Nhấn nút **"Ngắt Kết Nối"** khi hoàn tất

## 🔧 Cài Đặt và Chạy

### Phương Pháp 1: Chạy Trực Tiếp
1. Clone repository này
2. Mở file `index.html` trong trình duyệt hỗ trợ
3. Đảm bảo sử dụng HTTPS hoặc localhost

### Phương Pháp 2: Sử Dụng HTTP Server
```bash
# Sử dụng Python
python -m http.server 8000

# Sử dụng Node.js
npx serve .

# Sử dụng PHP
php -S localhost:8000
```

Sau đó truy cập: `http://localhost:8000`

### Phương Pháp 3: Deploy lên HTTPS
- Deploy lên GitHub Pages, Netlify, Vercel, hoặc hosting hỗ trợ HTTPS

## 📱 Các Thiết Bị Được Hỗ Trợ

### Tai Nghe Phổ Biến
- Apple AirPods (tất cả các phiên bản)
- Sony WH/WF series
- Beats (tất cả các dòng)
- Bose QuietComfort/SoundLink
- JBL (các dòng Bluetooth)
- Sennheiser (các dòng Bluetooth)

### Profiles Được Kiểm Tra
- **HFP (Hands-Free Profile)**: Cho cuộc gọi
- **A2DP**: Cho nhạc chất lượng cao
- **AVRCP**: Cho điều khiển phát nhạc

## 🔍 Xử Lý Sự Cố

### Không Tìm Thấy Thiết Bị
- Đảm bảo tai nghe ở chế độ ghép nối
- Kiểm tra Bluetooth đã được bật
- Thử tắt và bật lại Bluetooth

### Không Kết Nối Được
- Đảm bảo sử dụng HTTPS hoặc localhost
- Kiểm tra trình duyệt có hỗ trợ Web Bluetooth
- Thử làm mới trang và kết nối lại

### Lỗi Quyền Truy Cập
- Cho phép trình duyệt truy cập Bluetooth
- Kiểm tra cài đặt quyền riêng tư

## 🛠️ Phát Triển

### Cấu Trúc Dự Án
```
bluetooth-web-app/
├── index.html          # Giao diện chính
├── styles.css          # Styling và responsive design
├── script.js           # Logic Web Bluetooth API
└── README.md          # Tài liệu này
```

### Tính Năng Nâng Cao (Có Thể Thêm)
- [ ] Service Worker cho PWA
- [ ] Lưu lịch sử kết nối
- [ ] Xuất thông tin thiết bị
- [ ] Hỗ trợ multiple device
- [ ] Thông báo push khi ngắt kết nối

## 🎨 Giao Diện

### Responsive Design
- Hoạt động tốt trên desktop, tablet và mobile
- Gradient background đẹp mắt
- Dark theme cho logs
- Hiệu ứng hover và animation

### Accessibility
- Hỗ trợ screen reader
- Focus indicators rõ ràng
- Reduce motion cho người nhạy cảm chuyển động

## 📝 Ghi Chú Kỹ Thuật

### Web Bluetooth API Limitations
- Chỉ hoạt động trên HTTPS
- Không phải tất cả services đều accessible
- Một số thiết bị có thể từ chối kết nối
- Performance phụ thuộc vào thiết bị và driver

### Browser Compatibility
```javascript
// Kiểm tra hỗ trợ
if ('bluetooth' in navigator) {
    console.log('Web Bluetooth API supported');
} else {
    console.log('Web Bluetooth API not supported');
}
```

## 🤝 Đóng Góp

Mọi đóng góp đều được chào đón! Hãy tạo issue hoặc pull request.

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.

## 🔗 Tài Liệu Tham Khảo

- [Web Bluetooth API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API)
- [Bluetooth SIG Specifications](https://www.bluetooth.com/specifications/)
- [Chrome Web Bluetooth Samples](https://googlechrome.github.io/samples/web-bluetooth/)

---

💡 **Mẹo**: Ứng dụng này chủ yếu dành cho testing và development. Đối với ứng dụng production, cân nhắc sử dụng native app để có trải nghiệm Bluetooth tốt hơn.