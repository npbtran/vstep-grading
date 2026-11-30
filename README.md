# Sổ chấm VSTEP Writing

Công cụ miễn phí cho giáo viên chấm, phân tích và hỗ trợ sinh viên viết lại bài VSTEP Writing Task 1 và Task 2 (B1–B2, sinh viên không chuyên tiếng Anh).

**Địa chỉ:** https://npbtran.github.io/vstep-grading/

Site do TS. Nguyễn Phương Bảo Trân (Khoa Ngoại ngữ, Trường Đại học Cần Thơ) xây dựng và vận hành.

## Chức năng

1. **Nhập bài** theo lớp, nhóm, tuần và task: nhập tay, nhiều tệp .txt, CSV hoặc khôi phục bản sao lưu .json.
2. **Chấm từng bài:** rubric 4 tiêu chí (TR, CC, LR, GRA), ghi lỗi bằng cách bôi đen đoạn sai, nhận xét theo mẫu, lịch sử phản hồi, trạng thái chưa chấm / đang chấm / đã chấm / cần viết lại, bản viết lại nối với bài gốc.
3. **Tổng hợp lỗi:** bản chính thức chỉ mở khi mọi bài trong nhóm hoặc tuần đã chấm xong.
4. **Dashboard:** phân bố điểm, điểm theo tiêu chí, tiến bộ theo tuần, tần suất lỗi, bài tiêu biểu, so sánh nhóm.
5. **Học liệu:** worksheet sửa lỗi, phiếu sửa bài cá nhân, slide chữa bài – tạo từ câu sai thật của sinh viên.
6. **Lộ trình nâng band:** lộ trình chung và cá nhân theo tiêu chí yếu nhất.
7. **Rubric & mẫu nhận xét** dùng lại cho các đợt sau; **xuất** báo cáo, CSV, sao lưu.

## Dữ liệu và quyền riêng tư

- Repo này **chỉ chứa code**. Không đưa bài viết, ảnh bài làm, tên hay MSSV sinh viên vào repo.
- Site chỉ lưu mã bài, không lưu họ tên hay MSSV sinh viên; điểm và bậc là ước tính phục vụ dạy học, không phải kết quả thi VSTEP chính thức.
- Dữ liệu của mỗi giáo viên lưu trong Supabase (các bảng `grading_*`), được bảo vệ bằng Row Level Security: mỗi giáo viên chỉ đọc và sửa dữ liệu của mình; chủ site (cột `is_admin`) được xem, theo điều khoản hiện khi đăng ký.
- `config.js` chứa khóa *publishable* của Supabase. Khóa này được thiết kế để công khai; tuyệt đối không đưa khóa `service_role` vào repo.

## Cài đặt (cho người tự triển khai)

1. Tạo project Supabase, chạy lần lượt `supabase/schema.sql` rồi `supabase/schema_v2_an_toan.sql` trong SQL Editor (v2 thêm duyệt tài khoản, nhật ký truy cập và quyền tự xóa dữ liệu).
2. Thêm địa chỉ site vào Authentication → URL Configuration → Redirect URLs.
3. Sửa `config.js` theo URL và khóa publishable của project.
4. Bật GitHub Pages (nhánh `main`, thư mục gốc).
5. Đăng ký tài khoản trên site, rồi cấp quyền quản trị:
   `update public.grading_profiles set is_admin = true, approved = true where email = '...';`
6. Giáo viên mới đăng ký sẽ ở trạng thái chờ; chủ site duyệt ở trang Quản trị.

## Đóng góp cải tiến

Đồng nghiệp muốn cải tiến site:

1. Liên hệ chủ site để được thêm làm collaborator (hoặc fork repo).
2. Tạo nhánh mới, sửa code, mở **pull request** mô tả thay đổi và lý do sư phạm.
3. Chủ site xem xét và gộp vào nhánh `main`; GitHub Pages tự cập nhật sau vài phút.

Cấu trúc code: `index.html` (giao diện, CSS), `js/01-core.js` … `js/09-export.js` (logic, mỗi tệp một chức năng: lõi, lưu trữ và đăng nhập, tiện ích giao diện, nhập bài, chấm bài, tổng hợp và dashboard, học liệu, lộ trình và cấu hình, xuất dữ liệu), `config.js` (cấu hình Supabase), `supabase/schema.sql` (cơ sở dữ liệu).
