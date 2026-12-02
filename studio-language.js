const preferencesKey = 'camshop-language';
const japanese = {
  'Thanh toán và giao hàng':'入金・発送',
  'Ghi ngày gửi theo giờ Nhật và trừ vật tư nếu dùng Letter Pack.':'日本時間で発送日を記録し、レターパックの在庫を引き落とします。',
  'Gửi trước, bổ sung mã theo dõi sau':'追跡番号は後で登録する',
  'Mặc định: Chưa thu và Chờ gửi.':'初期状態は未入金・発送待ちです。',
  'Đã thu đủ':'全額入金済み','Bộ lọc':'絞り込み','Bỏ bộ lọc':'絞り込みを解除','sản phẩm phù hợp':'件の商品',
  'Tổng quan':'概要','Kho hàng':'在庫管理','Đơn bán':'受注管理','Khách hàng':'顧客',
  'Tiền & lương':'入出金・給与','Báo cáo':'レポート','Cài đặt':'設定','Cài đặt & dữ liệu':'設定・データ',
  'Hướng dẫn sử dụng':'使い方','Tìm kiếm nhanh':'クイック検索','Tìm kiếm chung':'全体検索',
  'Việc cần làm':'やること','Đổi giao diện sáng tối':'表示テーマを切り替え',
  'QUẢN LÝ CỬA HÀNG':'店舗管理','KHÔNG GIAN CỦA BẠN':'ワークスペース',
  'Không gian bán hàng của bạn':'販売管理','Dữ liệu ở trên máy này':'データはこの端末に保存',
  'Quản lý hàng bán, vật tư và phiếu nhập.':'商品、資材、仕入伝票を管理します。',
  'Mỗi đơn một nơi: tiền về, hàng đi và lời nhắn cho khách.':'入金、発送、顧客への連絡をまとめて管理します。',
  'Hàng bán':'販売商品','Vật tư đóng gói':'梱包資材','Phiếu nhập':'仕入伝票',
  'Mẫu sản phẩm':'商品数','Giá trị tồn quần áo':'商品在庫金額','Sắp hết / hết hàng':'在庫わずか / 在庫切れ','Giá trị tồn vật tư':'資材在庫金額',
  'Còn hàng':'在庫あり','Sắp hết':'在庫わずか','Hết hàng':'在庫切れ','Chưa nhập':'未入荷',
  'Tồn trên 60 ngày':'在庫期間60日超','Tất cả':'すべて','Đã lưu trữ':'アーカイブ済み',
  'Nhóm':'カテゴリ','Loại':'種類','Size':'サイズ','Tất cả nhóm':'全カテゴリ','Tất cả loại':'全種類','Tất cả size':'全サイズ',
  'Sản phẩm':'商品','Số tồn':'在庫数','Giá trị vốn tồn':'在庫原価','Giá bán gợi ý':'参考販売価格',
  'Sắp xếp':'並び順','Theo tên':'商品名順','Tồn ít trước':'在庫が少ない順','Giá trị cao trước':'在庫金額が高い順',
  'Lọc tồn kho':'在庫フィルター','Đổi lưới / danh sách':'グリッド・一覧切替',
  'Tìm tên, SKU, màu hoặc size…':'商品名・SKU・色・サイズで検索…',
  'Chưa có sản phẩm phù hợp':'該当する商品がありません','Thử đổi bộ lọc hoặc tạo một sản phẩm mới.':'絞り込みを変更するか、商品を追加してください。',
  'Thêm sản phẩm':'商品追加','Sửa sản phẩm':'商品編集','Tên sản phẩm':'商品名','Chọn tên mẫu':'商品名の候補',
  'Nhóm hàng':'カテゴリ','Loại sản phẩm':'商品種類','Kích cỡ':'サイズ','Chi tiết nổi bật':'商品詳細',
  'Giá bán gợi ý (JPY)':'参考販売価格（円）','Chụp ảnh':'写真を撮る','Chọn ảnh có sẵn':'写真を選ぶ',
  'Nhập hàng':'仕入登録','Nhập thêm':'追加仕入','Nhập lại':'仕入を複製','Nhập hàng mới':'新規仕入',
  'Bán':'販売','Bán sản phẩm':'販売する','Lưu trữ':'アーカイブ','Khôi phục':'復元',
  'Lưu trữ sản phẩm':'商品をアーカイブ','Khôi phục sản phẩm':'商品を復元',
  'Đã lưu trữ sản phẩm.':'商品をアーカイブしました。','Đã khôi phục sản phẩm.':'商品を復元しました。',
  'Xóa':'削除','Xóa loại vật tư':'資材の種類を削除','Thêm loại vật tư':'資材の種類を追加','Tên vật tư':'資材名','Đơn vị':'単位','Báo sắp hết khi còn':'在庫警告の残数',
  'Nhập vật tư':'資材を入荷','Nhập vật tư đóng gói':'梱包資材の入荷','Loại vật tư':'資材の種類',
  'Cần nhập thêm':'補充が必要','Đủ dùng':'在庫あり','còn lại':'残り','Số lượng':'数量',
  'Vốn lô gần nhất':'直近の仕入原価','Phí thu khách gợi ý':'参考送料（請求額）',
  'Dùng ngoài đơn / hỏng':'注文外使用・破損','Nhập vào kho':'入庫する','Ghi nhận sử dụng':'使用を記録',
  'Tổng đơn':'注文数','Tạo đơn mới':'新規注文','Tạo đơn bán':'注文登録','Đơn / khách hàng':'注文・顧客',
  'Chờ gửi':'発送待ち','Đã gửi':'発送済み','Hoàn tất':'完了','Chưa thu đủ':'未入金あり',
  'Chưa thu':'未入金','Thu một phần':'一部入金','Đã thanh toán':'入金済み','Cần hoàn tiền':'要返金',
  'Doanh thu tháng':'月間売上','Tổng sau hoàn':'返品反映後の合計','Thanh toán':'支払い','Gửi hàng':'発送',
  'Tìm khách, mã đơn, tracking…':'顧客名・注文番号・追跡番号で検索…','Lọc theo':'日付の種類',
  'Ngày đơn':'注文日','Ngày gửi':'発送日','Từ ngày':'開始日','Đến ngày':'終了日',
  'Sắp xếp đơn':'注文の並び順','Thêm mới nhất':'登録が新しい順','Thêm cũ nhất':'登録が古い順',
  'Tên khách A–Z':'顧客名 A–Z','Tên khách Z–A':'顧客名 Z–A','Xóa bộ lọc':'絞り込みを解除',
  'Không có đơn phù hợp':'該当する注文がありません','Tạo đơn mới hoặc thay đổi bộ lọc.':'注文を追加するか、絞り込みを変更してください。',
  'Ngày':'日付','Ngày ghi nhận':'記録日','Nhà cung cấp':'仕入先',
  'Phương thức thanh toán':'支払方法','Phương thức vận chuyển':'配送方法','Số bì / kiện':'封筒・荷物の数',
  'Phí vận chuyển thu khách (JPY)':'請求送料（円）','Chi phí gửi khác (JPY)':'その他の発送費（円）','Ghi chú':'メモ',
  'Chi tiết':'詳細','Xem đơn':'注文詳細','Thu tiền':'入金登録','Chi hoàn tiền':'返金登録','Ghi hoàn hàng':'返品登録',
  'Xác nhận gửi':'発送を確定','Hoàn tất đơn':'注文を完了','Sửa tracking':'追跡番号を編集','Mã tracking':'追跡番号',
  'Soạn tin cho khách':'顧客向けメッセージ','Sao chép đơn':'注文を複製','Sao chép nội dung':'内容をコピー',
  'Đóng':'閉じる','Hủy':'キャンセル','Lưu':'保存','Quay lại':'戻る','Xác nhận lưu':'保存を確定',
  'Xem lại':'確認','Hoàn tác':'元に戻す','← Trước':'← 前へ','Sau →':'次へ →',
};
let locale = localStorage.getItem(preferencesKey)==='ja'?'ja':'vi';
export const language = () => locale;
export const tr = text => locale==='ja'?(japanese[text] ?? text):text;
export function setLanguage(value) {
  locale=value==='ja'?'ja':'vi';
  localStorage.setItem(preferencesKey,locale);
  document.documentElement.lang=locale;
}
document.documentElement.lang=locale;
