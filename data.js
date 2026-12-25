// Dữ liệu mô phỏng chuẩn hóa từ 108 dòng danh sách phòng ban thực tế của IUH (Danh-sach-phong-ban.xlsx)

window.IUH_DATA = {
  CAP_LABEL: {
    1: 'Cấp 1 – Điều hành',
    2: 'Cấp 2 – Nghiệp vụ',
    3: 'Cấp 3 – Cơ bản',
  },
  CAP_VI_DU: {
    1: 'Trường, Trường thuộc, Phân hiệu',
    2: 'Khoa, Phòng, Ban, Trung tâm, Viện',
    3: 'Tổ bộ môn, Tổ chuyên môn',
  },
  LOAI_PHAP_NHAN_OPTIONS: [
    { value: '', label: 'Không có tư cách pháp nhân' },
    { value: 'CO_SO_DAO_TAO', label: 'Cơ sở đào tạo' },
    { value: 'DON_VI_SU_NGHIEP', label: 'Đơn vị sự nghiệp' },
    { value: 'DOANH_NGHIEP', label: 'Doanh nghiệp' },
    { value: 'KHAC', label: 'Pháp nhân khác' },
  ],
  LOAI_DIA_DIEM_OPTIONS: [
    { value: 'TRU_SO_CHINH', label: 'Trụ sở chính' },
    { value: 'PHAN_HIEU', label: 'Phân hiệu' },
    { value: 'DAO_TAO', label: 'Địa điểm đào tạo khác' },
    { value: 'LIEN_KET', label: 'Địa điểm liên kết' },
  ],

  loaiBoPhan: [
    { id: 'l-truong', ma: 'TRUONG_DH', ten: 'Trường đại học', vietTat: 'TĐH', cap: 1, loaiPhapNhan: 'CO_SO_DAO_TAO', soThuTu: 1, hienThi: true, note: 'Nút gốc IUH — có hồ sơ pháp nhân, MST, logo, tài khoản ngân hàng' },
    { id: 'l-phanhieu', ma: 'PHAN_HIEU', ten: 'Phân hiệu / Cơ sở có bộ máy', vietTat: 'PH', cap: 1, loaiPhapNhan: '', soThuTu: 2, hienThi: true, note: 'Phân hiệu Quảng Ngãi, Cơ sở Thanh Hóa (có Ban LĐ & Khoa/Phòng riêng, không có pháp nhân riêng)' },
    { id: 'l-ban', ma: 'BA', ten: 'Ban', vietTat: 'Ban', cap: 2, loaiPhapNhan: '', soThuTu: 3, hienThi: true, note: 'Ban Giám hiệu, Ban Lãnh đạo Phân hiệu/Cơ sở, Ban QLDA' },
    { id: 'l-hoidong', ma: 'HD', ten: 'Hội đồng', vietTat: 'HĐ', cap: 2, loaiPhapNhan: '', soThuTu: 4, hienThi: true, note: 'Hội đồng Trường' },
    { id: 'l-phong', ma: 'PH', ten: 'Phòng', vietTat: 'P.', cap: 2, loaiPhapNhan: '', soThuTu: 5, hienThi: true, note: 'Khối phòng chức năng TP.HCM, Phân hiệu Quảng Ngãi, Cơ sở Thanh Hóa' },
    { id: 'l-khoa', ma: 'KH', ten: 'Khoa', vietTat: 'K.', cap: 2, loaiPhapNhan: '', soThuTu: 6, hienThi: true, note: 'Khoa chuyên môn ở TP.HCM (tầng 2) và ở Phân hiệu/Cơ sở (tầng 3)' },
    { id: 'l-vien', ma: 'VI', ten: 'Viện', vietTat: 'V.', cap: 2, loaiPhapNhan: '', soThuTu: 7, hienThi: true, note: 'Viện ĐTQT & SĐH, Viện TCKT, Viện CNSH&TP, Viện KHCN&QLMT, Viện NCKH&CGCN' },
    { id: 'l-tt', ma: 'TT', ten: 'Trung tâm', vietTat: 'TT', cap: 2, loaiPhapNhan: '', soThuTu: 8, hienThi: true, note: 'Trung tâm trực thuộc Trường và Trung tâm thuộc Khoa (Cấp 2 lồng Cấp 2)' },
    { id: 'l-khac', ma: 'DVK', ten: 'Đơn vị khác / Văn phòng', vietTat: 'VP', cap: 2, loaiPhapNhan: '', soThuTu: 9, hienThi: true, note: 'Nhà Xuất Bản, Tạp chí Khoa học, VP Đoàn TN, VP Công đoàn, Ký túc xá' },
    { id: 'l-bomon', ma: 'BO_MON', ten: 'Tổ bộ môn', vietTat: 'BM', cap: 3, loaiPhapNhan: '', soThuTu: 10, hienThi: true, note: 'Đơn vị chuyên môn nhỏ nhất trực thuộc Khoa/Viện; đồng bộ Tổ bộ môn sang EDU' },
  ],

  diaDiem: [
    { id: 'dd-tsc', ma: 'IUH-TSC', ten: 'Trường Đại học Công nghiệp TP.HCM', loai: 'TRU_SO_CHINH', idBoPhan: 'iuh', tinhThanh: 'TP. Hồ Chí Minh', diaChi: '12 Nguyễn Văn Bảo, P.4, Q. Gò Vấp, TP.HCM', soThuTu: 1, hienThi: true },
    { id: 'dd-cs2', ma: 'IUH-CS2', ten: 'Cơ sở 2 (TP.HCM)', loai: 'DAO_TAO', idBoPhan: 'iuh', tinhThanh: 'TP. Hồ Chí Minh', diaChi: 'Khu thực hành & đào tạo Cơ sở 2, TP.HCM', soThuTu: 2, hienThi: true },
    { id: 'dd-phqn', ma: 'IUH-PHQN', ten: 'Phân hiệu Quảng Ngãi', loai: 'TRU_SO_CHINH', idBoPhan: 'phqn', tinhThanh: 'Quảng Ngãi', diaChi: '938 Quang Trung, TP. Quảng Ngãi, Quảng Ngãi', soThuTu: 3, hienThi: true },
    { id: 'dd-csth', ma: 'IUH-CSTH', ten: 'Cơ sở Thanh Hóa', loai: 'TRU_SO_CHINH', idBoPhan: 'csth', tinhThanh: 'Thanh Hóa', diaChi: 'Phường Quảng Tâm, TP. Thanh Hóa, Thanh Hóa', soThuTu: 4, hienThi: true },
  ],

  boPhan: [
    // ===== NÚT GỐC (CẤP 1) =====
    {
      id: 'iuh', parentId: null, ma: 'IUH', ten: 'Trường Đại học Công nghiệp TP.HCM', vietTat: 'IUH', tenTiengAnh: 'Industrial University of Ho Chi Minh City',
      idLoai: 'l-truong', idDiaDiem: 'dd-tsc', soNhanSu: 1420, isLanhDao: false, isDaoTao: false,
      soQD: '214/2004/QĐ-TTg', ngayQD: '24/12/2004', dienThoai: '028 3894 0390', email: 'dhcn@iuh.edu.vn', website: 'https://iuh.edu.vn',
      lanhDao: [],
      baNote: 'Nút gốc duy nhất có tư cách pháp nhân (Cơ sở đào tạo). Lãnh đạo đọc tự động từ Ban Giám hiệu (IsLanhDao = true).'
    },

    // ===== BAN LÃNH ĐẠO & HỘI ĐỒNG (TP.HCM) =====
    {
      id: 'bgh', parentId: 'iuh', ma: 'BGH', ten: 'Ban Giám hiệu', vietTat: 'BGH',
      idLoai: 'l-ban', idDiaDiem: 'dd-tsc', soNhanSu: 5, isLanhDao: true, isDaoTao: false,
      lanhDao: [
        { hoTen: 'TS. Phan Hồng Hải', vaiTro: 'Trưởng (Hiệu trưởng)', tuNgay: '01/01/2020', denNgay: '', soQD: '128/QĐ-BCT', daiDien: true },
        { hoTen: 'PGS.TS. Đàm Sao Mai', vaiTro: 'Phó (Phó Hiệu trưởng)', tuNgay: '01/06/2020', denNgay: '', soQD: '205/QĐ-BCT', daiDien: false },
      ],
      baNote: 'Gắn cờ Ban lãnh đạo của Trường: mọi luồng duyệt, ký hợp đồng, và hồ sơ pháp nhân tự động đọc lãnh đạo tại đây.'
    },
    { id: 'hdt', parentId: 'iuh', ma: 'HĐT', ten: 'Hội đồng Trường', vietTat: 'HĐT', idLoai: 'l-hoidong', idDiaDiem: 'dd-tsc', soNhanSu: 3, isLanhDao: false, isDaoTao: false, lanhDao: [] },

    // ===== 12 PHÒNG CHỨC NĂNG (TP.HCM) =====
    { id: 'ptchc', parentId: 'iuh', ma: 'P.TCHC', ten: 'Phòng Tổ chức - Hành chính', vietTat: 'P.TCHC', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 28, isLanhDao: false, isDaoTao: false, lanhDao: [{ hoTen: 'Trưởng phòng TCHC', vaiTro: 'Trưởng', tuNgay: '01/03/2022', denNgay: '', soQD: '45/QĐ-ĐHCN', daiDien: false }] },
    { id: 'ptckt', parentId: 'iuh', ma: 'P.TCKT', ten: 'Phòng Tài chính - Kế toán', vietTat: 'P.TCKT', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 24, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pkhdt', parentId: 'iuh', ma: 'P.KHDT', ten: 'Phòng Kế hoạch - Đầu tư', vietTat: 'P.KHĐT', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 14, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pdt', parentId: 'iuh', ma: 'PDT', ten: 'Phòng Đào tạo', vietTat: 'P.Đào tạo', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 26, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pqlkh', parentId: 'iuh', ma: 'PQLKH&HTQT1', ten: 'Phòng Quản lý Khoa học và Hợp tác Quốc tế', vietTat: 'P.QLKH & HTQT', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 16, isLanhDao: false, isDaoTao: false, lanhDao: [], baNote: 'Đã gộp mã cũ CNQT (ID 203) và PKHCN (ID 208) sang Lịch sử đổi tên thay vì để 3 dòng song song như file Legacy.' },
    { id: 'pctct', parentId: 'iuh', ma: 'PCTCT&HTSV', ten: 'Phòng Công tác chính trị và Hỗ trợ sinh viên', vietTat: 'P.CTCT&HTSV', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 18, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pktdbcl', parentId: 'iuh', ma: 'PKTDBLC', ten: 'Phòng Khảo thí và Đảm bảo chất lượng', vietTat: 'P.KT & ĐBCL', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 20, isLanhDao: false, isDaoTao: false, lanhDao: [], baNote: 'Trong file Legacy (ID 204) bị gán nhầm loại "Khoa" — sang CCTC mới chuẩn hóa đúng về loại "Phòng" (Cấp 2).' },
    { id: 'pqt', parentId: 'iuh', ma: 'PQT', ten: 'Phòng Quản trị', vietTat: 'P.Quản trị', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 35, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pqlktx', parentId: 'iuh', ma: 'P.QLKTX', ten: 'Phòng Quản lý Ký túc xá', vietTat: 'P.QL KTX', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 19, isLanhDao: false, isDaoTao: false, lanhDao: [], baNote: 'Trong file Legacy (ID 228) bị gán nhầm loại "Khoa" — chuẩn hóa về loại "Phòng".' },
    { id: 'pdv', parentId: 'iuh', ma: 'PDV', ten: 'Phòng Dịch vụ', vietTat: 'P.Dịch vụ', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 22, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pttpc', parentId: 'iuh', ma: 'PTTPC', ten: 'Phòng Thanh tra - Pháp chế', vietTat: 'P.Thanh tra PC', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 9, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pyt', parentId: 'iuh', ma: 'PYT', ten: 'Phòng Y tế', vietTat: 'P.Y tế', idLoai: 'l-phong', idDiaDiem: 'dd-tsc', soNhanSu: 7, isLanhDao: false, isDaoTao: false, lanhDao: [] },

    // ===== 17 KHOA ĐÀO TẠO (TP.HCM) =====
    { id: 'cntt', parentId: 'iuh', ma: 'CNTT', ten: 'Khoa Công nghệ Thông tin', vietTat: 'K.CNTT', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 86, isLanhDao: false, isDaoTao: true, lanhDao: [{ hoTen: 'TS. Lê Nhật Duy', vaiTro: 'Trưởng (Trưởng khoa)', tuNgay: '01/09/2021', denNgay: '', soQD: '812/QĐ-ĐHCN', daiDien: false }], baNote: 'Khoa ở TP.HCM nằm ở TẦNG 2, Cấp 2 – Nghiệp vụ, Tham gia đào tạo = Có.' },
    { id: 'bm-ktpm', parentId: 'cntt', ma: 'BM-KTPM', ten: 'Bộ môn Kỹ thuật phần mềm', vietTat: 'KTPM', idLoai: 'l-bomon', idDiaDiem: null, soNhanSu: 28, isLanhDao: false, isDaoTao: true, lanhDao: [], baNote: 'Cấp 3 – Cơ bản (Tầng 3). Kế thừa Cơ sở từ Khoa CNTT; đồng bộ sang Tổ bộ môn bên EDU.' },
    { id: 'bm-httt', parentId: 'cntt', ma: 'BM-HTTT', ten: 'Bộ môn Hệ thống thông tin', vietTat: 'HTTT', idLoai: 'l-bomon', idDiaDiem: null, soNhanSu: 24, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'bm-khmt', parentId: 'cntt', ma: 'BM-KHMT', ten: 'Bộ môn Khoa học máy tính', vietTat: 'KHMT', idLoai: 'l-bomon', idDiaDiem: null, soNhanSu: 20, isLanhDao: false, isDaoTao: true, lanhDao: [] },

    { id: 'kck', parentId: 'iuh', ma: 'KCK', ten: 'Khoa Công nghệ Cơ khí', vietTat: 'K.CN Cơ khí', idLoai: 'l-khoa', idDiaDiem: 'dd-cs2', soNhanSu: 92, isLanhDao: false, isDaoTao: true, lanhDao: [], baNote: 'Minh họa Khoa trực thuộc Trường nhưng đặt xưởng thực hành tại Cơ sở 2 (CCTC_DiaDiem) — không cần tạo nút Cấp 1 giả cho Cơ sở 2.' },
    { id: 'tck', parentId: 'kck', ma: 'TCK', ten: 'Trung tâm Công nghệ Cơ khí', vietTat: 'TT CN Cơ khí', idLoai: 'l-tt', idDiaDiem: 'dd-cs2', soNhanSu: 14, isLanhDao: false, isDaoTao: false, lanhDao: [], baNote: 'Cấp 2 lồng Cấp 2 (Trung tâm thuộc Khoa). Nhờ bắt buộc chọn Loại đơn vị nên hệ thống phân biệt rõ với Bộ môn (Cấp 3) khi đồng bộ EDU.' },
    { id: 'bm-ctm', parentId: 'kck', ma: 'BM-CTM', ten: 'Bộ môn Chế tạo máy', vietTat: 'CTM', idLoai: 'l-bomon', idDiaDiem: null, soNhanSu: 26, isLanhDao: false, isDaoTao: true, lanhDao: [] },

    { id: 'kkho', parentId: 'iuh', ma: 'KKHO', ten: 'Khoa Công nghệ Hóa học', vietTat: 'K.CN Hóa học', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 64, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'tho', parentId: 'kkho', ma: 'THO', ten: 'Trung tâm Công nghệ Hóa', vietTat: 'TT CN Hóa', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 10, isLanhDao: false, isDaoTao: false, lanhDao: [], baNote: 'Cấp 2 lồng Cấp 2 — file Legacy gán nhầm loại "Khoa" và không thể hiện trực thuộc Khoa Công nghệ Hóa học.' },

    { id: 'kcb', parentId: 'iuh', ma: 'KCB', ten: 'Khoa Khoa học Cơ bản', vietTat: 'K.KHCB', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 58, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kllct', parentId: 'iuh', ma: 'KLLCT', ten: 'Khoa Lý luận chính trị', vietTat: 'K.LLCT', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 34, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'knn', parentId: 'iuh', ma: 'KNN', ten: 'Khoa Ngoại ngữ', vietTat: 'K.Ngoại ngữ', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 68, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kqtkd', parentId: 'iuh', ma: 'KQTKD', ten: 'Khoa Quản trị Kinh doanh', vietTat: 'K.QTKD', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 74, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'ktn', parentId: 'iuh', ma: 'KTN', ten: 'Khoa Tài chính - Ngân hàng', vietTat: 'K.TC-NH', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 48, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'ktmdl', parentId: 'iuh', ma: 'KTMDL', ten: 'Khoa Thương mại Du lịch', vietTat: 'K.TMDL', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 52, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'klh', parentId: 'iuh', ma: 'KLH', ten: 'Khoa Luật và Khoa học chính trị', vietTat: 'K.L&KHCT', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 36, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kcnd', parentId: 'iuh', ma: 'KCND', ten: 'Khoa Công nghệ Điện', vietTat: 'K.CN Điện', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 62, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kdt', parentId: 'iuh', ma: 'KDT', ten: 'Khoa Công nghệ Điện tử', vietTat: 'K.CN Điện tử', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 56, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kdl', parentId: 'iuh', ma: 'KDL', ten: 'Khoa Công nghệ Động lực', vietTat: 'K.CN Động lực', idLoai: 'l-khoa', idDiaDiem: 'dd-cs2', soNhanSu: 54, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'knl', parentId: 'iuh', ma: 'KNL', ten: 'Khoa Công nghệ Nhiệt - Lạnh', vietTat: 'K.CN Nhiệt lạnh', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 38, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'ktr', parentId: 'iuh', ma: 'KTR', ten: 'Khoa Công nghệ May - Thời trang', vietTat: 'K.May TT', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 44, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kxd', parentId: 'iuh', ma: 'KXD', ten: 'Khoa Kỹ thuật Xây dựng', vietTat: 'K.KTXD', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 40, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kdd', parentId: 'iuh', ma: 'KDD', ten: 'Khoa Điều dưỡng', vietTat: 'K.Điều dưỡng', idLoai: 'l-khoa', idDiaDiem: 'dd-tsc', soNhanSu: 24, isLanhDao: false, isDaoTao: true, lanhDao: [] },

    // ===== 5 VIỆN (TP.HCM) =====
    { id: 'pqlsdh', parentId: 'iuh', ma: 'PQLSĐH', ten: 'Viện Đào tạo quốc tế và Sau đại học', vietTat: 'V.ĐTQT&SĐH', idLoai: 'l-vien', idDiaDiem: 'dd-tsc', soNhanSu: 22, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'vtckt', parentId: 'iuh', ma: 'V.TCKT', ten: 'Viện Tài chính - Kế toán', vietTat: 'V.TCKT', idLoai: 'l-vien', idDiaDiem: 'dd-tsc', soNhanSu: 64, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'vshtp', parentId: 'iuh', ma: 'VSHTP', ten: 'Viện Công nghệ Sinh học và Thực phẩm', vietTat: 'V.CNSH & TP', idLoai: 'l-vien', idDiaDiem: 'dd-tsc', soNhanSu: 58, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'vmt', parentId: 'iuh', ma: 'VMT', ten: 'Viện Khoa học Công nghệ và Quản lý Môi trường', vietTat: 'V.KHCN & QLMT', idLoai: 'l-vien', idDiaDiem: 'dd-tsc', soNhanSu: 46, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'vnckh', parentId: 'iuh', ma: 'V.NCKH', ten: 'Viện Nghiên cứu Khoa học và Chuyển giao Công nghệ', vietTat: 'V.NCKH & CGCN', idLoai: 'l-vien', idDiaDiem: 'dd-tsc', soNhanSu: 18, isLanhDao: false, isDaoTao: false, lanhDao: [] },

    // ===== TRUNG TÂM & ĐƠN VỊ KHÁC (TP.HCM) =====
    { id: 'thuvien', parentId: 'iuh', ma: 'THUVIEN', ten: 'Trung tâm Thư viện', vietTat: 'TT Thư viện', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 24, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'kqp', parentId: 'iuh', ma: 'KQP', ten: 'Trung tâm Giáo dục Quốc phòng và Thể chất', vietTat: 'TT GDQP&TC', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 32, isLanhDao: false, isDaoTao: true, lanhDao: [], baNote: 'Loại là Trung tâm (Cấp 2) nhưng vẫn bật Tham gia đào tạo = Có.' },
    { id: 'tqtht', parentId: 'iuh', ma: 'TQTHT', ten: 'Trung tâm Quản trị Hệ thống', vietTat: 'TT Quản trị HT', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 21, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'ttttt', parentId: 'iuh', ma: 'TTT-TT', ten: 'Trung tâm Thông tin - Truyền thông', vietTat: 'TT Thông tin - TT', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 15, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'ttnnth', parentId: 'iuh', ma: 'TTNNTH', ten: 'Trung tâm Ngoại ngữ - Tin học', vietTat: 'TTNNTH', idLoai: 'l-tt', idDiaDiem: 'dd-tsc', soNhanSu: 18, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'nxb', parentId: 'iuh', ma: 'NXB', ten: 'Nhà Xuất Bản', vietTat: 'NXB', idLoai: 'l-khac', idDiaDiem: 'dd-tsc', soNhanSu: 12, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'tckh', parentId: 'iuh', ma: 'TCKH', ten: 'Tạp chí Khoa học', vietTat: 'TCKH', idLoai: 'l-khac', idDiaDiem: 'dd-tsc', soNhanSu: 8, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'vpdoan', parentId: 'iuh', ma: '224', ten: 'Văn phòng Đoàn Thanh niên', vietTat: 'VP Đoàn TN', idLoai: 'l-khac', idDiaDiem: 'dd-tsc', soNhanSu: 6, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'vpcd', parentId: 'iuh', ma: '223', ten: 'Văn phòng Công đoàn', vietTat: 'VP Công đoàn', idLoai: 'l-khac', idDiaDiem: 'dd-tsc', soNhanSu: 5, isLanhDao: false, isDaoTao: false, lanhDao: [] },

    // ===== PHÂN HIỆU QUẢNG NGÃI (CẤP 1 — KHÔNG PHÁP NHÂN RIÊNG) =====
    {
      id: 'phqn', parentId: 'iuh', ma: 'PHQN', ten: 'Phân hiệu Quảng Ngãi', vietTat: 'PHQN',
      idLoai: 'l-phanhieu', idDiaDiem: 'dd-phqn', soNhanSu: 115, isLanhDao: false, isDaoTao: false,
      lanhDao: [],
      baNote: 'Cấp 1 – Điều hành nhưng KHÔNG có tư cách pháp nhân riêng theo Luật GDĐH. Tự sinh Trụ sở chính Phân hiệu và có Ban Lãnh đạo riêng.'
    },
    {
      id: 'bld-phqn', parentId: 'phqn', ma: 'BLD-PHQN', ten: 'Ban Lãnh đạo Phân hiệu Quảng Ngãi', vietTat: 'BLĐ - PHQN',
      idLoai: 'l-ban', idDiaDiem: 'dd-phqn', soNhanSu: 3, isLanhDao: true, isDaoTao: false,
      lanhDao: [{ hoTen: 'Giám đốc Phân hiệu Quảng Ngãi', vaiTro: 'Trưởng', tuNgay: '01/01/2023', denNgay: '', soQD: '112/QĐ-ĐHCN', daiDien: false }],
      baNote: 'Ban lãnh đạo riêng của Phân hiệu: đề xuất từ Khoa ở Quảng Ngãi tự duyệt qua đây rồi lên Ban Giám hiệu Trường.'
    },
    { id: 'pth-phqn', parentId: 'phqn', ma: 'PTH-PHQN', ten: 'Phòng Tổng hợp', vietTat: 'P.TH', idLoai: 'l-phong', idDiaDiem: 'dd-phqn', soNhanSu: 16, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'ctsv-phqn', parentId: 'phqn', ma: 'CTSV-PHQN', ten: 'Phòng Giáo vụ và Công tác sinh viên', vietTat: 'P.GV & CTSV', idLoai: 'l-phong', idDiaDiem: 'dd-phqn', soNhanSu: 14, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'ktx-phqn', parentId: 'phqn', ma: 'CS5-KTX', ten: 'Ký túc xá Phân hiệu Quảng Ngãi', vietTat: 'KTX - PHQN', idLoai: 'l-khac', idDiaDiem: 'dd-phqn', soNhanSu: 8, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'kcn-phqn', parentId: 'phqn', ma: 'KCN-PHQN', ten: 'Khoa Công nghệ', vietTat: 'K.CN', idLoai: 'l-khoa', idDiaDiem: 'dd-phqn', soNhanSu: 32, isLanhDao: false, isDaoTao: true, lanhDao: [], baNote: 'Bằng chứng trực diện với BA: Khoa này nằm ở TẦNG 3 (khác tầng 2 của Khoa CNTT TP.HCM) nhưng cùng Cấp 2 – Nghiệp vụ nên đồng bộ EDU chính xác 100%.' },
    { id: 'bm-cn-phqn', parentId: 'kcn-phqn', ma: 'BM-CN-PHQN', ten: 'Bộ môn Điện - Cơ khí', vietTat: 'Đ-CK', idLoai: 'l-bomon', idDiaDiem: null, soNhanSu: 16, isLanhDao: false, isDaoTao: true, lanhDao: [], baNote: 'Nằm ở TẦNG 4 nhưng cùng Cấp 3 – Cơ bản như Bộ môn ở TP.HCM (Tầng 3).' },
    { id: 'kkt-phqn', parentId: 'phqn', ma: 'KKT-PHQN', ten: 'Khoa Kinh tế', vietTat: 'K.KT', idLoai: 'l-khoa', idDiaDiem: 'dd-phqn', soNhanSu: 22, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kcb-phqn', parentId: 'phqn', ma: 'KCB-PHQN', ten: 'Khoa Khoa học Cơ bản & KTCS', vietTat: 'K.KHCB&KTCS', idLoai: 'l-khoa', idDiaDiem: 'dd-phqn', soNhanSu: 20, isLanhDao: false, isDaoTao: true, lanhDao: [] },

    // ===== CƠ SỞ THANH HÓA (CẤP 1 — KHÔNG PHÁP NHÂN RIÊNG) =====
    {
      id: 'csth', parentId: 'iuh', ma: 'CSTH', ten: 'Cơ sở Thanh Hóa', vietTat: 'CSTH',
      idLoai: 'l-phanhieu', idDiaDiem: 'dd-csth', soNhanSu: 98, isLanhDao: false, isDaoTao: false,
      lanhDao: [],
      baNote: 'Cấp 1 – Điều hành (không có pháp nhân riêng). Có Ban Lãnh đạo, 2 Phòng, KTX và 3 Khoa trực thuộc.'
    },
    {
      id: 'bld-csth', parentId: 'csth', ma: 'BLD-CSTH', ten: 'Ban lãnh đạo Cơ sở Thanh Hóa', vietTat: 'BLĐ - CSTH',
      idLoai: 'l-ban', idDiaDiem: 'dd-csth', soNhanSu: 3, isLanhDao: true, isDaoTao: false,
      lanhDao: [{ hoTen: 'Giám đốc Cơ sở Thanh Hóa', vaiTro: 'Trưởng', tuNgay: '01/01/2023', denNgay: '', soQD: '115/QĐ-ĐHCN', daiDien: false }]
    },
    { id: 'phcth-csth', parentId: 'csth', ma: 'PHCTH-CSTH', ten: 'Phòng Hành chính - Tổng hợp', vietTat: 'P.HCTH', idLoai: 'l-phong', idDiaDiem: 'dd-csth', soNhanSu: 15, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'pgv-csth', parentId: 'csth', ma: 'PGV-CSTH', ten: 'Phòng Giáo vụ', vietTat: 'P.GV', idLoai: 'l-phong', idDiaDiem: 'dd-csth', soNhanSu: 12, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'ktx-csth', parentId: 'csth', ma: 'CS3-KTX', ten: 'Ký túc xá Cơ sở Thanh Hóa', vietTat: 'KTX - CSTH', idLoai: 'l-khac', idDiaDiem: 'dd-csth', soNhanSu: 8, isLanhDao: false, isDaoTao: false, lanhDao: [] },
    { id: 'kcn-csth', parentId: 'csth', ma: 'KCN-CSTH', ten: 'Khoa Công nghệ', vietTat: 'K.CN', idLoai: 'l-khoa', idDiaDiem: 'dd-csth', soNhanSu: 26, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'kkt-csth', parentId: 'csth', ma: 'KKT-CSTH', ten: 'Khoa Kinh tế', vietTat: 'K.KT', idLoai: 'l-khoa', idDiaDiem: 'dd-csth', soNhanSu: 18, isLanhDao: false, isDaoTao: true, lanhDao: [] },
    { id: 'khcb-csth', parentId: 'csth', ma: 'KHCBNA', ten: 'Khoa Khoa học Cơ bản & KTCS', vietTat: 'K.KHCB&KTCS', idLoai: 'l-khoa', idDiaDiem: 'dd-csth', soNhanSu: 16, isLanhDao: false, isDaoTao: true, lanhDao: [] },
  ],

  hoSoPhapNhan: {
    maBoPhan: 'IUH',
    tenBoPhan: 'Trường Đại học Công nghiệp TP.HCM',
    tenTiengAnh: 'Industrial University of Ho Chi Minh City',
    vietTat: 'IUH',
    loaiPhapNhan: 'Cơ sở đào tạo',
    phanLoai: 'Cơ sở giáo dục đại học công lập',
    loaiHinhTruong: 'Trường đại học',
    loaiHinhCoSo: 'Công lập tự chủ',
    coQuanQuanLy: 'Bộ Công Thương',
    maSoThue: '0303702777',
    soQDThanhLap: '214/2004/QĐ-TTg',
    ngayKyQDThanhLap: '24/12/2004',
    dienThoai: '028 3894 0390',
    fax: '028 3894 6268',
    email: 'dhcn@iuh.edu.vn',
    website: 'https://iuh.edu.vn',
    diaChi: '12 Nguyễn Văn Bảo, Phường 4, Quận Gò Vấp, TP. Hồ Chí Minh',
    taiKhoanNganHang: [
      { nganHang: 'VietinBank – CN 7 TP.HCM', soTK: '113000012345', tenTK: 'Trường Đại học Công nghiệp TP.HCM' },
      { nganHang: 'BIDV – CN Gia Định', soTK: '13510000987654', tenTK: 'Trường Đại học Công nghiệp TP.HCM' },
    ],
    lichSuDoiTen: [
      { tenCu: 'Trường Cao đẳng Công nghiệp IV', tenTiengAnhCu: 'Industrial College IV', soQD: '214/2004/QĐ-TTg', ngayKy: '24/12/2004' },
      { tenCu: 'Trường Trung học Kỹ thuật IV', tenTiengAnhCu: '', soQD: '149/QĐ-BCN', ngayKy: '15/09/1999' },
    ],
  },

  legacyAudit: [
    { nhom: 'Rác dữ liệu test', soDong: 2, viDu: 'ID 252 (TestPB - Test Phòng Ban), ID 253 (TESTTT - Test Trung tâm)', xuLy: 'Loại bỏ hoàn toàn, không migrate sang CCTC mới', status: 'danger' },
    { nhom: 'Gán nhầm cơ sở trong file cũ', soDong: 1, viDu: 'ID 242 (Khoa Công nghệ - PH. Quảng Ngãi) nằm trong Cơ sở 1 (TP.HCM)', xuLy: 'Chuyển đúng về nhánh Phân hiệu Quảng Ngãi hoặc gộp với KCN-PHQN', status: 'warn' },
    { nhom: 'Trùng lặp / Tên cũ - Tên mới', soDong: 16, viDu: 'PQLKH&HTQT1 vs CNQT vs PKHCN; THUVIEN vs TTV; KQP vs 231; CS5-* vs *-PHQN; CS3-* vs *-CSTH', xuLy: 'Gộp về 1 nút đơn vị duy nhất, chuyển tên cũ sang Lịch sử đổi tên', status: 'warn' },
    { nhom: 'Sai Loại phòng ban & cờ Đào tạo', soDong: 14, viDu: 'P.KT&ĐBCL, P.QLKTX, TT GDQP&TC gán loại "Khoa"; P.TCHC, P.TCKT tick Đào tạo = TRUE; Khoa LLCT tick FALSE', xuLy: 'Chuẩn hóa đúng Loại đơn vị (Phòng / Khoa / Viện / Trung tâm) và cờ IsThamGiaDaoTao', status: 'info' },
    { nhom: 'Cơ sở 2 (chỉ là địa điểm)', soDong: 1, viDu: 'ID 202 (CS2 Phòng Chức Năng)', xuLy: 'Đưa vào Danh mục Cơ sở (CCTC_DiaDiem, loại Địa điểm đào tạo), không tạo nhánh Cấp 1 giả', status: 'ok' },
    { nhom: 'Cơ sở Thái Bình, Nghệ An & Khoán', soDong: 14, viDu: 'CS Thái Bình (6), CS Nghệ An (4), Trường TH Nhựt Tân, HĐ trường (Ngoài trường), CTV Đoàn (Khoán)', xuLy: 'Chờ TCCB IUH xác nhận: còn hoạt động thì đưa lên cây, ngừng thì đánh dấu Ngày giải thể', status: 'info' },
  ],
};
