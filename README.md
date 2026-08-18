# Bcons Central Park

Landing page React cho dự án khu nhà ở phức hợp cao tầng tại phường Tam Hiệp, Đồng Nai. Website tập trung vào nội dung đã được đối chiếu, trải nghiệm responsive và form đăng ký tư vấn lưu vào Supabase.

## Tính năng

- Landing page một trang, responsive trên desktop và mobile
- Hero, tổng quan, vị trí Google Maps, tiện ích dự kiến, thư viện căn hộ, timeline và FAQ
- Hiệu ứng reveal khi cuộn, gallery/lightbox, menu mobile và hỗ trợ `prefers-reduced-motion`
- Form họ tên + số điện thoại có validation, honeypot chống spam và lưu UTM
- API route kết nối Supabase bằng publishable key, không để lộ quyền đọc dữ liệu
- SEO metadata, Open Graph card, JSON-LD và nguồn tham khảo công khai
- Phông chữ được self-host trong dự án, không phụ thuộc Google Fonts khi tải trang

## Chạy local

Yêu cầu Node.js `>= 22.13.0`.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Điền các biến môi trường trong `.env.local`:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_replace_me
SITE_URL=https://ten-mien-cua-ban.vn
```

`SITE_URL` là origin công khai dùng để tạo canonical URL, sitemap và metadata. Sau khi gắn tên miền riêng, đặt biến này ở môi trường production, không thêm dấu `/` ở cuối.

## SEO và tên miền

- `GET /robots.txt`: cho phép crawl và trỏ đến sitemap.
- `GET /sitemap.xml`: khai báo URL chuẩn theo `SITE_URL`.
- Trang chủ xuất canonical metadata cùng JSON-LD `WebSite`, `WebPage` và `ApartmentComplex`.
- Font giao diện được phục vụ từ `/fonts` để ổn định kiểu chữ, hiệu năng và quyền riêng tư.

Sau khi đổi tên miền, cập nhật `SITE_URL`, gửi `/sitemap.xml` trong Google Search Console và yêu cầu lập chỉ mục URL chính.

## Supabase

Chạy migration tại [`supabase/migrations/2026081801_create_leads.sql`](supabase/migrations/2026081801_create_leads.sql).

Migration tạo bảng `public.leads`, bật Row Level Security, chỉ cấp quyền `INSERT` cho vai trò `anon`/`authenticated` và không tạo policy đọc. Form gửi dữ liệu qua `POST /api/leads`.

Các cột chính: `full_name`, `phone`, `interest`, `consent`, UTM và `created_at`.

## Kiểm tra

```bash
npm run lint
npm run build
```

## Lưu ý nội dung

“Bcons Central Park” là tên nhận diện đang được sử dụng trên thị trường. Tên pháp lý theo nguồn công khai là “Dự án Khu nhà ở phức hợp cao tầng phường Tam Hiệp”. Hình ảnh phối cảnh chỉ mang tính minh họa; giá bán, chính sách và thời điểm bàn giao chỉ nên cập nhật khi có công bố chính thức.

Nguồn chính được dẫn trực tiếp trong footer của website, gồm Tập đoàn Bcons và Cổng thông tin tỉnh Đồng Nai.
