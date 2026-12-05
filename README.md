# CamShop 1.5.7

CamShop quản lý bán quần áo tại Nhật bằng tiếng Việt trên iPhone và Mac. GitHub Pages phục vụ giao diện. IndexedDB của từng trình duyệt giữ sổ và ảnh. Dùng ZIP để chuyển giữa thiết bị.

## Bản 1.5.7

Báo cáo có nút Xuất toàn bộ tháng để tải CSV tương thích với macro Excel CamShop.

## Bản 1.5.6

Ngày ở lời chào Tổng quan cập nhật theo giờ Nhật và ngôn ngữ giao diện.

## Bản 1.5.5

- Mở rộng tiếng Nhật cho giao diện và mẫu tin nhắn khách hàng.
- Logo và nhãn phiên bản có màu riêng trong chế độ tối.
- Nút Về CamShop ở trang chứng từ mở Tổng quan.

## Bản 1.5.4

- Thu tiền bằng JPY lưu tỷ giá 1. Thu bằng VND hiện số quy đổi trước khi lưu và chặn thu vượt số còn phải thu.
- Tạo đơn → Xem lại có thể chọn Đã thu đủ, Đã gửi hoặc cả hai. Đơn, khoản thu và vật tư gửi được lưu cùng lần xác nhận.
- Khi gửi thiếu tracking, có lựa chọn bổ sung mã sau và bộ lọc Đã gửi chưa có mã.
- Kho hàng → Hàng bán → Sửa nhanh sản phẩm cho phép sửa nhóm, loại và size theo nhiều dòng.
- Link trang chính có tham số như fbclid dùng được bản offline đã lưu.

## Bản 1.5.3

- Xác nhận đơn với tùy chọn Đã thu đủ để lưu đơn và một khoản thu JPY cùng lúc. Mặc định là chưa thu.
- Chọn sản phẩm có bộ đếm kết quả, bộ lọc thu gọn và nút × để bỏ từng điều kiện.
- Ngày ghi nhận và ngày gửi lấy theo giờ Nhật khi thao tác. Tổng quan tự cập nhật sau khi sang ngày mới.
- Đơn bán mặc định sắp theo thứ tự thêm mới nhất, kể cả khi nhập lùi ngày bán.
- Thông báo chế độ tối dùng nền tím đậm, chữ trắng ngà và nút Hoàn tác màu cam sáng.

## Bản 1.5.2

- Kho hàng → Hàng bán mở ở Còn hàng. Có bộ đếm theo trạng thái, bộ lọc Nhóm → Loại → Size và mục Đã lưu trữ. Lưu trữ ẩn mẫu khỏi bộ chọn tạo đơn, giữ tồn, ảnh và chứng từ. Mở Đã lưu trữ để khôi phục.
- Tạo đơn bán: bộ chọn có lọc Nhóm → Loại → Size, mặc định chỉ hiện hàng còn tồn. Tìm không dấu bằng nhiều từ, ví dụ tên và SKU.
- Kho hàng → Vật tư đóng gói → Thêm loại vật tư. Đặt tên, đơn vị và ngưỡng báo sắp hết. Có thể nhập lô và ghi dùng ngoài đơn. Loại tự thêm chưa có giao dịch có thể xóa. Trừ vật tư tự động khi gửi vẫn dành cho Letter Pack Light/Plus.
- Cài đặt → Tiếng Việt / 日本語. Đợt đầu dịch điều hướng và các nhãn, nút, trạng thái chính của Kho hàng và Đơn bán. Một số mô tả, thông báo và màn nâng cao vẫn dùng tiếng Việt. Dữ liệu nhập giữ nguyên.

## Bản 1.5.1 — mã local để tự kiểm thử

- Chế độ tối: cập nhật màu thông báo, nút Hoàn tác, ô chọn tháng và ô có lương. Căn ngày đầu tháng theo đúng thứ trong tuần.
- Tiền & lương: Dòng tiền lọc theo khoảng ngày, tài khoản và loại giao dịch. Lương lọc theo khoảng ngày. CSV lấy các dòng phù hợp hoặc tháng đang xem trong Lịch lương. Các thẻ tổng hợp giữ kỳ ghi trên nhãn.
- Đơn bán: bố trí lại bộ lọc theo lưới tự xuống hàng.
- Màn hình chính: dùng mascot quả cam cầm túi hồng cho Apple Touch Icon và các ảnh trong manifest.
- Cài đặt → Sao lưu & chuyển sổ → Lưu ZIP vào Google Drive: tạo ZIP đầy đủ. Chọn Drive trong bảng chia sẻ nếu có, hoặc tải ZIP xuống rồi tải lên Drive thủ công.

Chạy bản local từ thư mục CamShopPWA bằng `python3 -m http.server 8765 --bind 127.0.0.1 --directory dist` và mở http://127.0.0.1:8765/. Sổ local dùng riêng theo địa chỉ trình duyệt.

## Bản 1.5

- Tổng quan sáng/tối có biểu đồ doanh thu, lợi nhuận và tổng vốn nhập. Tổng vốn nhập cộng quần áo sau phí và vật tư. Lợi nhuận trừ giá vốn hàng bán, giá giao/đóng gói và xét hoàn hàng.
- Kho có chế độ lưới và danh sách, lọc theo nhóm và tồn kho. Sản phẩm hiện Hết hàng, Còn 1 chiếc hoặc Chưa nhập. Có lọc lô còn tồn trên 60 ngày, 60 tên mẫu thời trang nữ, nhóm/loại riêng, tối đa 4 ảnh và nút chụp/chọn ảnh.
- Phiếu nhập chọn hàng bằng ảnh, nhập tổng tiền và tỷ giá riêng từng dòng. Mở và nhập lại phiếu cũ. Thanh toán mặc định tự điền và có thể đổi.
- Bì xanh/đỏ theo từng lô mua. Khi gửi, lấy từ lô cũ còn tồn, ghi đúng một lần. 10 bì đỏ giá 5.700円 có giá vốn 570円/bì. Phí thu khách 600円 lưu riêng. Đơn cũ giữ chi phí vận chuyển đã ghi.
- Đơn bán có gợi ý khách quen, lịch sử mua, lãi tạm tính, sao chép đơn, mẫu tin nhắn và liên kết mã Japan Post. Lọc theo ngày đơn/ngày gửi, trạng thái, tên và tracking. Sắp xếp theo lượt thêm hoặc tên khách. Đơn cũ có thể thiếu ngày gửi. Các khách trùng tên hiển thị chung trong lịch sử theo tên.
- Báo cáo tháng, sản phẩm và lô, VND tham khảo, CSV cho Excel, lịch lương giờ lẻ, phương thức thanh toán tự chỉnh, tìm kiếm chung và tối đa ba bản để hoàn tác.
- Nhập ZIP/JSON CamShop, xem số đơn/sản phẩm/ảnh và mốc sửa trước khi thay thế. ZIP 1.4 cũ có thể thiếu mốc sửa. Giữ bản sao trước khi chuyển sổ. Sổ và ảnh demo localhost nằm trong cơ sở dữ liệu riêng.
- Cài đặt → Quản lý chứng từ nâng cao giữ công cụ sửa/xóa chứng từ, chọn lô thủ công và định giá tồn theo năm. Hai giao diện dùng cùng sổ. Mở bản này trên chính trình duyệt đã dùng CamShop để thấy dữ liệu hiện có. Nếu đã cài PWA, dùng nút cập nhật trong app khi xuất hiện.

## Chạy và kiểm thử trên Mac

```sh
python3 -m http.server 8842 --bind 127.0.0.1 --directory dist
node --test tests/{domain,media,purchasing,performance,platform,workflows,shell,studio}.test.mjs
node scripts/generate-sw.mjs --check
```

Mở http://127.0.0.1:8842/ để dùng sổ thử riêng. Các phần dưới đây ghi lại giao diện quản lý nâng cao và các phiên bản trước.

## Mới trong 1.3.0

- Phiếu nhập dùng tiền tệ và tỷ giá chung; nhớ tỷ giá, tiền tệ và nhà cung cấp từ lần lưu gần nhất. Phiếu mới chưa có lịch sử dùng VND, 160 VND/JPY; đây là giá trị nhập tay, không phải tỷ giá thị trường tự cập nhật.
- Mỗi dòng chọn Tổng tiền cả dòng hoặc Đơn giá một chiếc. Dòng mới mặc định tổng tiền; dòng cũ thiếu trường lựa chọn vẫn được hiểu là đơn giá. Ví dụ 22 chiếc có tổng tiền 3.151.000 VND: không nhân tổng tiền thêm 22 lần.
- Lưu tổng tiền gốc riêng (lineTotal), tự chia đơn giá và quy đổi. Khi chia không hết, tổng tiền gốc vẫn được dùng để tính giá vốn. Có thể bật tiền/tỷ giá riêng từng dòng; phí VND mặc định dùng tỷ giá chung nhưng vẫn cho chọn riêng.
- Ô tiền nhập hàng tự chia nhóm hàng nghìn (3.151.000), dùng dấu phẩy cho phần lẻ (160,5), có chữ đọc tiền và đơn vị. Số chiếc gõ trực tiếp hoặc dùng −/+. Hiện ngay tiền hàng từng dòng và tổng vốn sau phí; phí nhập là tổng phí cả đợt, chỉ cộng một lần.
- Tổng quan thêm ô Tổng vốn nhập hàng ở đầu trang. Biểu đồ có ba cột mỗi tháng: doanh thu thuần, lợi nhuận, vốn nhập hàng (tiền hàng + phí nhập). Số âm vẽ dưới đường 0, có chọn tháng và bảng đủ 12 tháng. CSV năm thêm cột vốn nhập theo tháng. Vốn nhập không bị trừ hết vào lợi nhuận: chỉ giá vốn hàng đã bán mới được trừ.
- Tiền JPY trên giao diện bỏ phần lẻ về phía 0, ví dụ 165557.35 → 165.557円 và -1234.99 → -1.234円. Dữ liệu gốc, tính toán và CSV không bị làm tròn theo phần hiển thị. Các ô nhập vẫn giữ phần lẻ để sửa chính xác.
- Giao diện cam hồng, sidebar tím mận, icon quả cam mới (180/192/512px) và bản SVG để chỉnh về sau. Biểu tượng iPhone đã cài có thể được iOS giữ trong cache; không xóa dữ liệu PWA để thay icon.

## Cách nhập một đợt hàng

1. Kho hàng → Nhập hàng. Chọn ngày, nhà cung cấp, tiền hàng mặc định, tỷ giá VND cho 1 JPY. Lần sau các giá trị được nhớ từ phiếu đã lưu.
2. Nhập tổng phí của cả đợt một lần, chọn tiền phí và cách chia theo số chiếc hoặc giá trị tiền hàng. Chỉ bật tỷ giá riêng nếu phí thực sự có tỷ giá khác.
3. Chọn sản phẩm ở từng dòng, gõ số chiếc, chọn Tổng tiền cả dòng hoặc Đơn giá một chiếc, rồi gõ tiền. App tự trình bày hàng nghìn và hiện chữ đọc tiền để kiểm tra số 0.
4. Thêm mặt hàng khác ngay trên phiếu. Bật Tiền tệ / tỷ giá riêng cho dòng cần khác thông tin chung. Kiểm tra tổng vốn tự tính, bấm Xem lại rồi Xác nhận lưu.
5. Xem lại: Kho hàng → Phiếu nhập → bấm tên phiếu/nhà cung cấp. Có thể sửa phiếu chưa xuất bán. Khi sửa phiếu cũ, app giữ cách nhập và tỷ giá từng dòng đã lưu; không tự đổi đơn giá thành tổng tiền.

## Các tính năng đã có từ 1.2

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

1. Kho hàng → Thêm sản phẩm → tên mẫu, màu, size → ảnh nếu cần → Lưu.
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
- Service worker cache toàn bộ shell 1.4.0 theo hash nội dung; chỉ đổi phiên bản sau khi tải đủ, cập nhật có người dùng bấm. Dữ liệu/ảnh không nằm trong cache shell.

## Chạy và kiểm thử trên Mac

```sh
cd CamShopPWA
python3 -m http.server 8780 --directory . --bind 127.0.0.1
```

Mở http://127.0.0.1:8780/dist/ . HTTPS hoặc localhost cần cho service worker và giải mã bản cũ; không mở bằng file://. Không cần Xcode, Team hoặc ký iPhone.

```sh
npm test
node scripts/generate-sw.mjs --check
```

Mở /tests/storage-browser.html để kiểm tra IndexedDB. Mở /tests/media-browser.html để kiểm tra ảnh; kiểm tra chuyển mã hóa cần nhập mật khẩu cũ, chỉ ở RAM, dùng database test ngẫu nhiên. Kiểm tra vault riêng: node tests/vault.test.mjs nhận mật khẩu qua stdin, không đưa vào lệnh shell hoặc file.

Kết quả kiểm thử 2026-11-22: 66 kiểm tra nghiệp vụ cũ; 4 nhóm kiểm tra ZIP/SKU/backup mới; 14 kiểm tra lưu trữ; 9 kiểm tra ảnh/transaction/hoàn tác; 7 kiểm tra chuyển mã hóa đều đạt. Trình duyệt thử: thêm ảnh, lưu/tải lại không khóa, tạo biến thể dùng chung ảnh, nhập hàng, chọn lô bằng ảnh để bán, xuất/nhập ZIP và hoàn tác. Viewport 390px: form rộng374px, lề8px, không tràn ngang. Camera vật lý, HEIC và mở offline bằng Home Screen cần thử thêm trên iPhone thật.

## Giới hạn

Một ảnh/sản phẩm; không album, quét mã vạch, đồng bộ trực tiếp Excel, ghép sổ hai chiều, liên kết ngân hàng hoặc tra tracking tự động. CSV là báo cáo để mở Excel. Các mục tiêu cá nhân không xác nhận thuế/bảo hiểm; chưa tính chi phí khác, chênh lệch tỷ giá hoặc giảm giá tồn kho. Trình duyệt quyết định dung lượng và thời gian giữ dữ liệu.

## Triển khai

GitHub Pages tiếp tục dùng main /(root) theo yêu cầu bỏ qua đổi Source ngày 2026-11-24 của clam8286/camshop. Upload nội dung dist vào root (giữ .nojekyll và icons), README này thành README.md, cùng một commit để shell thống nhất. Không upload backup hoặc dữ liệu thử. Workflow trong gói chỉ là lựa chọn cho cấu trúc source/dist; không cần bật trên repo đang phục vụ từ nhánh.


## Kiểm chứng bản 1.3.0

Ngày 2026-11-22: 66 kiểm tra nghiệp vụ cũ, 4 nhóm kiểm tra media/ZIP, 9 nhóm kiểm tra nhập hàng/định dạng/tháng đều đạt. Trình duyệt: 14 kiểm tra lưu trữ, 9 kiểm tra ảnh và 4 kiểm tra biểu đồ âm đạt. Đã thử gõ từng chữ số, chia nhóm hàng nghìn, tăng/giảm số chiếc, tổng tiền 22 chiếc, phiếu hai dòng VND/JPY, phí dùng tỷ giá chung, lưu/tải lại, nhớ tỷ giá và mở sửa phiếu đã lưu. Không đưa dữ liệu thật vào bản phát hành.

Viewport 390px: form rộng374px, lề8px, không tràn ngang; biểu đồ tự hiện tháng đã chọn và có thể vuốt ngang. Viewport 1280px: trang không tràn ngang, cả 12 tháng nằm trong khung biểu đồ. Chưa trực tiếp kiểm tra bàn phím/camera/Home Screen trên iPhone vật lý ở bản này.

## Yêu cầu đã ghi nhận cho lần cập nhật sau

Trạng thái: chỉ ghi nhận theo yêu cầu người dùng, chưa triển khai hoặc phát hành các chức năng dưới đây.

### Bộ nhận diện CamShop — ĐÃ CHỐT ngày 2026-11-29

- Người dùng xác nhận dùng bộ nhận diện trong thư mục `/Users/tranvanchien/Documents/個人/XinViSa/通信販売/CamShop` cho bản cập nhật tới. Đây là phương án đã duyệt, không còn là đề xuất lựa chọn.
- Giữ tên **CamShop**, biểu tượng chữ C cách điệu quả cam có lá; dùng đúng hình và tỷ lệ của bộ SVG đã cung cấp, không tự thiết kế lại hoặc lấy hình cắt từ bảng minh họa AI.
- Logo: `logo.svg`, `logo-cream.svg`, `logo-black.svg`, `logo-white.svg`; biểu tượng độc lập: `symbol.svg`; nguồn icon: `icon-master.svg`. Chữ logo đã chuyển thành đường vector, không cần tải font ngoài.
- Icon app: `icon-180.png` cho Apple touch icon, `icon-192.png` và `icon-512.png` cho manifest; `icon-1024.png` là bản lớn. Khi triển khai cần tạo/kiểm tra bản maskable tương ứng từ cùng nguồn đã duyệt, giữ vùng an toàn và nền đặc.
- Avatar: `avatar-1024.png` là bản chỉ biểu tượng; `avatar-wordmark-1024.png` có tên. `preview.png` và `README.txt` là tài liệu tham chiếu của bộ nhận diện.
- **Cập nhật lựa chọn avatar ngày 2026-11-29:** ở lần triển khai tới, dùng ảnh `/Users/tranvanchien/Documents/個人/XinViSa/通信販売/CamShop/Logo CamShop Mùa Cam Dễ Thương.png` thay cho `avatar-wordmark-1024.png`. Ảnh được chọn có chữ C quả cam, mascot cam vẫy tay cầm túi áo, chữ CamShop và nền hồng/kem. Nguồn hiện là PNG 1254 × 1254; khi triển khai xuất bản 1024 × 1024 phù hợp tên tệp, giữ nguyên bố cục và nội dung đã duyệt. Lựa chọn này thay quyết định dùng avatar wordmark cũ; không đổi lựa chọn icon app hay các logo SVG. Người dùng xác nhận **chỉ lưu yêu cầu lúc này**: chưa thay tệp ảnh nguồn/đích, chưa sửa code hoặc phát hành.
- Bảng màu đã duyệt: cam đào `#F47C54`, hồng đất `#D95F76`, kem `#FFF6EE`, tím mận `#352737`. Ưu tiên đồng nhất icon, logo trong app và các biến thể sáng/tối với bộ gốc.
- Áp dụng ở lần cập nhật được triển khai tiếp theo; giữ đường dẫn app và dữ liệu hiện có. Kiểm tra icon nhỏ, manifest, cache cập nhật và iPhone Home Screen; không hướng dẫn xóa dữ liệu app để đổi icon.
- Lượt ghi nhận này chỉ cập nhật tài liệu kế hoạch; chưa thay tài sản runtime, code, ZIP bản phát hành hoặc website đang dùng.

### Nhập hàng: phần Các mặt hàng

- Yêu cầu ghi nhận cho lần sửa demo tới: khôi phục nút Chụp ảnh bên cạnh Chọn ảnh có sẵn; thêm gợi ý tên có thể sửa và danh mục hai cấp dành cho thời trang nữ 20–29 tuổi. Danh mục và ví dụ chi tiết nằm trong README của CamShop-demo-local. Chỉ lưu kế hoạch.

- Thiết kế bộ chọn sản phẩm trực quan có ảnh, tương tự bộ chọn hàng trong Tạo đơn bán; bấm chọn nhanh khi nhập kho.
- Tìm nhanh theo tên và mã/SKU.
- Có chế độ lưới và danh sách, bộ lọc có thể kết hợp như Excel: nhóm hàng, tình trạng tồn kho và các tiêu chí phù hợp cho nhập số lượng lớn.
- Khi triển khai cần xác định nguồn dữ liệu nhóm hàng vì danh mục hiện tại chưa có trường nhóm riêng; không tự suy đoán nhóm từ tên.

### Cài đặt: phương thức thanh toán

- Người dùng tự thêm phương thức, đổi tên và xóa bớt (ví dụ Tiền mặt, Chuyển khoản, PayPay, Thẻ).
- Chọn phương thức mặc định, tự điền cho đơn bán và phiếu nhập mới; vẫn cho đổi riêng từng chứng từ.
- Ràng buộc triển khai cần giải quyết: giữ liên kết/lịch sử chứng từ khi đổi tên hoặc xóa phương thức đã dùng; không xóa kéo theo giao dịch. Phiếu nhập hiện chưa có trường thanh toán riêng, cần bổ sung rõ ràng mà không làm phát sinh ghi thu/chi hay doanh thu hai lần.

### Kho vật tư đóng gói — ghi nhận ngày 2026-11-26

- Có nhóm riêng “Vật tư đóng gói” trong Kho hàng, tách khỏi hàng bán: bì Letter Pack Light xanh, Plus đỏ; cho mở rộng túi, hộp, băng keo.
- Nhập theo từng lô: ngày, loại vật tư, số lượng, tổng tiền thực mua; tự tính giá vốn mỗi chiếc. Ví dụ người dùng cung cấp: 10 bì đỏ mua 5.700円 → vốn 570円/bì, dù giá tham chiếu là 600円. Bì xanh có giá tham chiếu 430円; các giá tham chiếu cần cho chỉnh sửa.
- Theo dõi nhập, đã dùng, còn lại, giá trị tồn và cảnh báo sắp hết. Dùng lô cũ trước, giữ giá vốn theo từng lô và giá vốn vật tư của đơn đã ghi nhận.
- Chọn phương thức gửi trong đơn tự chọn loại bì tương ứng, mặc định 1 bì/kiện và cho đổi số lượng. Khi xác nhận “Đã gửi”, trừ kho đúng một lần; chuyển “Hoàn tất” hoặc bấm lại không trừ thêm. Khi sửa/hủy phải xử lý việc cấp vật tư rõ ràng; không tự hoàn bì đã sử dụng vào kho.
- Tách phí vận chuyển thu khách, giá vốn bì thực dùng và chi phí gửi khác. Bì đã bao gồm cước thì không tính cùng khoản phí hai lần. Mua vật tư tăng tồn vật tư; khi dùng tính vào chi phí tương ứng, không trừ lặp tiền mua lẫn giá vốn sử dụng khỏi lợi nhuận.
- Có phương thức “Người nhận trả cước — 着払い”: mặc định phí shop thu/trả bằng 0, không tự trừ bì Letter Pack; vẫn có thể ghi nhận vật tư đóng gói thực dùng. Không nhầm với 代引 (thu hộ tiền hàng).
- Có ghi nhận “Dùng ngoài đơn / hỏng” kèm ngày và ghi chú để đối chiếu tồn thực tế; báo cáo giá trị tồn vật tư riêng với tồn quần áo.

### Tổng quan: Tổng vốn nhập — BẮT BUỘC cho lần sửa tới, ghi nhận ngày 2026-11-29

- Người dùng xác nhận đây là mục cần thiết. Đưa ô **Tổng vốn nhập** lên nhóm số liệu chính của Tổng quan, cùng Doanh thu, Lợi nhuận và Tiền thực thu; không chỉ để vốn nhập trong biểu đồ hoặc giá trị tồn phía dưới.
- Theo khoảng thời gian đang chọn, hiển thị rõ **Vốn nhập quần áo** (tiền hàng + phí nhập/đưa sang Nhật), **Vốn mua vật tư** (bì xanh/đỏ, túi/hộp...) và **Tổng vốn nhập = hai khoản cộng lại**. Có thể bấm ô tổng để xem chi tiết hai phần và chứng từ liên quan; biểu đồ/CSV phải đặt tên rõ khi là vốn quần áo hoặc vốn tổng.
- Giữ **Vốn còn trong kho** riêng: giá vốn quần áo chưa bán và vật tư chưa dùng. Không dùng số tồn thay cho tổng vốn đã nhập và không trừ toàn bộ tiền nhập kho vào lợi nhuận bán hàng trong kỳ.
- Ví dụ đã thống nhất: 1 áo có vốn sau phí nhập 1.000円 + 10 bì đỏ mua 5.700円 → tổng vốn nhập 6.700円. Bán áo 1.900円 + phí thu khách 600円, dùng 1 bì vốn 570円 → vốn đơn 1.570円, lãi 930円; còn 9 bì trị giá 5.130円. Phí nhập đã nằm trong vốn áo không trừ lần hai.
- Nếu các khoản mua đã thanh toán đủ thì tổng vốn nhập bằng số vốn thực bỏ ra cho các lần nhập đó. Nếu hỗ trợ mua còn nợ, cần tách tiền đã chi và giá trị nhập, không gọi mọi khoản nhập là tiền thực chi.
- Đây là yêu cầu cho cả lần sửa demo local tiếp theo và bản ứng dụng tới. Lượt này chỉ lưu ghi chú, chưa sửa code, demo hoặc bản phát hành.

### Đổi màu dòng sản phẩm theo số tồn — ghi nhận ngày 2026-11-26

- Tô màu cả dòng để nhận diện nhanh, phù hợp màu cam hồng của app: hết hàng dùng màu cảnh báo đỏ/hồng nhẹ; còn dưới 2 chiếc dùng màu cam/vàng nhẹ. Kiểm tra độ tương phản ở cả giao diện sáng và tối.
- Ngưỡng chính xác: đã nhập nhưng tồn 0 → “Hết hàng”; tồn 1 → “Sắp hết”; tồn từ 2 trở lên → màu bình thường. “Dưới 2” không phải “2 trở xuống”, cũng không phải ngưỡng 1–3 của bộ lọc hiện tại.
- Có nhãn chữ cùng màu để không chỉ dựa vào màu sắc. Phân biệt sản phẩm chưa từng nhập kho với sản phẩm đã bán hết.
- Đây là yêu cầu cho bản cập nhật tới; chưa thay đổi mã ứng dụng, dữ liệu, phiên bản hoặc bản đang phát hành.

### Đánh giá đề xuất bổ sung — ghi nhận ngày 2026-11-26

Người dùng xác nhận: **chỉ lưu kế hoạch cho bản tới, chưa sửa code và chưa phát hành**. Các mục kho vật tư, màu dòng tồn 0/1 chiếc, bộ chọn hàng nhập và phương thức thanh toán phía trên vẫn được giữ. Ưu tiên dưới đây là thứ tự đề xuất, không phải thông báo tính năng đã có hoặc cam kết đưa tất cả vào cùng một lần phát hành.

| Đề xuất | Hiện trạng đã rà trong mã 1.4.0 | Đánh giá / thứ tự |
|---|---|---|
| So sánh sổ trước khi nhập ZIP/JSON, cảnh báo sổ cũ | Có xác nhận thay thế và số bản ghi của tệp nhập; chưa so hai bên, chưa kiểm tra độ mới của sổ | **Ưu tiên cao nhất**: bảo vệ dữ liệu khi chuyển iPhone ↔ Mac |
| Gợi ý khách quen và xem lịch sử mua | Tên khách vẫn là chữ tự do; chưa có gợi ý/danh mục khách | **Làm sớm**: giảm gõ và theo dõi khách quay lại |
| Soạn tin nhắn để sao chép vào Zalo/LINE | Chưa có mẫu tin nhắn; hiện chỉ lưu tên phương thức thanh toán, chưa có chi tiết tài khoản nhận tiền | **Làm sớm**: xác nhận đơn, nhắc tiền còn thiếu, báo đã gửi |
| Bấm tracking mở Japan Post | Mã đang ở ô chữ, chưa có nút tra cứu | **Làm sớm**: thay đổi nhỏ, hữu ích mỗi đơn; chỉ mở link ngoài |
| Giá vốn và lãi tạm tính trong lúc tạo đơn | Đã có số lãi ở bước Xem lại; chưa cập nhật ngay khi chọn lô/gõ giá | **Làm sớm**: mở rộng phép tính đang có và cảnh báo bán lỗ |
| Chọn nhanh phí Letter Pack Light/Plus | Đã có phương thức và nút “Dùng giá gửi mặc định”; đổi phương thức chưa tự điền phí | **Cải tiến cùng kho vật tư**, tách giá vốn bì thực mua với phí thu khách |
| Hàng tồn trên 60 ngày | Đã có ngày lô và số tồn, chưa có bộ lọc tuổi tồn | **Nên làm sớm**: tính trên từng lô còn hàng để hỗ trợ quyết định bán |
| Sao chép đơn / Nhập lại từ phiếu cũ | Chưa có luồng này cho đơn/phiếu; hiện chỉ có sao chép biến thể sản phẩm | **Nên làm sau các mục an toàn và thao tác nhanh** |
| CSV riêng tháng, chi tiết đơn và tồn kho | CSV năm đã có 12 tháng và chi tiết lương; chưa có các tệp xuất riêng này | **Nên làm sớm**: bổ sung phạm vi xuất, giữ BOM UTF-8 |
| Báo cáo theo sản phẩm / tỷ lệ bán hết từng lô | Có chi tiết lô trong sản phẩm; chưa có báo cáo xếp hạng | **Giai đoạn sau**: hữu ích nhưng cần thống nhất cách phân bổ phí đơn |
| Nhiều ảnh mỗi sản phẩm và chia sẻ ảnh kèm thông tin | Hiện một ảnh/sản phẩm; chưa có chia sẻ ảnh sản phẩm | **Tách hai bước**: chia sẻ ảnh hiện có trước, album nhiều ảnh sau |
| Hiện doanh thu/lợi nhuận quy đổi VND | Chưa có tỷ giá hiển thị chung cho báo cáo | **Giai đoạn sau, tùy chọn**: quy đổi tham khảo, giữ JPY làm giá trị sổ |
| Hoàn tác 3 bước | Chỉ current + previous; dọn ảnh cũng chỉ xét hai bản này | **Giai đoạn sau**: cần nâng lưu trữ và kiểm tra ảnh/rollback, không chỉ thêm nút |
| Số đơn chờ gửi trên icon app | Chưa có Badging API | **Để sau, tùy chọn**: kiểm tra hỗ trợ và quyền thông báo trên iPhone |
| Lịch giờ làm và lương | Hiện danh sách lương, chưa có lịch | **Để sau**: chỉ là cách xem thêm, tránh ghi trùng ca và tổng kỳ |
| Tìm kiếm chung đơn/khách/sản phẩm | Hiện tìm riêng ở Kho và Đơn | **Để sau**: mở đúng bản ghi từ kết quả, giới hạn số kết quả |

Các điểm cần giữ khi triển khai:

- **Chuyển sổ:** đối chiếu sổ hiện tại và tệp nhập theo số sản phẩm/đơn/phiếu, ảnh, thời điểm sửa sổ và thời điểm xuất. Backup hiện chỉ có `exportedAt`, chưa mang `savedAt` của sổ. Cần bổ sung metadata tương thích file cũ; file thiếu thông tin phải hiện “không xác định”. Không dùng ngày sửa file ngoài hệ điều hành, ngày đơn mới nhất hoặc revision giữa hai máy để kết luận sổ mới hơn. Đồng hồ thiết bị có thể lệch; cảnh báo chỉ hỗ trợ quyết định, không bảo đảm nhận diện mọi nhánh sửa song song. Cho sao lưu ZIP hiện tại ngay trước khi thay thế, giữ ghi nguyên tử/CAS, không tự ghép hai sổ.
- **Khách và tin nhắn:** gợi ý từ tên đã dùng, không tự gộp hai người trùng tên. Lịch sử phân biệt tổng mua sau hoàn, thực thu và còn nợ. Mẫu tin có hàng/màu/size/số lượng, tổng tiền, tiền còn thiếu, thông tin nhận tiền do người dùng nhập và tracking/link khi có. Xem trước rồi sao chép; người dùng tự dán/gửi. Không suy đoán số tài khoản hoặc lấy toàn bộ tổng đơn để nhắc thu khi khách đã trả một phần.
- **Lãi và vận chuyển:** dùng lại công thức decimal của bước Xem lại; hiện giá vốn, lãi gộp/chiếc và lãi tạm tính cả đơn sau phí. Khi có kho vật tư, lấy giá vốn bì thực dùng, không lấy giá niêm yết thay vốn. Tự gợi ý phí gửi theo phương thức nhưng giữ rõ hai ô chi phí và phí thu khách, không âm thầm ghi đè số đã sửa tay hoặc số đã lưu trong đơn cũ.
- **Tuổi tồn / báo cáo sản phẩm:** “tồn trên 60 ngày” là số chiếc còn trong lô nhập đã quá 60 ngày, tính theo giờ Nhật; khác với “60 ngày không bán được”. Không gộp tồn mới thành hàng cũ. Số bán và tỷ lệ bán hết phải xét hoàn hàng. Lãi sản phẩm trước tiên nên là lãi gộp sau giá vốn; muốn lãi sau phí gửi/vật tư phải có quy tắc phân bổ cho đơn nhiều sản phẩm và ghi rõ quy tắc.
- **Sao chép:** tạo ID và ngày mới; nhập lại cho kiểm tra tỷ giá/giá mua hiện tại. Đơn lặp kiểm tra tồn và chọn lô còn hàng, tính lại giá vốn; không sao chép tiền đã thu, phiếu hoàn, tracking, trạng thái gửi hoặc việc đã trừ bì. Chưa lưu thì không phát sinh nhập/xuất/thu tiền.
- **CSV / VND:** xuất tháng theo múi giờ Nhật; chi tiết đơn tách doanh thu sau hoàn, thực thu và nợ, tồn kho phải ghi rõ ngày chốt và giá vốn. Giữ BOM, dấu phân cách và bảo vệ ô công thức như hiện tại. Quy đổi VND phải hiện tỷ giá VND/JPY người dùng chọn và nhãn tham khảo, không thay đổi phép tính JPY hoặc sửa tỷ giá lịch sử trong sổ.
- **Ảnh / hoàn tác nhiều bước:** một `imageId` hiện đi xuyên UI, validator, ZIP và dọn ảnh. Album phải đọc được sổ/backup một ảnh cũ và kiểm tra dung lượng. Giữ 3 phiên bản trước cần giữ cả ảnh của mọi snapshot, migrate an toàn, revision tăng đơn điệu và thử nhập ZIP/reset/ảnh dùng chung/undo liên tiếp/quota. Lịch sử nội bộ không thay thế ZIP giữ ngoài app.

Nguồn kiểm chứng cho lần triển khai (2026-11-26):

- Mẫu link trực tiếp `https://trackings.post.japanpost.jp/services/srv/search/direct?locale=ja&reqCodeNo1={MA_TRACKING}` được nêu trong [tài liệu thao tác chính thức Japan Post](https://www.post.japanpost.jp/yu-packprint-r/member/download/instructions/%EF%BC%95%EF%BC%8E%E6%93%8D%E4%BD%9C%E8%AA%AC%E6%98%8E%E6%9B%B8.pdf). [Trang tra cứu chính thức](https://www.post.japanpost.jp/receive/tracking/) yêu cầu bỏ dấu gạch nối và nhập mã 11–13 ký tự nửa chiều rộng. Link phải cố định đúng tên miền, chuẩn hóa mã trước khi tạo URL và mở tab ngoài; không gọi API/fetch hay nới CSP. Công cụ đọc web chưa mở được endpoint direct với mã giả; cần thử lại bằng trình duyệt khi triển khai, không xem việc tìm thấy mẫu URL là đã kiểm chứng giao hàng thật. Có đường lui mở [trang nhập mã](https://trackings.post.japanpost.jp/services/srv/search/input) và sao chép mã.
- [WebKit: Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/) xác nhận hiển thị badge trên iOS cần quyền thông báo và PWA cài trên Màn hình chính. Nếu làm thì để người dùng chủ động bật; không thêm server/push chỉ để có số badge, không hứa cập nhật nền khi app không chạy.

## Bản 1.4.0 — 2026-11-26

### Bốn giai đoạn đã thực hiện

1. Validate dùng Map/Set cho sản phẩm, lô, đơn, phiếu hoàn và sự kiện thu/chi. Lịch sử tồn kho và thanh toán gom theo timestamp rồi chạy cộng dồn: bán/hoàn cùng thời điểm được xét cùng nhau như bản cũ. Giá vốn vẫn dùng decimal BigInt, schemaVersion giữ 1. Kết quả kiểm tra được nhớ bằng WeakMap ngoài dữ liệu; trước khi ghi kiểm tra fingerprint để bỏ lần validate trùng nhưng phát hiện mọi thay đổi sau kiểm tra. Không thêm trường vào sổ hay đổi định dạng backup.
2. Xin navigator.storage.persist sau lần ghi thành công đầu tiên, không chặn lưu nếu trình duyệt từ chối. ZIP ưu tiên chia sẻ file, hủy chia sẻ không ghi nhận backup; lỗi khác quay về download. Banner tạo/chia sẻ ZIP một chạm; nút xuất ZIP trong Cài đặt vẫn có. Download chỉ chứng minh đã khởi tạo tải, không xác nhận Files đã cất tệp. CSV có BOM UTF-8 và chặn công thức đầu ô.
3. Thu tiền/lương/chuyển nội bộ/sản phẩm/cài đặt lưu một chạm; phiếu nhập, đơn bán và phiếu hoàn giữ bước xem lại. Toast có Hoàn tác 8 giây, dùng CAS revision hiện có, không hoàn tác nhầm sau thao tác mới. Nút Bán trong Kho mở lô còn hàng cũ nhất và giá bán gần nhất của sản phẩm. Có Thu tiền ở danh sách đơn, dán/lưu tracking và chuyển trạng thái nhanh. Lọc Sắp hết (1–3 chiếc)/Hết hàng, sắp theo tên/tồn/giá trị, xem thêm từng 50 dòng. Sắp hết cũng xuất hiện ở Việc cần làm. Bỏ window.confirm trong editor, dùng hộp xác nhận chung. Thêm enterkeyhint cho ô số. Sửa race khi một kết quả đọc revision cũ trả về sau lần lưu của chính cửa sổ hiện tại.
4. scripts/generate-sw.mjs sinh hash toàn bộ shell và template, ghi hash vào index và sw.js; sw chỉ dùng HTML đúng hash của cache đang chạy. Không cần framework/bước build frontend. Mỗi lần sửa dist chạy `node scripts/generate-sw.mjs`; kiểm tra bằng `node scripts/generate-sw.mjs --check`. Prettier 3.6.2 chỉ dùng tạm để format, không đưa vào runtime. Có JSDoc ở các hàm kiểm tra/lưu chính, icon maskable, orientation any và CSS dark mode theo hệ thống.

### Hiệu năng đo trên cùng máy

- Bản 1.3: 100 lô/đơn ~154 ms; 300 lô/đơn ~3593 ms.
- Bản 1.4: 100 ~4,6 ms; 300 ~7,8 ms; 2000 lô/đơn ~41–46 ms.
- Test bắt buộc 2000 lô + 2000 đơn <500 ms; 240 bộ lịch sử ngẫu nhiên so với validator 1.3 cả kết quả và thông báo lỗi.
- Bộ test cũ 66 kiểm tra nghiệp vụ vẫn đạt; các nhóm test ZIP, nhập hàng, số tiền, tháng, lưu trữ, platform, workflow và generator được giữ/kèm trong gói.

### CI và phát hành

Workflow `.github/workflows/pages.yml` trong gói chạy npm test và kiểm tra hash trước deploy dist. Theo yêu cầu sau cùng của người dùng, CHƯA đổi Pages Source hoặc bật workflow trên repository đang hoạt động. Bản công khai tiếp tục phát hành từ main/root sau khi kiểm thử tại máy; không tuyên bố CI đang chặn deploy. Khi muốn bật sau này, đưa cấu trúc đầy đủ của gói (dist/tests/scripts/package.json/workflow) lên repo và chuyển Source sang GitHub Actions.

### Kế hoạch gỡ mã khóa cũ — chỉ đề xuất, CHƯA xóa

Giữ vault.js, access-config.js và legacy-encrypted-backup để thiết bị cũ còn chuyển sổ được. Chỉ gỡ khi chủ app xác nhận từng thiết bị/trình duyệt/Home Screen đã lên bản mới, không còn ledger hoặc previous mã hóa; đã giữ ZIP đầy đủ ngoài máy và thử khôi phục ZIP trên kho thử riêng. Cần có bản phát hành chuyển tiếp xuất được bản legacy dự phòng, test migration cho ciphertext tốt/hỏng và backup cũ, cùng chấp thuận riêng trước khi xóa bản legacy không hoàn tác được. Dọn bản legacy trong IndexedDB phải là thao tác riêng, không lẫn với cập nhật giao diện. Không đổi salt/verifier trước khi mọi thiết bị chuyển xong.

### Chưa kiểm chứng trên thiết bị vật lý

Web Share file/Cancel trên iPhone Home Screen, quyết định persist của iOS, camera/HEIC, bàn phím và offline thực sau cập nhật; dark mode được bổ sung CSS nhưng cần xem trên iPhone thật. Chưa có server, đồng bộ cloud hay thư viện ngoài runtime. Các yêu cầu bộ chọn ảnh khi nhập hàng và tùy chỉnh phương thức thanh toán vẫn là backlog riêng, chưa triển khai ở bản này.


### Kiểm chứng cuối ngày 2026-11-26

- `npm test` tương đương lệnh Node trong TEST-RESULTS-1.4.0.txt: 24/24 nhóm đạt, gồm 66 kiểm tra nghiệp vụ cũ, 4 media, 9 nhập hàng, 3 hiệu năng, 4 nền tảng, 2 thao tác kho/đơn, 1 shell. Có 240 bộ lịch sử ngẫu nhiên đối chiếu kết quả và thông báo lỗi với validator 1.3.
- 7 kiểm tra vault/chuyển mã hóa đạt riêng; mật khẩu nhận qua stdin, không lưu trong mã hoặc log. Storage/ảnh dùng lại module nguyên tử đã kiểm chứng ở 1.3; không sửa module storage.js.
- Mọi JS runtime qua `node --check`; shell qua `--check`. Trình duyệt: nâng cache cũ, lương 10,5 giờ lưu một lần và Hoàn tác, bỏ thay đổi bằng hộp thoại chung, Bán chọn sẵn lô/giá, thu tiền trực tiếp, lưu tracking, Đã gửi/Hoàn tất, banner ZIP, lọc sắp hết/hết hàng. Sửa lỗi nút giao hàng vô tình submit tracking lần hai; đã thử lại thành công.
- Viewport 390px không tràn trang (bảng kho cuộn ngang trong khung), dark mode hiển thị đúng. Chưa thử đầy đủ mọi màn hình dark mode hoặc bàn phím, camera, HEIC, Web Share và mở offline Home Screen trên iPhone vật lý.
- Theo yêu cầu bỏ qua thay Pages Source, phát hành bằng main/root sau kiểm thử cục bộ. Workflow test trước deploy nằm trong ZIP để dùng khi chủ động chuyển sang cấu trúc source/dist; chưa bật CI này trên repo đang chạy.

### Danh sách tệp thay đổi ở 1.4.0

- Runtime sửa: `dist/app.js`, `dist/editors.js`, `dist/domain.js`, `dist/styles.css`, `dist/index.html`, `dist/sw.js`, `dist/manifest.webmanifest`.
- Runtime mới: `dist/platform.js`, `dist/workflows.js`, `dist/icons/icon-maskable.png`.
- Hạ tầng mới/sửa: `scripts/generate-sw.mjs`, `scripts/sw-template.js`, `.github/workflows/pages.yml`, `package.json`.
- Test mới: `tests/performance.test.mjs`, `tests/platform.test.mjs`, `tests/workflows.test.mjs`, `tests/shell.test.mjs`, `tests/ledger-fixture.mjs`, `tests/fixtures/domain-1.3.js` (bản đối chiếu, không đưa lên website).
- Tài liệu/báo cáo: `README-PWA.md`, `RELEASE-VALIDATION.json`, `TEST-RESULTS-1.4.0.txt`, `PERFORMANCE-1.4.0.json`.
