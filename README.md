# AI CƠ KHÍ 10 – Công cụ dạy học tương tác

## Tính năng
- Chụp ảnh bằng camera điện thoại hoặc tải tối đa 4 ảnh.
- AI Vision phân tích sản phẩm: vật liệu dự đoán, cấu tạo, chức năng, quy trình gia công, dụng cụ, kiểm tra chất lượng và an toàn.
- Thư viện kiến thức cơ bản.
- Bài tập sắp xếp quy trình gia công.
- Trắc nghiệm tương tác, phản hồi và tính điểm.
- Góc giáo viên: tiến trình 45 phút, tiêu chí đánh giá, xuất CSV.
- Xuất báo cáo phân tích TXT.

## Chạy thử trên máy tính
Yêu cầu Node.js 18 trở lên.

```bash
npm install
```

Thiết lập biến môi trường `OPENAI_API_KEY` (không ghi khóa vào mã nguồn), sau đó:

```bash
npm start
```

Mở `http://localhost:3000`.

## Triển khai Render
1. Đưa toàn bộ thư mục dự án lên GitHub.
2. Trên Render, tạo **New → Web Service**, kết nối repository.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Trong Environment, thêm:
   - `OPENAI_API_KEY` = API key của giáo viên/quản trị viên
   - `OPENAI_MODEL` = `gpt-4.1-mini` (có thể để trống để dùng mặc định)
6. Deploy. Dùng URL HTTPS Render trên điện thoại để camera hoạt động.

## Bảo mật và giới hạn
- API key chỉ đặt ở biến môi trường máy chủ; tuyệt đối không đặt trong `public/index.html` hoặc GitHub.
- Bản này chưa có tài khoản, lớp học trực tuyến, đồng bộ dữ liệu giữa thiết bị hoặc cơ sở dữ liệu tập trung. Điểm và nhật ký hiện lưu trong trình duyệt đang sử dụng.
- AI chỉ suy luận vật liệu từ ảnh; không thể xác định chắc chắn mác vật liệu/thành phần hóa học chỉ qua hình ảnh. Giáo viên và học sinh phải kiểm chứng bằng quan sát, hồ sơ vật liệu hoặc phép thử phù hợp.
- Chỉ thực hành máy móc dưới sự hướng dẫn và giám sát của giáo viên.
