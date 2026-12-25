# IUH — Mô phỏng Cơ cấu tổ chức (HRM Modernization)

Ứng dụng web tĩnh tái hiện 4 màn hình Cơ cấu tổ chức của `asc.hrm.fe` (phiên bản sau cải tiến UX cho trường đơn lẻ) trên dữ liệu phòng ban thực tế của Trường Đại học Công nghiệp TP.HCM (IUH), phục vụ trao đổi và đối chiếu trực tiếp với BA.

## Tính năng trong bản demo
- **Cơ cấu tổ chức:** 3 chế độ xem (`Xem cây` Master–Detail, `Sơ đồ khối`, `Xem lưới`), tìm kiếm, lọc theo `Cấp đơn vị`, thêm mới đơn vị theo `Loại đơn vị`.
- **Thông tin pháp nhân:** Thẻ tổng quan hiển thị chỉ đọc `Loại pháp nhân` (`Cơ sở đào tạo`), tài khoản ngân hàng 1-N, lịch sử đổi tên.
- **Cơ sở:** Thêm / Sửa / Xóa cơ sở vật lý; khóa Xóa và đồng bộ tên cho `Trụ sở chính`.
- **Loại đơn vị:** Cấu hình cố định theo mô hình triển khai IUH (nhiều bộ phận điều hành vì có Phân hiệu Quảng Ngãi và Cơ sở Thanh Hóa), hiển thị đầy đủ Cấp 1–3 và cột `Loại pháp nhân`.
- **Đối chiếu 108 dòng Legacy IUH:** Bảng phân loại các dòng rác test, dòng gán nhầm cơ sở, cặp trùng tên cũ/mới cần làm sạch trước khi chuyển đổi.

## Triển khai trên Cloudflare Pages
1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Chọn repository `phantansang/iuh-cctc-demo`, nhánh `main`.
3. Cấu hình build:
   - **Framework preset:** `None`
   - **Build command:** *(để trống)*
   - **Build output directory:** `.`
4. Bấm **Save and Deploy**.
