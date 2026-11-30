# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Nguyễn Duy Quang Nhật
- **Lớp:** HCM-KS24-CNTT1
- **Link repository:** https://github.com/NDQnhat/HCM-KS24-CNTT1_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** window
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 984ede2b2c24c2151ddc0b38581e07b1a48fffbf
- **Phiên bản Node.js (gõ `node -v`):** v26.13.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [ ] 4.1.1. Bố cục trang
- [ ] 4.1.2. Bảng sản phẩm
- [ ] 4.1.3. Định dạng dữ liệu
- [ ] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [ ] 4.2.1. Tải danh sách
- [ ] 4.2.2. Form thêm sản phẩm
- [ ] 4.2.3. Gửi form
- [ ] 4.2.4. Sửa sản phẩm
- [ ] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [ ] 4.3.1. Tìm kiếm và lọc
- [ ] 4.3.2. Phân trang
- [ ] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy server ở chế độ chậm (npm run api:cham) rồi mở trang /products
2. Tìm "tieu" trong ô tìm kiếm, đợi khoảng 500ms để request GET /api/products?q=tieu được gửi đi (request này mất 2,5 giây mới trả về)
3. Trong lúc request "tieu" chưa trả về xong, xoá hết chữ trong ô tìm kiếm (hoặc đổi sang từ khoá/danh mục khác, ví dụ chọn danh mục "Truyện tranh") và đợi 500ms để request mới được gửi đi (request này chỉ mất 0,1 giây)
```

Kết quả hiển thị:

```text
Ban đầu danh sách hiện đúng kết quả của bộ lọc mới (tất cả sản phẩm hoặc danh mục "Truyện tranh"). Nhưng khoảng 2 giây sau, request "tieu" cũ trả về chậm hơn nên danh sách bị nhảy ngược về các sản phẩm chứa "tieu", trong khi ô tìm kiếm đang trống hoặc đang chọn "Truyện tranh"
```

Kết quả đúng:

```text
Danh sách phải luôn giữ kết quả khớp với từ khoá/bộ lọc mới nhất hiện tại, không bị kết quả của request cũ trả về muộn ghi đè lên
```

#### b) Vì sao hook hiển thị sai

Hook trong useProductSearch_ai.js không huỷ request cũ (do chưa dùng AbortController) hoặc kiểm tra xem request có còn là mới nhất không khi tham số thay đổi, nên khi mạng chậm, request gửi trước nhưng trả về sau vẫn chạy setData và setTotal, ghi đè dữ liệu của request mới hơn

#### c) Hook đã sửa

file: src/hooks/useProductSearch.js và trang danh sách

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Bạn là 1 dev React làm việc theo yêu cầu của tôi. Tôi đang code trang danh sách ở Products.jsx dùng react-router-dom với axiosClient. Nhiệm vụ của bạn là làm thêm tìm kiếm debounce 500ms, lọc category với status, chia trang 8 cái/trang rồi đồng bộ lên URL để bấm back không bị mất. Cấm dùng thư viện ngoài hay đụng vào file mẫu. Trả code xử lý trong Products.jsx thôi. | Đoạn code dùng `useSearchParams` đồng bộ URL, `setTimeout` 500ms cho `search-input` và phân trang (`booknest_admin/src/pages/Products.jsx`) | Sửa | Code AI lúc đầu hay bị nhảy lại trang 1 khi bấm Back/Forward do effect debounce chạy lại, nên sửa thêm điều kiện `searchText !== q` trước khi cập nhật URL. | |
| 2 | Bạn đóng vai senior FE có kinh nghiệm lâu năm, nhiệm vụ của bạn là soi cho tôi hook useProductSearch_ai.js. Chạy api:cham gõ "tieu" xong xoá luôn thì bảng bị nhảy lại kết quả cũ. Chỉ thẳng lỗi sai rồi viết lại hook mới ở src/hooks/useProductSearch.js dùng AbortController huỷ request cũ đi. Giải thích ngắn thôi sau khi làm | Giải thích lỗi race condition và viết hook mới có `AbortController` + `signal` trong `useEffect` (`booknest_admin/src/hooks/useProductSearch.js`) | Sửa | AI viết `AbortController` đúng hướng nhưng thiếu hàm `reload` cho nút thử lại và cần bỏ qua lỗi `ERR_CANCELED` khi huỷ request, nên thêm vào cho khớp `Products.jsx`. | |

## Ghi chú (không tính điểm)