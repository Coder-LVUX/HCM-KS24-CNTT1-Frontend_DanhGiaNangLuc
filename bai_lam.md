# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Nguyễn Lê Vũ
- **Lớp:** HCM-KS24-CNTT1
- **Link repository:** https://github.com/Coder-LVUX/HCM-KS24-CNTT1-Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm: npm run api:cham.
2. Gõ từ khoá "tieu" vào ô tìm kiếm (request bắt đầu bằng "tieu" bị trễ 2,5 giây).
3. Ngay sau khi request "tieu" được gửi đi (chưa kịp trả về), xoá hết ô tìm kiếm hoặc gõ tiếp từ khoá khác (ví dụ "truyen", request này chỉ trễ 0,1 giây).
```

Kết quả hiển thị:

```text
Ban đầu bảng hiển thị đúng kết quả của từ khoá mới ("truyen" hoặc toàn bộ danh sách), nhưng khoảng 2 giây sau bảng tự động đổi lại thành danh sách kết quả của từ khoá cũ "tieu".
```

Kết quả đúng:

```text
Bảng phải luôn hiển thị kết quả khớp với từ khoá mới nhất đang có trong ô tìm kiếm ("truyen" hoặc toàn bộ danh sách), không bị kết quả của request cũ ghi đè lên.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không huỷ request cũ và không kiểm tra thứ tự phản hồi khi tham số thay đổi. Do đó khi request cũ ("tieu", trễ 2,5 giây) trả về sau request mới ("truyen", trễ 0,1 giây), hàm `setData(res.data.data)` của request cũ vẫn chạy và ghi đè lên dữ liệu mới nhất (lỗi race condition).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết hook `useDebounce` 500ms và đồng bộ `searchParams` với ô tìm kiếm, lọc, phân trang | `src/hooks/useDebounce.js`, `src/pages/ProductListPage.jsx` | Giữ và sửa nhẹ | Cần đảm bảo khi bấm Back/Forward trình duyệt thì `searchText` đồng bộ theo URL mà không bị ghi đè bởi giá trị debounce cũ | Chạy `npm run dev` + `npm run api`, gõ `"tieu"` chỉ thấy 1 request sau 500ms, bấm Back/Forward hiển thị đúng danh sách |
| 2 | Sửa hook `useProductSearch_ai.js` dùng `AbortController` để tránh race condition | `src/hooks/useProductSearch.js` | Giữ | Cần bỏ qua lỗi `ERR_CANCELED` khi abort request cũ để không hiện thông báo lỗi giả và không tắt `loading` khi request mới đang chạy | Chạy `npm run api:cham`, gõ `"tieu"` rồi đổi nhanh sang `"truyen"`, danh sách giữ đúng kết quả `"truyen"` và không bị ghi đè |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): dùng `.trim()` trước khi đồng bộ lên URL và gửi tham số `q` lên API để tránh tìm kiếm rỗng sai lệch.
- Tham số `page` trên URL không hợp lệ (ví dụ `page=-3`, `page=0`, `page=abc`): hàm `parsePage` kiểm tra `Number.isInteger(num) && num >= 1`, nếu sai tự động đưa về trang `1`.
- Tham số `page` vượt quá tổng số trang (ví dụ `page=999`): API trả về mảng rỗng và giao diện hiển thị trạng thái `empty-state` ("Chưa có sản phẩm nào.") thay vì lỗi.
