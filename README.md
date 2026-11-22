# CamShop PWA 1.2.0

Ứng dụng quản lý bán quần áo tại Nhật, giao diện tiếng Việt, dùng trên iPhone và Mac. Địa chỉ giữ nguyên: https://clam8286.github.io/camshop/ . Mã giao diện được phục vụ bằng GitHub Pages; sổ và ảnh chỉ nằm trên thiết bị, không tải lên GitHub, không có server dữ liệu hoặc đồng bộ cloud.

## Những gì đã nâng cấp

- Mở trực tiếp, bỏ khóa truy cập. Máy có dữ liệu mã hóa 1.1.1 sẽ được yêu cầu mật khẩu cũ một lần để chuyển sổ. Máy mới không cần mật khẩu.
- Sản phẩm có tên mẫu, màu, kích cỡ và SKU riêng. SKU tự gợi ý khi nhập sản phẩm mới; có thể sửa tay hoặc bấm Gợi ý SKU. SKU trùng bị từ chối. Tên/SKU cũ được giữ nguyên cho đến khi chủ động sửa.
- Một ảnh chính: chọn thư viện/tệp hoặc chụp bằng camera được thiết bị hỗ trợ. Thu nhỏ tại máy, cạnh dài tối đa 1280px, chuyển JPEG và bỏ metadata gốc. Ảnh đầu vào tối đa 20 MB/80 triệu pixel; ảnh lưu tối đa 2 MB, thường nhỏ hơn 350 KB. HEIC phụ thuộc trình duyệt; nếu không đọc được, chọn JPEG.
- Mở chi tiết sản phẩm → Tạo biến thể / sao chép. Giữ tên mẫu và ảnh, đổi màu/size, tạo SKU khác. Đổi ảnh một biến thể không đổi ảnh các biến thể khác.
- Khi tạo đơn, mở Chọn hàng bằng ảnh: tìm tên/màu/size/SKU rồi chọn đúng lô; vẫn có danh sách lô như trước. Giá vốn vẫn tính theo lô, không theo ảnh.
- Sao lưu đầy đủ ZIP gồm ledger.json và ảnh JPEG. JSON chỉ chứa dữ liệu số, không chứa ảnh hoặc đường dẫn ảnh. Nhập ZIP/JSON thay thế toàn bộ sổ, có xác nhận; không cộng dồn.
- Nhắc sao lưu sau 10 lần thay đổi hoặc 7 ngày có thay đổi; sổ chưa có backup sẽ nhắc ngay. Nhắc dựa trên bản đã tạo, trình duyệt không xác nhận được bạn đã cất tệp ở nơi an toàn.
- Form vừa màn hình nhỏ; Sửa sản phẩm dùng được cả khi đã có lô nhập. Giữ các kiểm tra chống âm kho và sai giá vốn/hoàn tiền.

## Cập nhật app đang dùng

1. Kết nối mạng, mở CamShop từ biểu tượng đang dùng.
2. Cài đặt → Kiểm tra bản cập nhật. Khi hiện Cập nhật app trên thanh trên, bấm và xác nhận. Chờ tải xong; không xóa biểu tượng hoặc dữ liệu trang web để cập nhật.
3. Nếu hiện Chuyển dữ liệu cũ, nhập mật khẩu cũ một lần. App chỉ chuyển sau khi giải mã và kiểm tra cả sổ hiện tại lẫn bản hoàn tác. Sai mật khẩu hoặc dữ liệu lỗi không ghi đè sổ.
4. Sau khi vào app, kiểm tra tồn và báo cáo năm, rồi Cài đặt → Sao lưu đầy đủ ZIP (có ảnh).

Mật khẩu không còn bảo vệ sổ sau khi chuyển. Ai sử dụng được phiên trình duyệt này có thể mở app; ZIP/JSON xuất ra cũng không mã hóa. Bản mã hóa gốc được giữ nội bộ để dự phòng chuyển đổi; nút tải bản mã hóa cũ là tệp phục vụ khôi phục kỹ thuật, không phải JSON thường để nhập bằng nút Nhập ZIP/JSON. Không đổi access-config.js khi vẫn còn thiết bị cần chuyển dữ liệu.

## Cách dùng nhanh

1. Kho hàng → Thêm sản phẩm → tên mẫu, màu, size → ảnh nếu cần → Xem lại → Xác nhận lưu.
2. Kho hàng → Nhập hàng: nhiều dòng VND/JPY, FX VND cho 1 JPY; phí nhập chung chia theo giá trị hoặc số lượng. Kiểm tra vốn mỗi chiếc trước khi lưu.
3. Đơn bán → Tạo đơn → chọn lô bằng ảnh hoặc danh sách, số chiếc, giá và phí gửi → lưu. Mở đơn để ghi Thu tiền, tracking và trạng thái gửi.
4. Hoàn hàng thật: ghi phiếu hoàn để giảm doanh thu, chỉ nhập lại kho khi hàng bán tiếp được. Ghi Chi hoàn tiền riêng khi thực trả; không trừ hai lần. Chuyển nội bộ không tạo doanh thu.
5. Tiền & lương → ghi ngày nhận, giờ làm, đơn giá và phụ cấp. Tổng quan chọn năm để xem doanh thu, lợi nhuận sau giá vốn, lương và tồn đầu/cuối năm.
6. Sửa dữ liệu đã nhập qua Sửa/chi tiết. App chặn thay đổi gây sai liên kết; dọn dữ liệu thử qua Cài đặt → Xóa dữ liệu / về ban đầu. Có thể giữ danh mục và ảnh. Hoàn tác một bước giữ cả ảnh cho đến lần ghi tiếp theo.

## Chuyển giữa iPhone và Mac

Trên thiết bị có sổ mới nhất, xuất ZIP đầy đủ → chuyển qua AirDrop/Files → nhập ZIP trên thiết bị còn lại. Kiểm tra số sản phẩm, đơn, tồn và báo cáo sau khi nhập. Không sửa song song hai sổ rồi kỳ vọng ghép tự động. JSON tương thích dữ liệu số cũ, nhưng nhập JSON sẽ tạo sổ không ảnh. ZIP nguyên bản do CamShop tạo được hỗ trợ đến 100 MB; không nén lại bằng phần mềm khác.

iPhone: Safari → Chia sẻ → Thêm vào Màn hình chính. Mở từ biểu tượng, tải đủ một lần có mạng rồi thử chế độ máy bay. Mac mở cùng URL bằng Safari/Chrome. Mỗi trình duyệt/biểu tượng có thể giữ một sổ riêng; xóa dữ liệu trang web, mất máy hoặc trình duyệt thu hồi bộ nhớ có thể mất dữ liệu, nên giữ ZIP ngoài app.

## Kiến trúc và tính toàn vẹn

- JavaScript ES modules, HTML/CSS responsive, không dependency runtime ngoài mạng, không bước npm build.
- domain.js + decimal.js giữ quy tắc sổ và số thập phân chính xác bằng BigInt fixed 18 chữ số; schema 1 có trường sản phẩm tùy chọn để đọc sổ cũ.
- IndexedDB giữ nguyên tên kho theo đường dẫn cũ, nâng cấu trúc từ v1 lên v2 thêm images (Blob). Current, previous và ảnh mới được lưu trong cùng transaction. CAS revision chặn tab cũ ghi đè; thiếu ảnh hoặc quota thất bại thì hủy toàn bộ transaction.
- Ảnh không dùng nữa chỉ dọn khi không còn tham chiếu từ current và previous. ZIP nhập đổi ID ảnh để không ghi đè ảnh đang cần cho hoàn tác.
- Chuyển mã hóa giải mã/validate trước, rồi kiểm tra revision và ghi nguyên tử; giữ bản ciphertext gốc. Không có mật khẩu rõ trong mã nguồn.
- ZIP stored entries có CRC32, giới hạn kích thước/số lượng, kiểm tra trùng tên/đường dẫn/cấu trúc. Chỉ nhập ZIP do app xuất. Không có mã thực thi trong backup.
- Service worker cache toàn bộ shell 1.2.0; chỉ đổi phiên bản sau khi tải đủ, cập nhật có người dùng bấm. Dữ liệu/ảnh không nằm trong cache shell.

## Chạy và kiểm thử trên Mac

```sh
cd CamShopPWA
python3 -m http.server 8780 --directory . --bind 127.0.0.1
```

Mở http://127.0.0.1:8780/dist/ . HTTPS hoặc localhost cần cho service worker và giải mã bản cũ; không mở bằng file://. Không cần Xcode, Team hoặc ký iPhone.

```sh
node --test tests/domain.test.mjs tests/media.test.mjs
```

Mở /tests/storage-browser.html để kiểm tra IndexedDB. Mở /tests/media-browser.html để kiểm tra ảnh; kiểm tra chuyển mã hóa cần nhập mật khẩu cũ, chỉ ở RAM, dùng database test ngẫu nhiên. Kiểm tra vault riêng: node tests/vault.test.mjs nhận mật khẩu qua stdin, không đưa vào lệnh shell hoặc file.

Kết quả kiểm thử 2026-11-22: 66 kiểm tra nghiệp vụ cũ; 4 nhóm kiểm tra ZIP/SKU/backup mới; 14 kiểm tra lưu trữ; 9 kiểm tra ảnh/transaction/hoàn tác; 7 kiểm tra chuyển mã hóa đều đạt. Trình duyệt thử: thêm ảnh, lưu/tải lại không khóa, tạo biến thể dùng chung ảnh, nhập hàng, chọn lô bằng ảnh để bán, xuất/nhập ZIP và hoàn tác. Viewport 390px: form rộng374px, lề8px, không tràn ngang. Camera vật lý, HEIC và mở offline bằng Home Screen cần thử thêm trên iPhone thật.

## Giới hạn

Một ảnh/sản phẩm; không album, quét mã vạch, đồng bộ trực tiếp Excel, ghép sổ hai chiều, liên kết ngân hàng hoặc tra tracking tự động. CSV là báo cáo để mở Excel. Các mục tiêu cá nhân không xác nhận thuế/bảo hiểm; chưa tính chi phí khác, chênh lệch tỷ giá hoặc giảm giá tồn kho. Trình duyệt quyết định dung lượng và thời gian giữ dữ liệu.

## Triển khai

GitHub Pages hiện dùng main /(root) của clam8286/camshop. Upload nội dung dist vào root (giữ .nojekyll và icons), README này thành README.md, cùng một commit để shell thống nhất. Không upload backup hoặc dữ liệu thử. Workflow trong gói chỉ là lựa chọn cho cấu trúc source/dist; không cần bật trên repo đang phục vụ từ nhánh.
