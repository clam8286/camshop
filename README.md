# CamShop PWA 1.4.0

Ứng dụng quản lý bán quần áo tại Nhật, giao diện tiếng Việt, dùng trên iPhone và Mac. Địa chỉ giữ nguyên: https://clam8286.github.io/camshop/ . Mã giao diện được phục vụ bằng GitHub Pages; sổ và ảnh chỉ nằm trên thiết bị, không tải lên GitHub, không có server dữ liệu hoặc đồng bộ cloud.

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

## Yêu cầu đã ghi nhận cho lần cập nhật sau — chọn hàng và thanh toán

Trạng thái: chỉ ghi nhận theo yêu cầu người dùng, chưa triển khai hoặc phát hành các chức năng dưới đây.

### Nhập hàng: phần Các mặt hàng

- Thiết kế bộ chọn sản phẩm trực quan có ảnh, tương tự bộ chọn hàng trong Tạo đơn bán; bấm chọn nhanh khi nhập kho.
- Tìm nhanh theo tên và mã/SKU.
- Có chế độ lưới và danh sách, bộ lọc có thể kết hợp như Excel: nhóm hàng, tình trạng tồn kho và các tiêu chí phù hợp cho nhập số lượng lớn.
- Khi triển khai cần xác định nguồn dữ liệu nhóm hàng vì danh mục hiện tại chưa có trường nhóm riêng; không tự suy đoán nhóm từ tên.

### Cài đặt: phương thức thanh toán

- Người dùng tự thêm phương thức, đổi tên và xóa bớt (ví dụ Tiền mặt, Chuyển khoản, PayPay, Thẻ).
- Chọn phương thức mặc định, tự điền cho đơn bán và phiếu nhập mới; vẫn cho đổi riêng từng chứng từ.
- Ràng buộc triển khai cần giải quyết: giữ liên kết/lịch sử chứng từ khi đổi tên hoặc xóa phương thức đã dùng; không xóa kéo theo giao dịch. Phiếu nhập hiện chưa có trường thanh toán riêng, cần bổ sung rõ ràng mà không làm phát sinh ghi thu/chi hay doanh thu hai lần.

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
