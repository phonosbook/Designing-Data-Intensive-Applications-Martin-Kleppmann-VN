---
title: "CHAPTER 4 Mã hóa và tiến hóa"
---

# CHAPTER 4 Mã hóa và tiến hóa

*Mọi thứ đều thay đổi và không có gì đứng yên.*

—Heraclitus của Ephesus, được Plato trích dẫn trong *Cratylus* (360 TCN)

Các ứng dụng chắc chắn sẽ thay đổi theo thời gian.  Các tính năng được thêm vào hoặc sửa đổi khi sản phẩm mới được tung ra, yêu cầu của người dùng được hiểu rõ hơn hoặc hoàn cảnh kinh doanh thay đổi.  Trong Chương 1, chúng tôi đã giới thiệu ý tưởng về  *khả năng phát triển*: chúng ta nên hướng tới việc xây dựng các hệ thống giúp dễ dàng thích ứng với sự thay đổi (xem “Khả năng phát triển: Tạo sự thay đổi dễ dàng” trên trang 21). Trong hầu hết các trường hợp, việc thay đổi các tính năng của ứng dụng cũng yêu cầu thay đổi dữ liệu mà nó lưu trữ: có thể một trường hoặc loại bản ghi mới cần được ghi lại hoặc có thể dữ liệu hiện có cần được trình bày theo cách mới.

Các mô hình dữ liệu mà chúng ta đã thảo luận ở Chương 2 có những cách khác nhau để đối phó với sự thay đổi đó. Cơ sở dữ liệu quan hệ thường giả định rằng tất cả dữ liệu trong cơ sở dữ liệu tuân theo một lược đồ: mặc dù lược đồ đó có thể được thay đổi (thông qua việc di chuyển lược đồ; tức là các câu lệnh `ALTER`), nhưng có chính xác một lược đồ có hiệu lực tại bất kỳ thời điểm nào. Ngược lại, cơ sở dữ liệu lược đồ khi đọc (“không có lược đồ”) không thực thi lược đồ, do đó cơ sở dữ liệu có thể chứa hỗn hợp các định dạng dữ liệu cũ hơn và mới hơn được ghi vào các thời điểm khác nhau (xem “Tính linh hoạt của lược đồ trong mô hình tài liệu” trên trang 39). Khi định dạng dữ liệu hoặc lược đồ thay đổi, thường cần phải xảy ra thay đổi tương ứng đối với mã ứng dụng (ví dụ: bạn thêm trường mới vào bản ghi và mã ứng dụng bắt đầu đọc và ghi trường đó). Tuy nhiên, trong một ứng dụng lớn, việc thay đổi mã thường không thể xảy ra ngay lập tức:

- Với các ứng dụng phía máy chủ, bạn có thể muốn thực hiện  *nâng cấp luân phiên* (còn được gọi là *triển khai theo giai đoạn*), triển khai phiên bản mới cho một vài nút cùng một lúc, kiểm tra xem phiên bản mới có chạy trơn tru hay không và dần dần thực hiện theo cách của bạn thông qua tất cả các nút. Điều này cho phép các phiên bản mới được triển khai mà không có thời gian ngừng hoạt động của dịch vụ và do đó khuyến khích phát hành thường xuyên hơn và khả năng phát triển tốt hơn.
- Với các ứng dụng phía máy khách, bạn phụ thuộc vào người dùng, những người này có thể không cài đặt bản cập nhật trong một thời gian.

Điều này có nghĩa là các phiên bản mã cũ và mới cũng như các định dạng dữ liệu cũ và mới có thể cùng tồn tại trong hệ thống cùng một lúc. Để hệ thống tiếp tục hoạt động trơn tru, chúng ta cần duy trì khả năng tương thích theo cả hai hướng:

*Khả năng tương thích ngược* Mã mới hơn có thể đọc dữ liệu được viết bằng mã cũ hơn.

*Khả năng tương thích về phía trước* Mã cũ hơn có thể đọc dữ liệu được viết bằng mã mới hơn.

Khả năng tương thích ngược thường không khó đạt được: với tư cách là tác giả của mã mới hơn, bạn biết định dạng của dữ liệu được viết bởi mã cũ hơn và do đó bạn có thể xử lý nó một cách rõ ràng (nếu cần chỉ cần giữ mã cũ để đọc dữ liệu cũ). Khả năng tương thích về phía trước có thể phức tạp hơn vì nó yêu cầu mã cũ hơn để bỏ qua các bổ sung được thực hiện bởi phiên bản mã mới hơn.

Trong chương này, chúng ta sẽ xem xét một số định dạng để mã hóa dữ liệu, bao gồm JSON, XML, Bộ đệm giao thức, Thrift và Avro. Cụ thể, chúng ta sẽ xem xét cách chúng xử lý các thay đổi lược đồ và cách chúng hỗ trợ các hệ thống nơi dữ liệu và mã cũ và mới cần cùng tồn tại. Sau đó, chúng ta sẽ thảo luận về cách sử dụng các định dạng đó để lưu trữ dữ liệu và liên lạc: trong các dịch vụ web, Chuyển trạng thái đại diện (REST) và các lệnh gọi thủ tục từ xa (RPC), cũng như các hệ thống truyền tin nhắn như tác nhân và hàng đợi tin nhắn.

### Các định dạng để mã hóa dữ liệu

Các chương trình thường làm việc với dữ liệu ở (ít nhất) hai cách biểu diễn khác nhau:

1. Trong bộ nhớ, dữ liệu được lưu giữ trong các đối tượng, cấu trúc, danh sách, mảng, bảng băm, cây, v.v. Các cấu trúc dữ liệu này được tối ưu hóa để CPU truy cập và thao tác hiệu quả (thường sử dụng con trỏ).
2. Khi bạn muốn ghi dữ liệu vào một tệp hoặc gửi nó qua mạng, bạn phải mã hóa nó dưới dạng một chuỗi byte độc lập nào đó (ví dụ: tài liệu JSON).  Vì một con trỏ sẽ không có ý nghĩa đối với bất kỳ quy trình nào khác, nên điều này

Việc biểu diễn chuỗi byte trông khá khác so với cấu trúc dữ liệu thường được sử dụng trong bộ nhớ.i

Vì vậy, chúng ta cần một số loại dịch giữa hai cách biểu diễn. Việc chuyển từ biểu diễn trong bộ nhớ sang chuỗi byte được gọi là *mã hóa* (còn được gọi là  *tuần tự hóa* hoặc  *sắp xếp thứ tự*) và ngược lại được gọi là  *giải mã* (*phân tích cú pháp*, *giải tuần* *tự hóa*, *không sắp xếp thứ tự*).ii

**Xung đột thuật ngữ** Rất tiếc, *Xê-ri hóa* cũng được sử dụng trong bối cảnh giao dịch (xem Chương 7), với một ý nghĩa hoàn toàn khác.  Để tránh làm quá tải từ, chúng tôi sẽ sử dụng *mã hóa* trong cuốn sách này, mặc dù *serialization* có lẽ là một thuật ngữ phổ biến hơn.

Vì đây là một vấn đề phổ biến nên có vô số thư viện và định dạng mã hóa khác nhau để bạn lựa chọn. Hãy làm một cái nhìn tổng quan ngắn gọn.

### Định dạng ngôn ngữ cụ thể

Nhiều ngôn ngữ lập trình có hỗ trợ tích hợp để mã hóa các đối tượng trong bộ nhớ thành chuỗi byte. Ví dụ: Java có `java.io.Serializable` \[1\], Ruby có `Marshal` \[2\], Python có `pickle` \[3\], v.v.  Nhiều thư viện của bên thứ ba cũng tồn tại, chẳng hạn như Kryo cho Java \[4\].

Các thư viện mã hóa này rất thuận tiện vì chúng cho phép lưu và khôi phục các đối tượng trong bộ nhớ với mã bổ sung tối thiểu.  Tuy nhiên, họ cũng có một số vấn đề sâu sắc:

- Việc mã hóa thường gắn liền với một ngôn ngữ lập trình cụ thể và việc đọc dữ liệu bằng ngôn ngữ khác là rất khó khăn. Nếu bạn lưu trữ hoặc truyền dữ liệu ở dạng mã hóa như vậy, có thể bạn đang cam kết sử dụng ngôn ngữ lập trình hiện tại của mình trong một thời gian rất dài và ngăn cản việc tích hợp hệ thống của bạn với hệ thống của các tổ chức khác (có thể sử dụng các ngôn ngữ khác nhau).
- Để khôi phục dữ liệu trong cùng loại đối tượng, quá trình giải mã cần có khả năng khởi tạo các lớp tùy ý.  Đây thường là nguồn gốc của các vấn đề bảo mật \[5\]: nếu kẻ tấn công có thể khiến ứng dụng của bạn giải mã một chuỗi byte tùy ý, thì chúng có thể khởi tạo các lớp tùy ý, do đó thường cho phép chúng thực hiện những điều khủng khiếp như thực thi mã tùy ý từ xa \[6, 7\].

i. With the exception of some special cases, such as certain memory-mapped files or when operating directly on compressed data (as described in “Column Compression” on page 97).

ii. Note that *encoding* has nothing to do with *encryption*. We don’t discuss encryption in this book.

- Dữ liệu phiên bản thường được cân nhắc lại trong các thư viện này: vì chúng nhằm mục đích mã hóa dữ liệu nhanh chóng và dễ dàng, chúng thường bỏ qua các vấn đề bất tiện về khả năng tương thích tiến và lùi.
- Hiệu quả (thời gian CPU cần để mã hóa hoặc giải mã và kích thước của cấu trúc được mã hóa) cũng thường là vấn đề cần cân nhắc. Ví dụ: tính năng tuần tự hóa tích hợp của Java nổi tiếng với hiệu suất kém và mã hóa cồng kềnh \[8\].

Vì những lý do này, nói chung, việc sử dụng mã hóa tích hợp trong ngôn ngữ của bạn cho bất kỳ mục đích nào khác ngoài mục đích nhất thời là một ý tưởng tồi.

### Các biến thể JSON, XML và nhị phân

Chuyển sang các mã hóa được tiêu chuẩn hóa có thể được viết và đọc bằng nhiều ngôn ngữ lập trình, JSON và XML là những đối thủ rõ ràng. Chúng được biết đến rộng rãi, được ủng hộ rộng rãi và hầu như không được ưa thích. XML thường bị chỉ trích vì quá dài dòng và phức tạp không cần thiết \[9\].  Sự phổ biến của JSON chủ yếu là do sự hỗ trợ tích hợp của nó trong các trình duyệt web (do là một tập hợp con của JavaScript) và tính đơn giản so với XML. CSV là một định dạng độc lập với ngôn ngữ phổ biến khác, mặc dù kém mạnh mẽ hơn.

JSON, XML và CSV là các định dạng văn bản và do đó con người có thể đọc được phần nào (mặc dù cú pháp là một chủ đề tranh luận phổ biến).  Bên cạnh những vấn đề cú pháp bề ngoài, chúng còn có một số vấn đề tế nhị:

- Có rất nhiều sự mơ hồ xung quanh việc mã hóa các con số. Trong XML và CSV, bạn không thể phân biệt giữa một số và một chuỗi bao gồm các chữ số (ngoại trừ bằng cách tham chiếu đến một lược đồ bên ngoài). JSON phân biệt chuỗi và số, nhưng nó không phân biệt số nguyên và số dấu phẩy động cũng như không chỉ định độ chính xác.

Đây là vấn đề khi xử lý số lượng lớn; ví dụ: các số nguyên lớn hơn 253 không thể được biểu diễn chính xác bằng số dấu phẩy động có độ chính xác kép IEEE 754, do đó các số đó trở nên không chính xác khi được phân tích cú pháp bằng ngôn ngữ sử dụng số dấu phẩy động (chẳng hạn như JavaScript).  Một ví dụ về số lớn hơn 253 xảy ra trên Twitter, sử dụng số 64 bit để xác định từng tweet.  JSON được API của Twitter trả về bao gồm ID tweet hai lần, một lần dưới dạng số JSON và một lần dưới dạng chuỗi thập phân, để giải quyết thực tế là các số này không được phân tích cú pháp chính xác bởi các ứng dụng JavaScript \[10\].

- JSON và XML hỗ trợ tốt cho chuỗi ký tự Unicode (tức là văn bản mà con người có thể đọc được), nhưng chúng không hỗ trợ chuỗi nhị phân (chuỗi byte không có mã hóa ký tự).  Chuỗi nhị phân là một tính năng hữu ích, vì vậy mọi người khắc phục hạn chế này bằng cách mã hóa dữ liệu nhị phân dưới dạng văn bản bằng Base64. Sau đó, lược đồ này được sử dụng để chỉ ra rằng giá trị đó phải được hiểu là được mã hóa Base64. Điều này hoạt động nhưng hơi khó khăn và tăng kích thước dữ liệu lên 33%.
- Có hỗ trợ lược đồ tùy chọn cho cả XML \[11\] và JSON \[12\].  Các ngôn ngữ lược đồ này khá mạnh và do đó khá phức tạp để tìm hiểu và triển khai.  Việc sử dụng các lược đồ XML khá phổ biến nhưng nhiều công cụ dựa trên JSON không bận tâm đến việc sử dụng các lược đồ. Vì việc diễn giải chính xác dữ liệu (chẳng hạn như số và chuỗi nhị phân) phụ thuộc vào thông tin trong lược đồ nên thay vào đó, các ứng dụng không sử dụng lược đồ XML/JSON cần phải mã hóa cứng logic mã hóa/giải mã thích hợp.
- CSV không có bất kỳ lược đồ nào, do đó, việc xác định ý nghĩa của từng hàng và cột là tùy thuộc vào ứng dụng. Nếu thay đổi ứng dụng thêm hàng hoặc cột mới, bạn phải xử lý thay đổi đó theo cách thủ công. CSV cũng là một định dạng khá mơ hồ (điều gì xảy ra nếu một giá trị chứa dấu phẩy hoặc ký tự dòng mới?).  Mặc dù các quy tắc thoát của nó đã được chỉ định chính thức \[13\], nhưng không phải tất cả các trình phân tích cú pháp đều triển khai chúng một cách chính xác.

Bất chấp những sai sót này, JSON, XML và CSV vẫn đủ tốt cho nhiều mục đích. Có khả năng chúng sẽ vẫn phổ biến, đặc biệt là dưới dạng các định dạng trao đổi dữ liệu (tức là để gửi dữ liệu từ tổ chức này sang tổ chức khác). Trong những tình huống này, miễn là mọi người đồng ý về định dạng là gì thì định dạng đó đẹp hay hiệu quả như thế nào thường không quan trọng.  Khó khăn trong việc khiến các tổ chức khác nhau nhất trí về  *bất cứ điều gì* lớn hơn hầu hết các mối quan tâm khác.

**Mã hóa nhị phân** Đối với dữ liệu chỉ được sử dụng nội bộ trong tổ chức của bạn, việc sử dụng định dạng mã hóa có mẫu số chung nhỏ nhất sẽ ít áp lực hơn. Ví dụ: bạn có thể chọn định dạng nhỏ gọn hơn hoặc nhanh hơn để phân tích cú pháp.  Đối với một tập dữ liệu nhỏ, mức tăng là không đáng kể, nhưng khi bạn đã đạt tới hàng terabyte, việc lựa chọn định dạng dữ liệu có thể có tác động lớn.

JSON ít dài dòng hơn XML nhưng cả hai vẫn sử dụng nhiều dung lượng so với định dạng nhị phân. Quan sát này đã dẫn đến sự phát triển của nhiều mã hóa nhị phân cho JSON (MessagePack, BSON, BJSON, UBJSON, BISON và Smile, v.v.) và cho XML (ví dụ: WBXML và Fast Infoset).  Các định dạng này đã được áp dụng ở nhiều lĩnh vực khác nhau, nhưng không có định dạng nào được áp dụng rộng rãi như các phiên bản văn bản của JSON và XML.

Một số định dạng này mở rộng tập hợp các kiểu dữ liệu (ví dụ: phân biệt số nguyên và số dấu phẩy động hoặc thêm hỗ trợ cho chuỗi nhị phân), nhưng mặt khác, chúng giữ nguyên mô hình dữ liệu JSON/XML. Đặc biệt, vì họ không quy định lược đồ nên họ cần bao gồm tất cả tên trường đối tượng trong dữ liệu được mã hóa. Nghĩa là, trong mã hóa nhị phân của tài liệu JSON trong Ví dụ 4-1, chúng sẽ cần bao gồm các chuỗi `userName`, `favoriteNumber` và `interests` ở đâu đó.

*Ví dụ 4-1. Bản ghi ví dụ mà chúng tôi sẽ mã hóa ở một số định dạng nhị phân* *trong chương này*

```
{
    "userName": "Martin",
    "favoriteNumber": 1337,
    "interests": ["daydreaming", "hacking"]
}
```

Hãy xem một ví dụ về MessagePack, mã hóa nhị phân cho JSON.  Hình 4-1 hiển thị chuỗi byte mà bạn nhận được nếu mã hóa tài liệu JSON trong Ví dụ 4-1 bằng MessagePack \[14\]. Một vài byte đầu tiên như sau:

1. Byte đầu tiên, `0x83`, chỉ ra rằng phần tiếp theo là một đối tượng (bốn bit trên cùng = `0x80`) có ba trường (bốn bit dưới cùng = `0x03`). (Trong trường hợp bạn đang thắc mắc điều gì sẽ xảy ra nếu một đối tượng có nhiều hơn 15 trường, do đó số trường không vừa với bốn bit, khi đó nó sẽ nhận được một chỉ báo loại khác và số trường được mã hóa thành hai hoặc bốn byte.)
2. Byte thứ hai, `0xa8`, cho biết phần tiếp theo là một chuỗi (bốn bit trên cùng = `0xa0`) dài 8 byte (bốn bit dưới cùng = `0x08`).
3. Tám byte tiếp theo là tên trường `userName` trong ASCII. Vì độ dài đã được chỉ định trước đó nên không cần bất kỳ điểm đánh dấu nào cho chúng tôi biết chuỗi kết thúc ở đâu (hoặc bất kỳ dấu thoát nào).
4. Bảy byte tiếp theo mã hóa giá trị chuỗi sáu chữ cái `Martin` với tiền tố `0xa6`, v.v.

Mã hóa nhị phân dài 66 byte, chỉ nhỏ hơn một chút so với 81 byte được mã hóa JSON văn bản (đã loại bỏ khoảng trắng). Tất cả các mã hóa nhị phân của JSON đều giống nhau về mặt này.  Không rõ liệu việc giảm không gian nhỏ như vậy (và có lẽ là tăng tốc độ phân tích cú pháp) có đáng để con người mất khả năng đọc hay không.

Trong các phần sau, chúng ta sẽ thấy cách chúng ta có thể làm tốt hơn nhiều và mã hóa cùng một bản ghi chỉ trong 32 byte.

![Hình](/img/p139-31.jpg)

*Hìnhure 4-1. Bản ghi mẫu (Ví dụ 4-1) được mã hóa bằng MessagePack.*

### Bộ đệm giao thức và tiết kiệm

Apache Thrift \[15\] và Bộ đệm giao thức (protobuf) \[16\] là các thư viện mã hóa nhị phân dựa trên cùng một nguyên tắc.  Bộ đệm giao thức ban đầu được phát triển tại Google, Thrift ban đầu được phát triển tại Facebook và cả hai đều được tạo thành nguồn mở vào năm 2007–08 \[17\].

Cả Bộ đệm tiết kiệm và Bộ đệm giao thức đều yêu cầu một lược đồ cho bất kỳ dữ liệu nào được mã hóa. Để mã hóa dữ liệu trong Ví dụ 4-1 trong Thrift, bạn sẽ mô tả lược đồ bằng ngôn ngữ định nghĩa giao diện Thrift (IDL) như sau:

```
struct Person {
  1: required string       userName,
  2: optional i64          favoriteNumber,
  3: optional list<string> interests
}
```

Định nghĩa lược đồ tương đương cho Bộ đệm giao thức trông rất giống nhau:

```
message Person {
    required string user_name       = 1;
    optional int64  favorite_number = 2;
    repeated string interests       = 3;
}
```

Mỗi Bộ đệm tiết kiệm và giao thức đều đi kèm với một công cụ tạo mã lấy định nghĩa lược đồ giống như định nghĩa được hiển thị ở đây và tạo ra các lớp triển khai lược đồ bằng nhiều ngôn ngữ lập trình khác nhau \[18\]. Mã ứng dụng của bạn có thể gọi mã được tạo này để mã hóa hoặc giải mã các bản ghi của lược đồ.

Dữ liệu được mã hóa bằng lược đồ này trông như thế nào? Điều gây nhầm lẫn là Thrift có hai định dạng mã hóa nhị phân khác nhau,iii lần lượt được gọi là *BinaryProtocol* và *CompactProtocol*. Trước tiên hãy nhìn vào BinaryProtocol. Ví dụ mã hóa 4-1 ở định dạng đó mất 59 byte, như trong Hình 4-2 \[19\].

![Hình](/img/p140-32.jpg)

*Hình 4-2. Bản ghi mẫu được mã hóa bằng Giao thức nhị phân của Thrift.*

iii. Actually, it has three—BinaryProtocol, CompactProtocol, and DenseProtocol—although DenseProtocol is only supported by the C++ implementation, so it doesn’t count as cross-language \[18\]. Besides those, it also has two different JSON-based encoding formats \[19\]. What fun!

Tương tự như Hình 4-1, mỗi trường có một chú thích kiểu (để cho biết đó là chuỗi, số nguyên, danh sách, v.v.) và, nếu cần, chỉ báo độ dài (độ dài của chuỗi, số mục trong danh sách). Các chuỗi xuất hiện trong dữ liệu (“Martin”, “daydream-ing”, “hacking”) cũng được mã hóa dưới dạng ASCII (hay đúng hơn là UTF-8), tương tự như trước đây. Điểm khác biệt lớn so với Hình 4-1 là không có tên trường (`userName`, `favoriteNumber`, `interests`). Thay vào đó, dữ liệu được mã hóa chứa *thẻ trường* là các số (`1`, `2` và `3`). Đó là những con số xuất hiện trong định nghĩa lược đồ. Thẻ trường giống như bí danh của các trường—chúng là một cách ngắn gọn để nói về trường mà chúng ta đang nói đến mà không cần phải đánh vần tên trường.

Mã hóa Thrift CompactProtocol tương đương về mặt ngữ nghĩa với BinaryProtocol, nhưng như bạn có thể thấy trong Hình 4-3, nó gói cùng thông tin vào chỉ 34 byte. Nó thực hiện điều này bằng cách đóng gói loại trường và số thẻ vào một byte đơn và bằng cách sử dụng các số nguyên có độ dài thay đổi. Thay vì sử dụng đầy đủ 8 byte cho số 1337, nó được mã hóa thành 2 byte, với bit trên cùng của mỗi byte được sử dụng để cho biết liệu còn có thêm byte nào nữa hay không.  Điều này có nghĩa là các số từ –64 đến 63 được mã hóa thành một byte, các số từ –8192 đến 8191 được mã hóa thành hai byte, v.v. Số lớn hơn sử dụng nhiều byte hơn.

![Hình](/img/p141-33.jpg)

*Hình 4-3. Bản ghi ví dụ được mã hóa bằng CompactProtocol của Thrift.*

Cuối cùng, Bộ đệm giao thức (chỉ có một định dạng mã hóa nhị phân) mã hóa cùng một dữ liệu như trong Hình 4-4.  Nó thực hiện việc đóng gói bit hơi khác một chút, nhưng mặt khác rất giống với CompactProtocol của Thrift.  Bộ đệm giao thức phù hợp với cùng một bản ghi trong 33 byte.

![Hình](/img/p142-34.jpg)

*Hình 4-4. Bản ghi ví dụ được mã hóa bằng Bộ đệm giao thức.*

Một chi tiết cần lưu ý: trong các lược đồ hiển thị trước đó, mỗi trường được đánh dấu `required` hoặc `optional`, nhưng điều này không tạo ra sự khác biệt nào về cách mã hóa trường (không có dữ liệu nhị phân nào cho biết liệu một trường có bắt buộc hay không). Sự khác biệt đơn giản là `required` cho phép kiểm tra thời gian chạy không thành công nếu trường này không được đặt, điều này có thể hữu ích trong việc phát hiện lỗi.

**Thẻ trường và sự phát triển lược đồ** Chúng tôi đã nói trước đây rằng các lược đồ chắc chắn cần phải thay đổi theo thời gian.  Chúng tôi gọi đây là*sự phát triển của lược đồ*. Làm cách nào để Bộ đệm tiết kiệm và giao thức xử lý các thay đổi lược đồ trong khi vẫn duy trì khả năng tương thích ngược và xuôi? Như bạn có thể thấy từ các ví dụ, một bản ghi được mã hóa chỉ là sự kết hợp các trường được mã hóa của nó. Mỗi trường được xác định bằng số thẻ của nó (các số `1`, `2`, `3` trong lược đồ mẫu) và được chú thích bằng kiểu dữ liệu (ví dụ: chuỗi hoặc số nguyên).  Nếu giá trị trường không được đặt, nó sẽ bị bỏ qua khỏi bản ghi được mã hóa. Từ đó bạn có thể thấy rằng các thẻ trường rất quan trọng đối với ý nghĩa của dữ liệu được mã hóa.  Bạn có thể thay đổi tên của trường trong lược đồ vì dữ liệu được mã hóa không bao giờ đề cập đến tên trường nhưng bạn không thể thay đổi thẻ của trường vì điều đó sẽ làm cho tất cả dữ liệu được mã hóa hiện có không hợp lệ.

Bạn có thể thêm các trường mới vào lược đồ, miễn là bạn cung cấp cho mỗi trường một số thẻ mới.  Nếu mã cũ (không biết về số thẻ mới mà bạn đã thêm) cố đọc dữ liệu được viết bằng mã mới, bao gồm trường mới có số thẻ mà nó không nhận ra, thì nó có thể chỉ cần bỏ qua trường đó. Chú thích kiểu dữ liệu cho phép trình phân tích cú pháp xác định số byte cần bỏ qua. Điều này duy trì khả năng tương thích về phía trước: mã cũ có thể đọc các bản ghi được viết bằng mã mới.

Còn khả năng tương thích ngược thì sao? Miễn là mỗi trường có một số thẻ duy nhất, mã mới luôn có thể đọc dữ liệu cũ, vì số thẻ vẫn có cùng ý nghĩa. Chi tiết duy nhất là nếu bạn thêm một trường mới, bạn không thể yêu cầu nó. Nếu bạn thêm một trường và đặt ra yêu cầu bắt buộc thì việc kiểm tra đó sẽ không thành công nếu mã mới đọc dữ liệu được viết bởi mã cũ, vì mã cũ sẽ không ghi trường mới mà bạn đã thêm. Do đó, để duy trì khả năng tương thích ngược, mọi trường bạn thêm sau lần triển khai sơ đồ ban đầu phải là tùy chọn hoặc có giá trị mặc định.

Xóa một trường cũng giống như thêm một trường, với các mối quan tâm về khả năng tương thích ngược và xuôi bị đảo ngược.  Điều đó có nghĩa là bạn chỉ có thể xóa trường tùy chọn (không bao giờ có thể xóa trường bắt buộc) và bạn không bao giờ có thể sử dụng lại cùng một số thẻ (vì bạn vẫn có thể có dữ liệu được ghi ở đâu đó bao gồm số thẻ cũ và trường đó phải bị mã mới bỏ qua).

**Các kiểu dữ liệu và sự phát triển của lược đồ** Còn việc thay đổi kiểu dữ liệu của một trường thì sao? Điều đó có thể thực hiện được—hãy kiểm tra tài liệu để biết chi tiết—nhưng có nguy cơ là các giá trị sẽ mất độ chính xác hoặc bị cắt bớt. Ví dụ: giả sử bạn thay đổi số nguyên 32 bit thành số nguyên 64 bit. Mã mới có thể dễ dàng đọc dữ liệu được viết bởi mã cũ, bởi vì trình phân tích cú pháp có thể điền vào bất kỳ bit nào bị thiếu bằng số 0. Tuy nhiên, nếu mã cũ đọc dữ liệu được ghi bằng mã mới thì mã cũ vẫn sử dụng biến 32 bit để giữ giá trị.  Nếu giá trị 64 bit được giải mã không vừa với 32 bit thì nó sẽ bị cắt bớt.

Một chi tiết gây tò mò về Bộ đệm giao thức là nó không có danh sách hoặc kiểu dữ liệu mảng mà thay vào đó có điểm đánh dấu `repeated` cho các trường (là tùy chọn thứ ba cùng với `required` và `optional`). Như bạn có thể thấy trong Hình 4-4, mã hóa của trường `repeated` đúng như những gì ghi trên hộp thiếc: cùng một thẻ trường chỉ xuất hiện nhiều lần trong bản ghi.  Điều này có tác dụng tốt là bạn có thể thay đổi trường `optional` (một giá trị) thành trường `repeated` (đa giá trị). Mã mới đọc dữ liệu cũ sẽ thấy một danh sách có 0 hoặc một phần tử (tùy thuộc vào trường đó có hiện diện hay không); mã cũ đọc dữ liệu mới chỉ nhìn thấy phần tử cuối cùng của danh sách. Tiết kiệm có một kiểu dữ liệu danh sách chuyên dụng, được tham số hóa với kiểu dữ liệu của các thành phần danh sách.  Điều này không cho phép sự phát triển tương tự từ giá trị đơn sang đa giá trị như Bộ đệm giao thức, nhưng nó có ưu điểm là hỗ trợ các danh sách lồng nhau.

### Avro

Apache Avro \[20\] là một định dạng mã hóa nhị phân khác khác biệt thú vị với Bộ đệm giao thức và Tiết kiệm. Nó được bắt đầu vào năm 2009 như một dự án con của Hadoop, do Thrift không phù hợp với các trường hợp sử dụng của Hadoop \[21\].

Avro cũng sử dụng lược đồ để chỉ định cấu trúc dữ liệu được mã hóa. Nó có hai ngôn ngữ lược đồ: một (Avro IDL) dành cho con người chỉnh sửa và một (dựa trên JSON) dễ đọc bằng máy hơn.

Lược đồ ví dụ của chúng tôi, được viết bằng Avro IDL, có thể trông như thế này:

```
record Person {
    string               userName;
    union { null, long } favoriteNumber = null;
    array<string>        interests;
}
```

Biểu diễn JSON tương đương của lược đồ đó như sau:

```
{
    "type": "record",
    "name": "Person",
    "fields": [
        {"name": "userName",       "type": "string"},
        {"name": "favoriteNumber", "type": ["null", "long"], "default": null},
        {"name": "interests",      "type": {"type": "array", "items": "string"}}
    ]
}
```

Trước hết, hãy lưu ý rằng không có số thẻ nào trong lược đồ.  Nếu chúng tôi mã hóa bản ghi mẫu của mình (Ví dụ 4-1) bằng lược đồ này thì mã hóa nhị phân Avro chỉ dài 32 byte—mã hóa nhỏ gọn nhất trong tất cả các mã hóa mà chúng tôi đã thấy. Phân tích chuỗi byte được mã hóa được hiển thị trong Hình 4-5.

Nếu bạn kiểm tra chuỗi byte, bạn có thể thấy rằng không có gì để xác định các trường hoặc kiểu dữ liệu của chúng. Mã hóa đơn giản bao gồm các giá trị được nối với nhau. Một chuỗi chỉ là một tiền tố có độ dài theo sau là các byte UTF-8, nhưng không có gì trong dữ liệu được mã hóa cho bạn biết rằng đó là một chuỗi. Nó cũng có thể là một số nguyên, hoặc một cái gì đó hoàn toàn khác. Một số nguyên được mã hóa bằng cách sử dụng mã hóa có độ dài thay đổi (giống như CompactProtocol của Thrift).

![Hình](/img/p145-35.jpg)

*Hình 4-5. Bản ghi ví dụ được mã hóa bằng Avro.*

Để phân tích cú pháp dữ liệu nhị phân, bạn đi qua các trường theo thứ tự chúng xuất hiện trong lược đồ và sử dụng lược đồ để cho bạn biết kiểu dữ liệu của từng trường. Điều này có nghĩa là dữ liệu nhị phân chỉ có thể được giải mã chính xác nếu mã đọc dữ liệu đang sử dụng *cùng một lược đồ* như mã đã ghi dữ liệu.  Bất kỳ sự không khớp nào trong lược đồ giữa người đọc và người viết đều có nghĩa là dữ liệu được giải mã không chính xác. Vậy Avro hỗ trợ phát triển lược đồ như thế nào?

**Lược đồ của người viết và lược đồ của người đọc** Với Avro, khi một ứng dụng muốn mã hóa một số dữ liệu (để ghi dữ liệu đó vào tệp hoặc cơ sở dữ liệu, gửi dữ liệu qua mạng, v.v.), nó sẽ mã hóa dữ liệu bằng cách sử dụng bất kỳ phiên bản lược đồ nào mà nó biết—ví dụ: lược đồ đó có thể được biên dịch vào ứng dụng. Đây được gọi là *lược đồ của người viết*.

Khi một ứng dụng muốn giải mã một số dữ liệu (đọc dữ liệu từ tệp hoặc cơ sở dữ liệu, nhận dữ liệu từ mạng, v.v.), nó dự kiến dữ liệu sẽ nằm trong một lược đồ nào đó, được gọi là *lược đồ của trình đọc*. Đó là lược đồ mà mã ứng dụng đang dựa vào — mã có thể đã được tạo từ lược đồ đó trong quá trình xây dựng ứng dụng.

Ý tưởng chính của Avro là lược đồ của người viết và lược đồ của người đọc *không nhất* *thiết phải giống nhau*—chúng chỉ cần tương thích với nhau. Khi dữ liệu được giải mã (đọc),

Thư viện Avro giải quyết những khác biệt bằng cách xem xét lược đồ của người viết và lược đồ của người đọc cạnh nhau và dịch dữ liệu từ lược đồ của người viết sang lược đồ của người đọc. Đặc tả Avro \[20\] xác định chính xác cách thức hoạt động của độ phân giải này và được minh họa trong Hình 4-6.

Ví dụ: không có vấn đề gì nếu lược đồ của người viết và lược đồ của người đọc có các trường theo thứ tự khác nhau, vì độ phân giải của lược đồ khớp với các trường theo tên trường.  Nếu mã đọc dữ liệu gặp một trường xuất hiện trong lược đồ của người viết nhưng không có trong lược đồ của người đọc thì trường đó sẽ bị bỏ qua. Nếu mã đọc dữ liệu mong đợi một trường nào đó, nhưng lược đồ của người viết không chứa trường có tên đó, thì nó sẽ được điền vào một giá trị mặc định được khai báo trong lược đồ của người đọc.

![Hình](/img/p146-36.jpg)

*Hình 4-6. Trình đọc Avro giải quyết những khác biệt giữa lược đồ của người viết* *và lược đồ của người đọc.*

**Quy tắc tiến hóa lược đồ** Với Avro, khả năng tương thích về phía trước có nghĩa là bạn có thể có phiên bản mới của lược đồ với tư cách là người viết và phiên bản cũ của lược đồ với tư cách là người đọc. Ngược lại, khả năng tương thích ngược có nghĩa là bạn có thể có phiên bản mới của lược đồ với tư cách là người đọc và phiên bản cũ là người viết.

Để duy trì khả năng tương thích, bạn chỉ có thể thêm hoặc xóa trường có giá trị mặc định.  (Trường `favoriteNumber` trong lược đồ Avro của chúng tôi có giá trị mặc định là `null`.) Ví dụ: giả sử bạn thêm một trường có giá trị mặc định, do đó trường mới này tồn tại trong lược đồ mới nhưng không tồn tại trong lược đồ cũ. Khi người đọc sử dụng lược đồ mới đọc bản ghi được viết bằng lược đồ cũ, giá trị mặc định sẽ được điền vào trường bị thiếu. Nếu bạn thêm một trường không có giá trị mặc định, người đọc mới sẽ không thể đọc dữ liệu được viết bởi người viết cũ, do đó bạn sẽ phá vỡ khả năng tương thích ngược. Nếu bạn xóa một trường không có giá trị mặc định, người đọc cũ sẽ không thể đọc dữ liệu do người viết mới viết, do đó bạn sẽ phá vỡ khả năng tương thích về phía trước.

Trong một số ngôn ngữ lập trình, `null` là giá trị mặc định có thể chấp nhận được cho bất kỳ biến nào, nhưng trường hợp này không xảy ra trong Avro: nếu bạn muốn cho phép một trường có giá trị rỗng, bạn phải sử dụng  *loại kết hợp*.  Ví dụ: `union { null, long, string } field;` chỉ ra rằng `field` có thể là số, chuỗi hoặc null. Bạn chỉ có thể sử dụng `null` làm giá trị mặc định nếu nó là một trong các nhánh của liên minh.iv Điều này dài dòng hơn một chút so với việc mọi thứ đều có thể rỗng theo mặc định, nhưng nó giúp ngăn ngừa lỗi bằng cách nêu rõ những gì có thể và không thể rỗng \[22\]. Do đó, Avro không có các điểm đánh dấu `optional` và `required` giống như Bộ đệm giao thức và Tiết kiệm (thay vào đó, nó có các loại kết hợp và giá trị mặc định).

Có thể thay đổi kiểu dữ liệu của một trường, miễn là Avro có thể chuyển đổi kiểu đó. Có thể thay đổi tên trường nhưng hơi phức tạp: lược đồ của người đọc có thể chứa bí danh cho tên trường, do đó, nó có thể khớp tên trường lược đồ của người viết cũ với bí danh. Điều này có nghĩa là việc thay đổi tên trường tương thích ngược nhưng không tương thích về phía trước. Tương tự, việc thêm một nhánh vào một loại kết hợp là tương thích ngược nhưng không tương thích về phía trước.

**Nhưng lược đồ của người viết là gì?**

Có một câu hỏi quan trọng mà chúng tôi đã giải quyết cho đến nay: làm thế nào để người đọc biết lược đồ của người viết với một phần dữ liệu cụ thể được mã hóa? Chúng tôi không thể chỉ đưa toàn bộ lược đồ vào mỗi bản ghi vì lược đồ có thể sẽ lớn hơn nhiều so với dữ liệu được mã hóa, khiến tất cả tiết kiệm dung lượng từ mã hóa nhị phân trở nên vô ích.

Câu trả lời phụ thuộc vào bối cảnh Avro đang được sử dụng. Đưa ra một vài ví dụ:

*Tệp lớn có nhiều bản ghi* Cách sử dụng phổ biến của Avro—đặc biệt là trong bối cảnh của Hadoop—là để lưu trữ một tệp lớn chứa hàng triệu bản ghi, tất cả đều được mã hóa bằng cùng một lược đồ. (Chúng ta sẽ thảo luận về loại tình huống này trong Chương 10.) Trong trường hợp này, người viết tệp đó chỉ có thể đưa lược đồ của người viết vào đầu tệp một lần.  Avro chỉ định định dạng tệp (tệp chứa đối tượng) để thực hiện việc này. *Cơ sở dữ liệu với các bản ghi được viết riêng lẻ* Trong cơ sở dữ liệu, các bản ghi khác nhau có thể được ghi vào các thời điểm khác nhau bằng cách sử dụng các lược đồ của người viết khác nhau—bạn không thể cho rằng tất cả các bản ghi sẽ có cùng một lược đồ. Giải pháp đơn giản nhất là thêm số phiên bản vào đầu mỗi bản ghi được mã hóa và giữ danh sách các phiên bản lược đồ trong dữ liệu của bạn.

iv. To be precise, the default value must be of the type of the *first* branch of the union, although this is a specific limitation of Avro, not a general feature of union types.

căn cứ. Người đọc có thể tìm nạp bản ghi, trích xuất số phiên bản và sau đó tìm nạp lược đồ của người viết cho số phiên bản đó từ cơ sở dữ liệu.  Sử dụng lược đồ của người viết đó, nó có thể giải mã phần còn lại của bản ghi. (Ví dụ: Espresso \[23\] hoạt động theo cách này.)

*Gửi bản ghi qua kết nối mạng* Khi hai tiến trình đang giao tiếp qua kết nối mạng hai chiều, chúng có thể thương lượng phiên bản lược đồ khi thiết lập kết nối và sau đó sử dụng lược đồ đó trong suốt vòng đời của kết nối.  Giao thức Avro RPC (xem “Luồng dữ liệu thông qua dịch vụ: REST và RPC” trên trang 131) hoạt động như thế này.

Cơ sở dữ liệu về các phiên bản lược đồ là một thứ hữu ích cần có trong mọi trường hợp, vì nó hoạt động như tài liệu và cho bạn cơ hội kiểm tra tính tương thích của lược đồ \[24\].  Là số phiên bản, bạn có thể sử dụng số nguyên tăng đơn giản hoặc bạn có thể sử dụng hàm băm của lược đồ.

### Lược đồ được tạo động

Một ưu điểm trong cách tiếp cận của Avro, so với Bộ đệm giao thức và Tiết kiệm, là lược đồ không chứa bất kỳ số thẻ nào. Nhưng tại sao điều này lại quan trọng? Vấn đề xảy ra khi giữ một vài số trong lược đồ là gì?

Sự khác biệt là Avro thân thiện hơn với các lược đồ *được tạo động*. Ví dụ: giả sử bạn có cơ sở dữ liệu quan hệ có nội dung bạn muốn kết xuất vào một tệp và bạn muốn sử dụng định dạng nhị phân để tránh các vấn đề nêu trên với định dạng văn bản (JSON, CSV, SQL).  Nếu bạn sử dụng Avro, bạn có thể dễ dàng tạo một lược đồ Avro (trong biểu diễn JSON mà chúng ta đã thấy trước đó) từ lược đồ quan hệ và mã hóa nội dung cơ sở dữ liệu bằng lược đồ đó, chuyển tất cả vào tệp chứa đối tượng Avro \[25\]. Bạn tạo một lược đồ bản ghi cho mỗi bảng cơ sở dữ liệu và mỗi cột sẽ trở thành một trường trong bản ghi đó. Tên cột trong cơ sở dữ liệu ánh xạ tới tên trường trong Avro.

Bây giờ, nếu lược đồ cơ sở dữ liệu thay đổi (ví dụ: một bảng có một cột được thêm và một cột bị xóa), bạn có thể tạo lược đồ Avro mới từ lược đồ cơ sở dữ liệu đã cập nhật và xuất dữ liệu trong lược đồ Avro mới. Quá trình xuất dữ liệu không cần phải chú ý đến sự thay đổi lược đồ—nó có thể chỉ cần thực hiện chuyển đổi lược đồ mỗi khi chạy. Bất kỳ ai đọc tệp dữ liệu mới sẽ thấy rằng các trường của bản ghi đã thay đổi, nhưng vì các trường được xác định theo tên nên lược đồ của người viết đã cập nhật vẫn có thể khớp với lược đồ của người đọc cũ.

Ngược lại, nếu bạn đang sử dụng Bộ đệm tiết kiệm hoặc Bộ đệm giao thức cho mục đích này, các thẻ trường có thể phải được chỉ định bằng tay: mỗi khi lược đồ cơ sở dữ liệu thay đổi, quản trị viên sẽ phải cập nhật ánh xạ theo cách thủ công từ tên cột cơ sở dữ liệu sang thẻ trường.  (Có thể tự động hóa việc này, nhưng trình tạo lược đồ sẽ phải rất cẩn thận để không chỉ định trường đã sử dụng trước đó tags.) Loại lược đồ được tạo động này đơn giản không phải là mục tiêu thiết kế của Bộ đệm tiết kiệm hoặc Bộ đệm giao thức, trong khi đó là dành cho Avro.

### Tạo mã và ngôn ngữ được gõ động

Bộ đệm giao thức và tiết kiệm dựa vào việc tạo mã: sau khi một lược đồ được xác định, bạn có thể tạo mã triển khai lược đồ này bằng ngôn ngữ lập trình mà bạn chọn. Điều này hữu ích trong các ngôn ngữ được gõ tĩnh như Java, C++ hoặc C# vì nó cho phép sử dụng các cấu trúc trong bộ nhớ hiệu quả cho dữ liệu được giải mã và cho phép kiểm tra kiểu và tự động hoàn thành trong IDE khi viết chương trình truy cập vào cấu trúc dữ liệu.

Trong các ngôn ngữ lập trình được gõ động như JavaScript, Ruby hoặc Python, không có nhiều ý nghĩa trong việc tạo mã vì không có trình kiểm tra kiểu thời gian biên dịch để đáp ứng.  Việc tạo mã thường bị phản đối trong các ngôn ngữ này, vì chúng tránh được bước biên dịch rõ ràng. Hơn nữa, trong trường hợp lược đồ được tạo động (chẳng hạn như lược đồ Avro được tạo từ bảng cơ sở dữ liệu), việc tạo mã là một trở ngại không cần thiết để truy cập dữ liệu.

Avro cung cấp khả năng tạo mã tùy chọn cho các ngôn ngữ lập trình được gõ tĩnh, nhưng nó cũng có thể được sử dụng mà không cần tạo bất kỳ mã nào. Nếu bạn có một tệp chứa đối tượng (nhúng lược đồ của người viết), bạn có thể chỉ cần mở nó bằng thư viện Avro và xem dữ liệu giống như cách bạn có thể xem tệp JSON. Tệp này *tự mô tả* vì nó bao gồm tất cả siêu dữ liệu cần thiết.

Thuộc tính này đặc biệt hữu ích khi kết hợp với các ngôn ngữ xử lý dữ liệu được định kiểu động như Apache Pig \[26\].  Trong Pig, bạn chỉ có thể mở một số tệp Avro, bắt đầu phân tích chúng và ghi các tập dữ liệu dẫn xuất vào các tệp đầu ra ở định dạng Avro mà không cần nghĩ đến lược đồ.

### Ưu điểm của lược đồ

Như chúng ta đã thấy, Bộ đệm giao thức, Tiết kiệm và Avro đều sử dụng lược đồ để mô tả định dạng mã hóa nhị phân.  Ngôn ngữ lược đồ của chúng đơn giản hơn nhiều so với Lược đồ XML hoặc Lược đồ JSON, hỗ trợ các quy tắc xác thực chi tiết hơn nhiều (ví dụ: “giá trị chuỗi của trường này phải khớp với biểu thức chính quy này” hoặc “giá trị số nguyên của trường này phải nằm trong khoảng từ 0 đến 100”). Vì Bộ đệm giao thức, Thrift và Avro dễ triển khai và sử dụng đơn giản hơn nên chúng đã phát triển để hỗ trợ nhiều loại ngôn ngữ lập trình.

Những ý tưởng làm cơ sở cho các mã hóa này không hề mới.  Ví dụ, chúng có nhiều điểm chung với ASN.1, ngôn ngữ định nghĩa lược đồ được tiêu chuẩn hóa lần đầu tiên vào năm 1984 \[27\].  Nó được sử dụng để xác định các giao thức mạng khác nhau và mã hóa nhị phân (DER) của nó vẫn được sử dụng để mã hóa chứng chỉ SSL (X.509), chẳng hạn \[28\]. ASN.1 hỗ trợ tiến hóa lược đồ bằng cách sử dụng số thẻ, tương tự như Giao thức Buf- fers và Tiết kiệm \[29\].  Tuy nhiên, nó cũng rất phức tạp và được ghi chép kém, vì vậy ASN.1 có lẽ không phải là lựa chọn tốt cho các ứng dụng mới.

Nhiều hệ thống dữ liệu cũng triển khai một số loại mã hóa nhị phân độc quyền cho dữ liệu của họ.  Ví dụ: hầu hết các cơ sở dữ liệu quan hệ đều có giao thức mạng mà qua đó bạn có thể gửi truy vấn đến cơ sở dữ liệu và nhận lại phản hồi. Các giao thức đó thường dành riêng cho một cơ sở dữ liệu cụ thể và nhà cung cấp cơ sở dữ liệu cung cấp trình điều khiển (ví dụ: sử dụng API ODBC hoặc JDBC) để giải mã các phản hồi từ giao thức mạng của cơ sở dữ liệu thành cấu trúc dữ liệu trong bộ nhớ.

Vì vậy, chúng ta có thể thấy rằng mặc dù các định dạng dữ liệu văn bản như JSON, XML và CSV rất phổ biến nhưng mã hóa nhị phân dựa trên lược đồ cũng là một lựa chọn khả thi. Họ có một số tài sản tốt đẹp:

- Chúng có thể nhỏ gọn hơn nhiều so với các biến thể “JSON nhị phân” khác nhau, vì chúng có thể bỏ qua tên trường khỏi dữ liệu được mã hóa.
- Lược đồ là một dạng tài liệu có giá trị và vì lược đồ này cần thiết cho việc giải mã nên bạn có thể chắc chắn rằng lược đồ đó được cập nhật (trong khi đó, tài liệu được duy trì theo cách thủ công có thể dễ dàng khác với thực tế).
- Việc lưu giữ cơ sở dữ liệu về các lược đồ cho phép bạn kiểm tra tính tương thích tiến và lùi của các thay đổi lược đồ trước khi triển khai bất kỳ điều gì.
- Đối với người dùng ngôn ngữ lập trình kiểu tĩnh, khả năng tạo mã từ lược đồ rất hữu ích vì nó cho phép kiểm tra kiểu tại thời điểm biên dịch.

Tóm lại, quá trình phát triển lược đồ cho phép loại tính linh hoạt tương tự như cơ sở dữ liệu JSON không có lược đồ/lược đồ khi đọc cung cấp (xem “Tính linh hoạt của lược đồ trong mô hình tài liệu” trên trang 39), đồng thời cung cấp các đảm bảo tốt hơn về dữ liệu của bạn và công cụ tốt hơn.

## Modes of Dataflow

Ở đầu chương này, chúng tôi đã nói rằng bất cứ khi nào bạn muốn gửi một số dữ liệu đến một quy trình khác mà bạn không chia sẻ bộ nhớ—ví dụ: bất cứ khi nào bạn muốn gửi dữ liệu qua mạng hoặc ghi nó vào một tệp—bạn cần mã hóa nó thành một chuỗi byte. Sau đó chúng tôi đã thảo luận về nhiều loại mã hóa khác nhau để thực hiện việc này. Chúng ta đã nói về khả năng tương thích tiến và lùi, điều này rất quan trọng đối với khả năng phát triển (làm cho việc thay đổi trở nên dễ dàng bằng cách cho phép bạn nâng cấp các phần khác nhau của hệ thống một cách độc lập và không phải thay đổi mọi thứ cùng một lúc). Khả năng tương thích là mối quan hệ giữa một quy trình mã hóa dữ liệu và một quy trình khác giải mã dữ liệu đó.

Đó là một ý tưởng khá trừu tượng—có nhiều cách để dữ liệu có thể truyền từ quy trình này sang quy trình khác.  Ai mã hóa dữ liệu và ai giải mã nó?  Trong phần còn lại của chương này, chúng ta sẽ khám phá một số cách phổ biến nhất về cách dữ liệu di chuyển giữa các quy trình:

- Thông qua cơ sở dữ liệu (xem “Luồng dữ liệu thông qua cơ sở dữ liệu” trên trang 129)
- Thông qua các cuộc gọi dịch vụ (xem “Luồng dữ liệu thông qua dịch vụ: REST và RPC” trên trang 131)
- Thông qua việc truyền tin nhắn không đồng bộ (xem “Luồng dữ liệu truyền tin nhắn” trên trang 136)

### Luồng dữ liệu thông qua cơ sở dữ liệu

Trong cơ sở dữ liệu, quy trình ghi vào cơ sở dữ liệu sẽ mã hóa dữ liệu và quy trình đọc từ cơ sở dữ liệu sẽ giải mã dữ liệu đó.  Có thể chỉ có một quy trình duy nhất truy cập vào cơ sở dữ liệu, trong trường hợp đó người đọc chỉ đơn giản là phiên bản mới hơn của cùng một quy trình—trong trường hợp đó bạn có thể nghĩ đến việc lưu trữ thứ gì đó trong cơ sở dữ liệu như *gửi tin nhắn đến chính bạn trong tương lai*.

Khả năng tương thích ngược rõ ràng là cần thiết ở đây; nếu không thì bản thân tương lai của bạn sẽ không thể giải mã được những gì bạn đã viết trước đó.

Nói chung, việc một số quy trình khác nhau truy cập cơ sở dữ liệu cùng một lúc là điều bình thường. Các quy trình đó có thể là một số ứng dụng hoặc dịch vụ khác nhau hoặc có thể đơn giản là một số phiên bản của cùng một dịch vụ (chạy song song để có khả năng mở rộng hoặc khả năng chịu lỗi).  Dù bằng cách nào, trong môi trường mà ứng dụng đang thay đổi, có khả năng một số quy trình truy cập cơ sở dữ liệu sẽ chạy mã mới hơn và một số quy trình sẽ chạy mã cũ hơn—ví dụ: vì một phiên bản mới hiện đang được triển khai trong bản nâng cấp luân phiên nên một số phiên bản đã được cập nhật trong khi những phiên bản khác thì chưa.

Điều này có nghĩa là một giá trị trong cơ sở dữ liệu có thể được ghi bằng phiên bản mã  *mới hơn* và sau đó được đọc bằng phiên bản mã  *cũ hơn* vẫn đang chạy. Vì vậy, khả năng tương thích về phía trước cũng thường được yêu cầu đối với cơ sở dữ liệu.

Tuy nhiên, có một trở ngại bổ sung. Giả sử bạn thêm một trường vào lược đồ bản ghi và mã mới hơn sẽ ghi giá trị cho trường mới đó vào cơ sở dữ liệu. Sau đó, một phiên bản mã cũ hơn (chưa biết về trường mới) sẽ đọc bản ghi, cập nhật và ghi lại.  Trong tình huống này, hành vi mong muốn thường là mã cũ giữ nguyên trường mới, ngay cả khi nó không thể được giải thích.

Các định dạng mã hóa được thảo luận trước đây hỗ trợ việc bảo toàn các trường không xác định, nhưng đôi khi bạn cần cẩn thận ở cấp độ ứng dụng, như minh họa trong Hình 4-7.  Ví dụ: nếu bạn giải mã một giá trị cơ sở dữ liệu thành các đối tượng mô hình trong ứng dụng và sau đó mã hóa lại các đối tượng mô hình đó thì trường không xác định có thể bị mất trong quá trình dịch thuật đó.  Giải quyết vấn đề này không khó;  bạn chỉ cần nhận thức được nó.

**Modes of Dataflow** **|** **129**

![Hình](/img/p152-37.jpg)

*Hình 4-7. Khi phiên bản cũ hơn của ứng dụng cập nhật dữ liệu được ghi trước đó* *bởi phiên bản mới hơn của ứng dụng, dữ liệu có thể bị mất nếu bạn không cẩn* *thận.*

**Các giá trị khác nhau được viết vào những thời điểm khác nhau** Cơ sở dữ liệu thường cho phép mọi giá trị được cập nhật bất kỳ lúc nào.  Điều này có nghĩa là trong một cơ sở dữ liệu, bạn có thể có một số giá trị được viết cách đây 5 mili giây và một số giá trị được viết cách đây 5 năm.

Khi bạn triển khai phiên bản mới của ứng dụng (ít nhất là của ứng dụng phía máy chủ), bạn có thể thay thế hoàn toàn phiên bản cũ bằng phiên bản mới trong vòng vài phút. Điều này cũng không đúng với nội dung cơ sở dữ liệu: dữ liệu cách đây 5 năm sẽ vẫn ở đó, ở dạng mã hóa ban đầu, trừ khi bạn đã viết lại nó một cách rõ ràng kể từ đó. Quan sát này đôi khi được tóm tắt là *mã dữ liệu tồn tại lâu hơn*.

Việc viết lại (*di chuyển*) dữ liệu sang một lược đồ mới chắc chắn là có thể, nhưng đó là một việc tốn kém khi thực hiện trên một tập dữ liệu lớn, vì vậy hầu hết các cơ sở dữ liệu đều tránh làm điều đó nếu có thể. Hầu hết các cơ sở dữ liệu quan hệ cho phép thay đổi lược đồ đơn giản, chẳng hạn như thêm một cột mới với giá trị mặc định `null` mà không cần ghi lại dữ liệu hiện có.v Khi một hàng cũ được đọc, cơ sở dữ liệu sẽ điền vào `null`s bất kỳ cột nào bị thiếu trong dữ liệu được mã hóa trên đĩa. Cơ sở dữ liệu tài liệu của LinkedIn Espresso sử dụng Avro để lưu trữ, cho phép nó sử dụng các quy tắc tiến hóa lược đồ của Avro \[23\].

v. Except for MySQL, which often rewrites an entire table even though it is not strictly necessary, as men‐ tioned in “Schema flexibility in the document model” on page 39.

Do đó, quá trình phát triển lược đồ cho phép toàn bộ cơ sở dữ liệu xuất hiện như thể nó được mã hóa bằng một lược đồ duy nhất, mặc dù bộ lưu trữ cơ bản có thể chứa các bản ghi được mã hóa bằng nhiều phiên bản lịch sử khác nhau của lược đồ.

### Bộ nhớ lưu trữ

Có lẽ thỉnh thoảng bạn chụp nhanh cơ sở dữ liệu của mình, chẳng hạn như cho mục đích sao lưu hoặc để tải vào kho dữ liệu (xem “Kho dữ liệu” trên trang 91). Trong trường hợp này, kết xuất dữ liệu thường sẽ được mã hóa bằng lược đồ mới nhất, ngay cả khi mã hóa ban đầu trong cơ sở dữ liệu nguồn chứa hỗn hợp các phiên bản lược đồ từ các thời đại khác nhau. Vì dù sao bạn cũng đang sao chép dữ liệu nên bạn cũng có thể mã hóa bản sao dữ liệu một cách nhất quán.

Vì kết xuất dữ liệu được ghi trong một lần và sau đó không thể thay đổi, các định dạng như tệp chứa đối tượng Avro rất phù hợp. Đây cũng là cơ hội tốt để mã hóa dữ liệu theo định dạng hướng theo cột thân thiện với phân tích, chẳng hạn như Parquet (xem “Nén cột” trên trang 97).

In Chương 10 chúng ta sẽ nói nhiều hơn về việc sử dụng dữ liệu trong lưu trữorage.

### Luồng dữ liệu thông qua dịch vụ: REST và RPC

Khi bạn có các quy trình cần liên lạc qua mạng, có một số cách khác nhau để sắp xếp việc liên lạc đó. Cách sắp xếp phổ biến nhất là có hai vai trò:  *máy khách* và  *máy* *chủ*.  Các máy chủ hiển thị API qua mạng và máy khách có thể kết nối với máy chủ để đưa ra yêu cầu đối với API đó.  API do máy chủ hiển thị được gọi là *dịch vụ*.

Web hoạt động theo cách này: máy khách (trình duyệt web) đưa ra yêu cầu đến máy chủ web, đưa ra `GET` yêu cầu tải xuống HTML, CSS, JavaScript, hình ảnh, v.v. và đưa ra `POST` yêu cầu gửi dữ liệu đến máy chủ. API bao gồm một bộ giao thức và định dạng dữ liệu được tiêu chuẩn hóa (HTTP, URL, SSL/TLS, HTML, v.v.). Vì trình duyệt web, máy chủ web và tác giả trang web hầu hết đều đồng ý về các tiêu chuẩn này nên bạn có thể sử dụng bất kỳ trình duyệt web nào để truy cập bất kỳ trang web nào (ít nhất là về mặt lý thuyết!). Trình duyệt web không phải là loại máy khách duy nhất. Ví dụ: một ứng dụng gốc chạy trên thiết bị di động hoặc máy tính để bàn cũng có thể thực hiện các yêu cầu mạng tới máy chủ và ứng dụng JavaScript phía máy khách chạy bên trong trình duyệt web có thể sử dụng XMLHttpRequest để trở thành máy khách HTTP (kỹ thuật này được gọi là *Ajax* \[30\]). Trong trường hợp này, phản hồi của máy chủ thường không phải là HTML để hiển thị cho con người mà là dữ liệu ở dạng mã hóa thuận tiện cho việc xử lý thêm bằng mã ứng dụng phía máy khách (chẳng hạn như JSON). Mặc dù HTTP có thể được sử dụng làm giao thức truyền tải, nhưng API được triển khai ở trên cùng là dành riêng cho ứng dụng và máy khách cũng như máy chủ cần phải thống nhất về các chi tiết của API đó.

**Modes of Dataflow** **|** **131**

Hơn nữa, bản thân máy chủ có thể là máy khách của một dịch vụ khác (ví dụ: máy chủ ứng dụng web thông thường đóng vai trò là máy khách của cơ sở dữ liệu). Cách tiếp cận này thường được sử dụng để phân tách một ứng dụng lớn thành các dịch vụ nhỏ hơn theo lĩnh vực chức năng, chẳng hạn như dịch vụ này đưa ra yêu cầu cho dịch vụ khác khi nó yêu cầu một số chức năng hoặc dữ liệu từ dịch vụ kia. Cách xây dựng ứng dụng này theo truyền thống được gọi là *kiến trúc hướng dịch vụ* (SOA), gần đây đã được cải tiến và đổi tên thành  *kiến trúc microservices* \[31, 32\].

Ở một khía cạnh nào đó, các dịch vụ cũng tương tự như cơ sở dữ liệu: chúng thường cho phép khách hàng gửi và truy vấn dữ liệu. Tuy nhiên, trong khi cơ sở dữ liệu cho phép truy vấn tùy ý bằng cách sử dụng ngôn ngữ truy vấn mà chúng ta đã thảo luận trong Chương 2, thì các dịch vụ lại hiển thị API dành riêng cho ứng dụng chỉ cho phép đầu vào và đầu ra được xác định trước bởi logic nghiệp vụ (mã ứng dụng) của dịch vụ \[33\].  Hạn chế này cung cấp một mức độ đóng gói: các dịch vụ có thể áp đặt các hạn chế chi tiết đối với những gì khách hàng có thể và không thể làm. Mục tiêu thiết kế chính của kiến trúc hướng dịch vụ/vi dịch vụ là làm cho ứng dụng dễ thay đổi và bảo trì hơn bằng cách làm cho các dịch vụ có thể triển khai và phát triển độc lập. Ví dụ: mỗi dịch vụ phải do một nhóm sở hữu và nhóm đó có thể phát hành các phiên bản dịch vụ mới thường xuyên mà không cần phải phối hợp với các nhóm khác. Nói cách khác, chúng ta nên mong đợi các phiên bản cũ và mới của máy chủ và máy khách sẽ chạy cùng lúc và do đó mã hóa dữ liệu được máy chủ và máy khách sử dụng phải tương thích giữa các phiên bản của API dịch vụ—chính xác là những gì chúng ta đã nói đến trong chương này.

### Dịch vụ web

Khi HTTP được sử dụng làm giao thức cơ bản để giao tiếp với dịch vụ, nó được gọi là *dịch vụ web*. Đây có lẽ là một cách gọi sai nhẹ, bởi vì các dịch vụ web không chỉ được sử dụng trên web mà còn được sử dụng trong một số bối cảnh khác nhau. Ví dụ:

1. Ứng dụng khách chạy trên thiết bị của người dùng (ví dụ: ứng dụng gốc trên thiết bị di động hoặc ứng dụng web JavaScript sử dụng Ajax) đưa ra yêu cầu tới dịch vụ qua HTTP. Những yêu cầu này thường được gửi qua internet công cộng.
2. Một dịch vụ đưa ra yêu cầu đến một dịch vụ khác thuộc sở hữu của cùng một tổ chức, thường nằm trong cùng một trung tâm dữ liệu, như một phần của kiến trúc hướng dịch vụ/vi dịch vụ.  (Phần mềm hỗ trợ loại trường hợp sử dụng này đôi khi được gọi là *phần mềm trung gian*.)
3. Một dịch vụ đưa ra yêu cầu tới một dịch vụ thuộc sở hữu của một tổ chức khác, thường là qua internet. Điều này được sử dụng để trao đổi dữ liệu giữa các hệ thống phụ trợ của các tổ chức khác nhau.  Danh mục này bao gồm các API công khai được cung cấp bởi các dịch vụ trực tuyến, chẳng hạn như hệ thống xử lý thẻ tín dụng hoặc OAuth để chia sẻ quyền truy cập vào dữ liệu người dùng.

Có hai cách tiếp cận phổ biến đối với các dịch vụ web: *REST* và *SOAP*. Chúng gần như hoàn toàn trái ngược nhau về mặt triết học và thường là chủ đề tranh luận sôi nổi giữa những người ủng hộ chúng.vi REST không phải là một giao thức mà là một triết lý thiết kế được xây dựng dựa trên các nguyên tắc của HTTP \[34, 35\].  Nó nhấn mạnh các định dạng dữ liệu đơn giản, sử dụng URL để xác định tài nguyên và sử dụng các tính năng HTTP để kiểm soát bộ đệm, xác thực và đàm phán loại nội dung.  REST đã trở nên phổ biến so với SOAP, ít nhất là trong bối cảnh tích hợp dịch vụ giữa các tổ chức \[36\] và thường được liên kết với các vi dịch vụ \[31\].  API được thiết kế theo nguyên tắc của REST được gọi là *RESTful*.

Ngược lại, SOAP là giao thức dựa trên XML để thực hiện các yêu cầu API mạng.vii Mặc dù nó được sử dụng phổ biến nhất qua HTTP nhưng nó nhằm mục đích độc lập với HTTP và tránh sử dụng hầu hết các tính năng HTTP. Thay vào đó, nó đi kèm với vô số tiêu chuẩn liên quan rộng lớn và phức tạp (*khung dịch vụ web*, được gọi là *WS-\**) bổ sung thêm nhiều tính năng khác nhau \[37\].

API của dịch vụ web SOAP được mô tả bằng ngôn ngữ dựa trên XML được gọi là Ngôn ngữ mô tả dịch vụ web hoặc WSDL.  WSDL cho phép tạo mã để máy khách có thể truy cập dịch vụ từ xa bằng cách sử dụng các lớp cục bộ và lệnh gọi phương thức (được mã hóa thành thông báo XML và được khung giải mã lại). Điều này hữu ích trong các ngôn ngữ lập trình kiểu tĩnh, nhưng ít hữu ích hơn trong các ngôn ngữ lập trình kiểu động (xem “Tạo mã và ngôn ngữ kiểu động” trên trang 127).

Vì WSDL không được thiết kế để con người có thể đọc được và vì các thông báo SOAP thường quá phức tạp để xây dựng thủ công nên người dùng SOAP phụ thuộc rất nhiều vào sự hỗ trợ của công cụ, tạo mã và IDE \[38\].  Đối với người dùng ngôn ngữ lập trình không được nhà cung cấp SOAP hỗ trợ, việc tích hợp với các dịch vụ SOAP là rất khó khăn. Mặc dù SOAP và các phần mở rộng khác nhau của nó có vẻ đã được tiêu chuẩn hóa, khả năng tương tác giữa việc triển khai của các nhà cung cấp khác nhau thường gây ra vấn đề \[39\].  Vì tất cả những lý do này, mặc dù SOAP vẫn được sử dụng ở nhiều doanh nghiệp lớn nhưng nó đã không còn được ưa chuộng ở hầu hết các công ty nhỏ hơn. API RESTful có xu hướng ưu tiên các cách tiếp cận đơn giản hơn, thường liên quan đến việc tạo ít mã hơn và sử dụng công cụ tự động hơn.  Định dạng định nghĩa như OpenAPI, còn được gọi là Swagger \[40\], có thể được sử dụng để mô tả các API RESTful và tạo tài liệu.

vi. Even within each camp there are plenty of arguments. For example, HATEOAS (*hypermedia as the engine* *of application state*), often provokes discussions \[35\].

vii. Despite the similarity of acronyms, SOAP is not a requirement for SOA. SOAP is a particular technology, whereas SOA is a general approach to building systems.

**Modes of Dataflow** **|** **133**

### Các vấn đề với lệnh gọi thủ tục từ xa (RPC)

Các dịch vụ web chỉ đơn thuần là phiên bản mới nhất của một loạt công nghệ dài để thực hiện các yêu cầu API qua mạng, nhiều dịch vụ trong số đó đã nhận được rất nhiều sự cường điệu nhưng lại gặp phải những vấn đề nghiêm trọng.  Enterprise JavaBeans (EJB) và Lệnh gọi phương thức từ xa (RMI) của Java được giới hạn ở Java.  Mô hình đối tượng thành phần phân tán (DCOM) được giới hạn ở các nền tảng của Microsoft.  Kiến trúc môi giới yêu cầu đối tượng chung (CORBA) quá phức tạp và không cung cấp khả năng tương thích ngược hoặc xuôi \[41\].

Tất cả những điều này đều dựa trên ý tưởng về *cuộc gọi thủ tục từ xa* (RPC), đã có từ những năm 1970 \[42\]. Mô hình RPC cố gắng thực hiện yêu cầu tới dịch vụ mạng từ xa trông giống như việc gọi một hàm hoặc phương thức bằng ngôn ngữ lập trình của bạn, trong cùng một quy trình (sự trừu tượng hóa này được gọi là  *tính minh bạch của* *vị trí*). Mặc dù ban đầu RPC có vẻ thuận tiện nhưng cách tiếp cận này về cơ bản lại có sai sót \[43, 44\]. Yêu cầu mạng rất khác với lệnh gọi hàm cục bộ:

- Lệnh gọi hàm cục bộ có thể dự đoán được và thành công hay thất bại, chỉ tùy thuộc vào các tham số nằm trong tầm kiểm soát của bạn. Yêu cầu mạng là không thể đoán trước: yêu cầu hoặc phản hồi có thể bị mất do sự cố mạng hoặc máy từ xa có thể bị chậm hoặc không khả dụng và những sự cố như vậy hoàn toàn nằm ngoài tầm kiểm soát của bạn.  Các sự cố mạng là phổ biến, vì vậy bạn phải lường trước chúng, chẳng hạn như bằng cách thử lại một yêu cầu không thành công.
- Lệnh gọi hàm cục bộ trả về một kết quả hoặc ném ra một ngoại lệ hoặc không bao giờ trả về (vì nó đi vào một vòng lặp vô hạn hoặc quá trình gặp sự cố). Yêu cầu mạng có thể có một kết quả khác: yêu cầu đó có thể trả về mà không có kết quả do *hết thời gian* *chờ*. Trong trường hợp đó, bạn chỉ đơn giản là không biết chuyện gì đã xảy ra: nếu bạn không nhận được phản hồi từ dịch vụ từ xa, bạn không có cách nào để biết liệu yêu cầu có được thực hiện hay không. (Chúng ta sẽ thảo luận vấn đề này chi tiết hơn ở Chương 8.)
- Nếu bạn thử lại một yêu cầu mạng không thành công, có thể xảy ra trường hợp các yêu cầu đó thực sự được chấp nhận và chỉ có phản hồi bị mất.  Trong trường hợp đó, việc thử lại sẽ khiến hành động được thực hiện nhiều lần, trừ khi bạn xây dựng cơ chế loại bỏ trùng lặp (*idempotence*) vào giao thức.  Các cuộc gọi hàm cục bộ không gặp phải vấn đề này. (Chúng ta thảo luận về đẳng thức chi tiết hơn trong Chương 11.)
- Mỗi lần bạn gọi một hàm cục bộ, thông thường bạn sẽ mất khoảng thời gian như nhau để thực thi.  Yêu cầu mạng chậm hơn nhiều so với lệnh gọi hàm và độ trễ của nó cũng rất khác nhau: vào những thời điểm thuận lợi, yêu cầu này có thể hoàn thành trong chưa đầy một phần nghìn giây nhưng khi mạng bị tắc nghẽn hoặc dịch vụ từ xa bị quá tải, có thể mất nhiều giây để thực hiện chính xác điều tương tự.
- Khi bạn gọi một hàm cục bộ, bạn có thể chuyển các tham chiếu (con trỏ) của hàm đó tới các đối tượng trong bộ nhớ cục bộ một cách hiệu quả. Khi bạn thực hiện một yêu cầu mạng, tất cả các tham số đó cần được mã hóa thành một chuỗi byte có thể được gửi qua mạng. Sẽ không sao nếu các tham số là nguyên thủy như số hoặc chuỗi, nhưng sẽ nhanh chóng trở thành vấn đề với các đối tượng lớn hơn.
- Máy khách và dịch vụ có thể được triển khai bằng các ngôn ngữ lập trình khác nhau, do đó khung RPC phải dịch các kiểu dữ liệu từ ngôn ngữ này sang ngôn ngữ khác.  Điều này có thể trở nên tồi tệ, vì không phải tất cả các ngôn ngữ đều có cùng loại— ví dụ: hãy nhớ lại các vấn đề của JavaScript với các số lớn hơn 253 (xem “Biến thể JSON, XML và nhị phân” trên trang 114). Vấn đề này không tồn tại trong một quy trình duy nhất được viết bằng một ngôn ngữ.

Tất cả những yếu tố này có nghĩa là không có ích gì khi cố gắng làm cho một dịch vụ từ xa trông quá giống một đối tượng cục bộ trong ngôn ngữ lập trình của bạn, bởi vì về cơ bản nó là một thứ khác. Một phần sức hấp dẫn của REST là nó không cố gắng che giấu sự thật rằng đó là một giao thức mạng (mặc dù điều này dường như không ngăn cản mọi người xây dựng các thư viện RPC trên REST).

**Định hướng hiện tại cho RPC** Bất chấp tất cả những vấn đề này, RPC vẫn không biến mất.  Nhiều khung RPC khác nhau đã được xây dựng dựa trên tất cả các mã hóa được đề cập trong chương này: ví dụ: Thrift và Avro đi kèm với hỗ trợ RPC, gRPC là một triển khai RPC sử dụng Bộ đệm giao thức, Finagle cũng sử dụng Thrift và Rest.li sử dụng JSON qua HTTP.

Thế hệ khung RPC mới này rõ ràng hơn về thực tế là yêu cầu từ xa khác với lệnh gọi hàm cục bộ.  Ví dụ: Finagle và Rest.li sử dụng *tương lai* (*lời hứa*) để gói gọn các hành động không đồng bộ có thể thất bại.  Tương lai cũng đơn giản hóa các tình huống trong đó bạn cần thực hiện song song các yêu cầu tới nhiều dịch vụ và kết hợp kết quả của chúng \[45\].  gRPC hỗ trợ  *luồng*, trong đó cuộc gọi không chỉ bao gồm một yêu cầu và một phản hồi mà còn bao gồm một loạt yêu cầu và phản hồi theo thời gian \[46\].

Một số khung này cũng cung cấp *khám phá dịch vụ*—nghĩa là cho phép khách hàng tìm ra địa chỉ IP và số cổng nào có thể tìm thấy một dịch vụ cụ thể. Chúng ta sẽ quay lại chủ đề này trong “Định tuyến yêu cầu” ở trang 214.

Các giao thức RPC tùy chỉnh có định dạng mã hóa nhị phân có thể đạt được hiệu suất tốt hơn so với những thứ chung chung như JSON trên REST.  Tuy nhiên, RESTful API có những ưu điểm đáng kể khác: phù hợp cho việc thử nghiệm và gỡ lỗi (bạn có thể chỉ cần đưa ra yêu cầu bằng cách sử dụng trình duyệt web hoặc công cụ dòng lệnh `curl` mà không cần tạo mã hoặc cài đặt phần mềm), nó được hỗ trợ bởi tất cả các ngôn ngữ và nền tảng lập trình chính thống và có sẵn một hệ sinh thái công cụ rộng lớn (máy chủ, bộ đệm, bộ cân bằng tải, proxy, tường lửa, công cụ giám sát, gỡ lỗi, công cụ kiểm tra, v.v.).

**Modes of Dataflow** **|** **135**

Vì những lý do này, REST dường như là phong cách chiếm ưu thế cho các API công khai. Trọng tâm chính của khung RPC là các yêu cầu giữa các dịch vụ thuộc sở hữu của cùng một tổ chức, thường là trong cùng một trung tâm dữ liệu.

**Mã hóa và phát triển dữ liệu cho RPC** Để có khả năng phát triển, điều quan trọng là máy khách và máy chủ RPC có thể được thay đổi và triển khai độc lập. So với dữ liệu truyền qua cơ sở dữ liệu (như được mô tả trong phần trước), chúng ta có thể đưa ra một giả định đơn giản hóa trong trường hợp luồng dữ liệu thông qua các dịch vụ: thật hợp lý khi giả định rằng tất cả các máy chủ sẽ được cập nhật trước và tất cả các máy khách sẽ được cập nhật sau. Do đó, bạn chỉ cần khả năng tương thích ngược đối với các yêu cầu và khả năng tương thích về phía trước đối với các phản hồi. Các thuộc tính tương thích ngược và xuôi của lược đồ RPC được kế thừa từ bất kỳ mã hóa nào mà nó sử dụng:

- Tiết kiệm, gRPC (Bộ đệm giao thức) và Avro RPC có thể được phát triển theo các quy tắc tương thích của định dạng mã hóa tương ứng.
- Trong SOAP, các yêu cầu và phản hồi được chỉ định bằng các lược đồ XML. Những điều này có thể được phát triển, nhưng có một số cạm bẫy tinh vi \[47\].
- API RESTful thường sử dụng JSON nhất (không có lược đồ được chỉ định chính thức) cho các phản hồi và các tham số yêu cầu được mã hóa/mã hóa biểu mẫu JSON hoặc URI cho các yêu cầu. Việc thêm tham số yêu cầu tùy chọn và thêm trường mới vào đối tượng phản hồi thường được coi là những thay đổi nhằm duy trì khả năng tương thích. Khả năng tương thích dịch vụ trở nên khó khăn hơn do thực tế là RPC thường được sử dụng để liên lạc giữa các tổ chức, do đó nhà cung cấp dịch vụ thường không có quyền kiểm soát đối với khách hàng của mình và không thể buộc họ nâng cấp. Vì vậy, khả năng tương thích cần được duy trì trong thời gian dài, có thể là vô thời hạn. Nếu cần phải có một thay đổi làm ảnh hưởng đến khả năng tương thích, thì nhà cung cấp dịch vụ thường duy trì nhiều phiên bản API dịch vụ cạnh nhau.

Không có thỏa thuận nào về cách hoạt động của phiên bản API (tức là cách khách hàng có thể chỉ ra phiên bản API nào họ muốn sử dụng \[48\]). Đối với API RESTful, các phương pháp phổ biến là sử dụng số phiên bản trong URL hoặc trong tiêu đề HTTP `Accept`. Đối với các dịch vụ sử dụng khóa API để xác định một máy khách cụ thể, một tùy chọn khác là lưu trữ phiên bản API được yêu cầu của máy khách trên máy chủ và cho phép lựa chọn phiên bản này được cập nhật thông qua giao diện quản trị riêng \[49\].

### Luồng dữ liệu truyền tin nhắn

Chúng tôi đã xem xét các cách khác nhau để truyền dữ liệu được mã hóa từ quy trình này sang quy trình khác. Cho đến nay, chúng ta đã thảo luận về REST và RPC (trong đó một quy trình gửi yêu cầu qua mạng đến một quy trình khác và mong đợi phản hồi nhanh nhất có thể), và cơ sở dữ liệu (trong đó một quy trình ghi dữ liệu được mã hóa và một quy trình khác sẽ đọc lại dữ liệu đó trong tương lai).

Trong phần cuối cùng này, chúng ta sẽ xem xét ngắn gọn  *các hệ thống truyền tin* *nhắn không đồng bộ*, nằm ở đâu đó giữa RPC và cơ sở dữ liệu. Chúng tương tự như RPC ở chỗ yêu cầu của khách hàng (thường được gọi là  *thông báo*) được gửi đến một quy trình khác với độ trễ thấp. Chúng tương tự như cơ sở dữ liệu ở chỗ tin nhắn không được gửi qua kết nối mạng trực tiếp mà đi qua một trung gian được gọi là *môi* *giới tin nhắn* (còn được gọi là  *hàng đợi tin nhắn* hoặc *phần mềm trung gian hướng* *tin nhắn*), nơi lưu trữ tin nhắn tạm thời.

Việc sử dụng trình trung chuyển tin nhắn có một số lợi thế so với RPC trực tiếp:

- Nó có thể hoạt động như một bộ đệm nếu người nhận không sẵn sàng hoặc bị quá tải và do đó cải thiện độ tin cậy của hệ thống.
- Nó có thể tự động gửi lại tin nhắn đến một quy trình đã bị lỗi và do đó ngăn chặn việc tin nhắn bị mất.
- Nó tránh việc người gửi cần biết địa chỉ IP và số cổng của người nhận (điều này đặc biệt hữu ích trong việc triển khai đám mây nơi các máy ảo thường đến và đi).
- Nó cho phép một tin nhắn được gửi đến nhiều người nhận.
- Nó tách biệt người gửi khỏi người nhận một cách hợp lý (người gửi chỉ xuất bản tin nhắn và không quan tâm ai sẽ sử dụng chúng).

Tuy nhiên, điểm khác biệt so với RPC là giao tiếp truyền tin nhắn thường là một chiều: người gửi thường không mong đợi nhận được phản hồi cho tin nhắn của mình. Một tiến trình có thể gửi phản hồi nhưng việc này thường được thực hiện trên một kênh riêng biệt.  Kiểu giao tiếp này  *không đồng bộ*: người gửi không đợi tin nhắn được gửi mà chỉ gửi nó và sau đó quên nó đi.

**Người môi giới tin nhắn** Trước đây, bối cảnh của các nhà môi giới tin nhắn bị chi phối bởi phần mềm doanh nghiệp thương mại của các công ty như TIBCO, IBM WebSphere và webMethods. Gần đây, các triển khai nguồn mở như RabbitMQ, ActiveMQ, Hor-netQ, NATS và Apache Kafka đã trở nên phổ biến.  Chúng ta sẽ so sánh chúng chi tiết hơn ở Chương 11.

Ngữ nghĩa phân phối chi tiết khác nhau tùy theo cách triển khai và cấu hình, nhưng nói chung, trình trung chuyển tin nhắn được sử dụng như sau: một quy trình sẽ gửi tin nhắn đến  *hàng đợi* hoặc *chủ đề* có tên và trình trung chuyển đảm bảo rằng tin nhắn được gửi đến một hoặc nhiều *người tiêu dùng* hoặc *người đăng ký* đối với hàng đợi hoặc chủ đề đó. Có thể có nhiều nhà sản xuất và nhiều người tiêu dùng về cùng một chủ đề.

**Modes of Dataflow** **|** **137**

Một chủ đề chỉ cung cấp luồng dữ liệu một chiều.  Tuy nhiên, bản thân người tiêu dùng có thể xuất bản các tin nhắn đến một chủ đề khác (vì vậy bạn có thể xâu chuỗi chúng lại với nhau, như chúng ta sẽ thấy trong Chương 11) hoặc đến hàng đợi trả lời được người gửi tin nhắn gốc sử dụng (cho phép luồng dữ liệu yêu cầu/phản hồi, tương tự như RPC). Trình xử lý tin nhắn thường không thực thi bất kỳ mô hình dữ liệu cụ thể nào—tin nhắn chỉ là một chuỗi byte với một số siêu dữ liệu, vì vậy bạn có thể sử dụng bất kỳ định dạng mã hóa nào. Nếu mã hóa tương thích ngược và xuôi, bạn sẽ có sự linh hoạt cao nhất để thay đổi nhà xuất bản và người tiêu dùng một cách độc lập cũng như triển khai chúng theo bất kỳ thứ tự nào. Nếu người tiêu dùng xuất bản lại tin nhắn sang chủ đề khác, bạn có thể cần phải cẩn thận để bảo toàn các trường không xác định, để ngăn chặn sự cố được mô tả trước đó trong bối cảnh cơ sở dữ liệu (Hình 4-7).

### Khung tác nhân phân tán

*Mô hình tác nhân* là mô hình lập trình cho hoạt động đồng thời trong một quy trình duy nhất. Thay vì xử lý trực tiếp các luồng (và các vấn đề liên quan đến điều kiện chủng tộc, khóa và bế tắc), logic được gói gọn trong *các tác nhân*. Mỗi tác nhân thường đại diện cho một khách hàng hoặc thực thể, nó có thể có một số trạng thái cục bộ (không được chia sẻ với bất kỳ tác nhân nào khác) và nó giao tiếp với các tác nhân khác bằng cách gửi và nhận các tin nhắn không đồng bộ.  Việc gửi tin nhắn không được đảm bảo: trong một số trường hợp lỗi nhất định, tin nhắn sẽ bị mất.  Vì mỗi tác nhân chỉ xử lý một tin nhắn tại một thời điểm nên không cần phải lo lắng về các luồng và mỗi tác nhân có thể được lên lịch độc lập theo khung.

Trong *khung diễn viên phân tán*, mô hình lập trình này được sử dụng để mở rộng ứng dụng trên nhiều nút. Cơ chế truyền tin nhắn giống nhau được sử dụng, bất kể người gửi và người nhận ở trên cùng một nút hay các nút khác nhau. Nếu chúng nằm trên các nút khác nhau, tin nhắn sẽ được mã hóa rõ ràng thành chuỗi byte, được gửi qua mạng và được giải mã ở phía bên kia.

Tính minh bạch của vị trí hoạt động tốt hơn trong mô hình tác nhân so với trong RPC, vì mô hình tác nhân đã giả định rằng các thông báo có thể bị mất, ngay cả trong một quy trình. Mặc dù độ trễ qua mạng có thể cao hơn so với trong cùng một quy trình, nhưng ít có sự không khớp cơ bản giữa giao tiếp cục bộ và từ xa khi sử dụng mô hình tác nhân.

Khung tác nhân phân tán về cơ bản tích hợp trình môi giới tin nhắn và mô hình lập trình tác nhân vào một khung duy nhất. Tuy nhiên, nếu bạn muốn thực hiện nâng cấp luân phiên ứng dụng dựa trên tác nhân của mình, bạn vẫn phải lo lắng về khả năng tương thích tiến và lùi vì các thông báo có thể được gửi từ nút chạy phiên bản mới đến nút chạy phiên bản cũ và ngược lại.

Ba khung tác nhân phân tán phổ biến xử lý mã hóa tin nhắn như sau:

- *Akka* theo mặc định sử dụng tính năng tuần tự hóa tích hợp sẵn của Java, tính năng này không cung cấp khả năng tương thích tiến hoặc lùi. Tuy nhiên, bạn có thể thay thế nó bằng thứ gì đó như Bộ đệm giao thức và do đó có khả năng thực hiện các nâng cấp luân phiên \[50\].
- *Orleans* theo mặc định sử dụng định dạng mã hóa dữ liệu tùy chỉnh không hỗ trợ triển khai nâng cấp luân phiên;  để triển khai phiên bản mới của ứng dụng, bạn cần thiết lập một cụm mới, di chuyển lưu lượng truy cập từ cụm cũ sang cụm mới và tắt cụm cũ \[51, 52\]. Giống như Akka, bạn có thể sử dụng các plug-in tuần tự hóa tùy chỉnh.
- Trong *Erlang OTP* thật khó để thực hiện các thay đổi đối với lược đồ bản ghi (mặc dù hệ thống có nhiều tính năng được thiết kế để có tính sẵn sàng cao); có thể nâng cấp cuộn nhưng cần phải lên kế hoạch cẩn thận \[53\].  Kiểu dữ liệu `maps` thử nghiệm mới (cấu trúc giống JSON, được giới thiệu trong Erlang R17 năm 2014) có thể giúp việc này trở nên dễ dàng hơn trong tương lai \[54\].

## Tóm tắt

Trong chương này chúng ta đã xem xét một số cách chuyển cấu trúc dữ liệu thành byte trên mạng hoặc byte trên đĩa. Chúng tôi đã thấy chi tiết của các mã hóa này không chỉ ảnh hưởng đến hiệu quả của chúng mà quan trọng hơn là kiến trúc của ứng dụng và các tùy chọn triển khai chúng của bạn.

Đặc biệt, nhiều dịch vụ cần hỗ trợ nâng cấp luân phiên, trong đó phiên bản mới của dịch vụ được triển khai dần dần cho một vài nút cùng một lúc, thay vì triển khai đồng thời cho tất cả các nút. Nâng cấp luân phiên cho phép phát hành các phiên bản mới của dịch vụ mà không có thời gian ngừng hoạt động (do đó khuyến khích phát hành nhỏ thường xuyên thay vì phát hành lớn hiếm hoi) và giúp việc triển khai ít rủi ro hơn (cho phép phát hiện và khôi phục các bản phát hành bị lỗi trước khi chúng ảnh hưởng đến một số lượng lớn người dùng). Những thuộc tính này cực kỳ có lợi cho *khả năng phát triển*, sự dễ dàng thực hiện các thay đổi đối với ứng dụng. Trong quá trình nâng cấp liên tục hoặc vì nhiều lý do khác, chúng tôi phải giả định rằng các nút khác nhau đang chạy các phiên bản mã ứng dụng khác nhau của chúng tôi. Vì vậy, điều quan trọng là tất cả dữ liệu chạy quanh hệ thống phải được mã hóa theo cách cung cấp khả năng tương thích ngược (mã mới có thể đọc dữ liệu cũ) và khả năng tương thích xuôi (mã cũ có thể đọc dữ liệu mới).

Chúng tôi đã thảo luận về một số định dạng mã hóa dữ liệu và thuộc tính tương thích của chúng:

- Mã hóa dành riêng cho ngôn ngữ lập trình bị giới hạn ở một ngôn ngữ lập trình duy nhất và thường không cung cấp khả năng tương thích tiến và lùi.
- Các định dạng văn bản như JSON, XML và CSV rất phổ biến và khả năng tương thích của chúng phụ thuộc vào cách bạn sử dụng chúng. Họ có các ngôn ngữ lược đồ tùy chọn, đôi khi hữu ích nhưng đôi khi lại gây trở ngại. Những định dạng này phần nào mơ hồ về kiểu dữ liệu, vì vậy bạn phải cẩn thận với những thứ như số và chuỗi nhị phân.
- Các định dạng dựa trên lược đồ nhị phân như Thrift, Protocol Buffers và Avro cho phép mã hóa nhỏ gọn, hiệu quả với ngữ nghĩa tương thích xuôi và ngược được xác định rõ ràng. Các lược đồ có thể hữu ích cho việc tạo tài liệu và mã bằng các ngôn ngữ được gõ tĩnh.  Tuy nhiên, chúng có nhược điểm là dữ liệu cần được giải mã trước khi con người có thể đọc được.

Chúng tôi cũng đã thảo luận về một số chế độ của luồng dữ liệu, minh họa các tình huống khác nhau trong đó việc mã hóa dữ liệu là quan trọng:

- Cơ sở dữ liệu, trong đó quá trình ghi vào cơ sở dữ liệu mã hóa dữ liệu và quá trình đọc từ cơ sở dữ liệu sẽ giải mã nó
- API RPC và REST, trong đó máy khách mã hóa yêu cầu, máy chủ giải mã yêu cầu và mã hóa phản hồi và cuối cùng máy khách giải mã phản hồi
- Truyền tin nhắn không đồng bộ (sử dụng người môi giới tin nhắn hoặc tác nhân), trong đó các nút giao tiếp bằng cách gửi cho nhau các tin nhắn được người gửi mã hóa và người nhận giải mã

Chúng tôi có thể kết luận rằng với một chút cẩn thận, khả năng tương thích ngược/tiến và nâng cấp luân phiên là hoàn toàn có thể đạt được.  Chúc ứng dụng của bạn phát triển nhanh chóng và việc triển khai của bạn được diễn ra thường xuyên.

### References

\[1\] “Đặc tả tuần tự hóa đối tượng Java,” *docs.oracle.com*, 2010.

\[2\] “Tài liệu API Ruby 2.2.0,” *ruby-doc.org*, tháng 12 năm 2014.

\[3\] “Hướng dẫn tham khảo thư viện tiêu chuẩn Python 3.4.3,”  *docs.python.org*, tháng 2 năm 2015.

\[4\] “EsotericSoftware/kryo,” *github.com*, tháng 10 năm 2014.

\[5\] “CWE-502: Deserialization of Untrusted Data,” Common Weakness Enumeration, *cwe.mitre.org*, ngày 30 tháng 7 năm 2014.

\[6\] Steve Breen: “WebLogic, WebSphere, JBoss, Jenkins, OpenNMS và ứng dụng của bạn có điểm gì chung? Lỗ hổng này,”  *foxglovesecurity.com*, ngày 6 tháng 11 năm 2015.

\[7\] Patrick McKenzie: “Vấn đề bảo mật Rails có ý nghĩa gì đối với công ty khởi nghiệp của bạn,” *kalzu‐meus.com*, ngày 31 tháng 1 năm 2013.

\[8\] Eishay Smith: “jvm-serializers wiki,” *github.com*, tháng 11 năm 2014.

\[9\] “XML là một bản sao kém của các biểu thức S,” *c2.com* wiki.

\[10\] Matt Harris: “Snowflake: Bản cập nhật và một số thông tin rất quan trọng,” gửi email tới danh sách gửi thư của *Twitter Development Talk*, ngày 19 tháng 10 năm 2010. \[11\] Shudi (Sandy) Gao, C. M. Sperberg-McQueen và Henry S. Thompson: “Lược đồ XML 1.1,” Khuyến nghị của W3C, tháng 5 năm 2001.

\[12\] Francis Galiegue, Kris Zyp và Gary Court: “Lược đồ JSON,” IETF Internet- Draft, tháng 2 năm 2013.

\[13\] Ykov Shafranovich: “RFC 4180: Định dạng chung và loại MIME cho các tệp có giá trị được phân tách bằng dấu phẩy (CSV), tháng 10 năm 2005.

\[14\] “Đặc tả MessagePack,” *msgpack.org*.

\[15\] Mark Slee, Aditya Agarwal và Marc Kwiatkowski: “Tiết kiệm: Triển khai dịch vụ đa ngôn ngữ có thể mở rộng,” Báo cáo kỹ thuật của Facebook, tháng 4 năm 2007.

\[16\] “Hướng dẫn dành cho nhà phát triển bộ đệm giao thức,” Google, Inc., *developers.google.com*.

\[17\] Igor Anishchenko: “Tiết kiệm so với Bộ đệm giao thức so với Avro - So sánh thiên vị,” *slideshare.net*, ngày 17 tháng 9 năm 2012.

\[18\] “Ma trận các tính năng mà mỗi thư viện ngôn ngữ riêng lẻ hỗ trợ,” *wiki.apache.org*.

\[19\] Martin Kleppmann: “Sự phát triển lược đồ trong Avro, Bộ đệm giao thức và Tiết kiệm,” *martin.kleppmann.com*, ngày 5 tháng 12 năm 2012.

\[20\] “Tài liệu về Apache Avro 1.7.7,” *avro.apache.org*, Ju năm 2014.

\[21\] Doug Cut, Chad Walters, Jim Kellerman, và những người khác: “\[ĐỀ XUẤT\] Dự án con mới: Avro,” chuỗi email trên danh sách gửi thư  *hadoop-general*, *mail-archives.apache.org*, tháng 4 năm 2009.

\[22\] Tony Hoare: “Tài liệu tham khảo vô giá trị: Sai lầm tỷ đô la,” tại  *QCon London*, tháng 3 năm 2009.

\[23\] Aditya Auradkar và Tom Quiggle: “Giới thiệu Espresso—Kho lưu trữ tài liệu phân phối mới hấp dẫn của LinkedIn,” *engineering.linkedin.com*, ngày 21 tháng 1 năm 2015. \[24\] Jay Kreps: “Đưa Apache Kafka vào sử dụng: Hướng dẫn thực hành để xây dựng nền tảng dữ liệu luồng (Phần 2),” *blog.confluent.io*, ngày 25 tháng 2 năm 2015.

\[25\] Gwen Shapira: “Vấn đề quản lý lược đồ,” *radar.oreilly.com*, ngày 4 tháng 11 năm 2014.

\[26\] “Tài liệu về Apache Pig 0.14.0,” *pig.apache.org*, tháng 11 năm 2014.

\[27\] John Larmouth:  *Hoàn thành ASN.1*.  Morgan Kaufmann, 1999. ISBN: 978-0-122-33435-1

\[28\] Russell Housley, Warwick Ford, Tim Polk và David Solo: “RFC 2459: Cơ sở hạ tầng khóa công khai Internet X.509: Chứng chỉ và Hồ sơ CRL,” Nhóm làm việc Mạng IETF, Theo dõi tiêu chuẩn, tháng 1 năm 1999.

\[29\] Lev Walkin: “Câu hỏi: Khả năng mở rộng và loại bỏ trường,” *lionet.info*, ngày 21 tháng 9 năm 2010.

\[30\] Jesse James Garrett: “Ajax: Một cách tiếp cận mới đối với các ứng dụng web,” *Adapt-path.com*, ngày 18 tháng 2 năm 2005.

\[31\] Sam Newman: *Xây dựng vi dịch vụ*.  O'Reilly Media, 2015. ISBN: 978-1-491-95035-7 \[32\] Chris Richardson: “Dịch vụ vi mô: Phân tách các ứng dụng để có khả năng triển khai và mở rộng,” *infoq.com*, ngày 25 tháng 5 năm 2014.

\[33\] Pat Helland: “Dữ liệu bên ngoài so với dữ liệu bên trong,” tại *Hội nghị hai năm* *một lần lần thứ 2 về Nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2005.

\[34\] Roy Thomas Fielding: “Phong cách kiến trúc và thiết kế kiến trúc phần mềm dựa trên mạng,” Luận án tiến sĩ, Đại học California, Irvine, 2000.

\[35\] Roy Thomas Fielding: “API REST phải được điều khiển bằng siêu văn bản,” *roy.gbiv.com*, ngày 20 tháng 10 năm 2008.

\[36\] “Nghỉ ngơi trong hòa bình, SOAP,” *royal.pingdom.com*, ngày 15 tháng 10 năm 2010.

\[37\] “Tiêu chuẩn dịch vụ web tính đến quý 1 năm 2007,” *innoq.com*, tháng 2 năm 2007.

\[38\] Pete Lacey: “Chữ S tượng trưng cho sự đơn giản,” *harmful.cat-v.org*, ngày 15 tháng 11 năm 2006.

\[39\] Stefan Tilkov: “Phỏng vấn: Pete Lacey phê bình các dịch vụ web,”  *infoq.com*, ngày 12 tháng 12 năm 2006.

\[40\] “Đặc tả OpenAPI (Đặc tả tài liệu API Swagger RESTful) Phiên bản 2.0,” *swagger.io*, ngày 8 tháng 9 năm 2014.

\[41\] Michi Henning: “Sự trỗi dậy và sụp đổ của CORBA,” *Hàng đợi ACM*, tập 4, số 5, trang 28–34, tháng 6 năm 2006. doi:10.1145/1142031.1142044 \[42\] Andrew D. Birrell và Bruce Jay Nelson: “Thực hiện các cuộc gọi thủ tục từ xa,” *Giao dịch ACM trên hệ thống máy tính* (TOCS), tập 2, số 1, trang 39–59, tháng 2 năm 1984. doi:10.1145/2080.357392 \[43\] Jim Waldo, Geoff Wyant, Ann Wollrath và Sam Kendall: “Lưu ý về máy tính phân tán,” Sun Microsystems Laboratories, Inc., Báo cáo kỹ thuật TR-94-29, tháng 11 năm 1994.

\[44\] Steve Vinoski: “Tiện lợi hơn là đúng đắn,” *Điện toán Internet IEEE*, tập 12, số 4, trang 89–92, tháng 7 năm 2008. doi:10.1109/MIC.2008.75

\[45\] Marius Eriksen: “Máy chủ của bạn như một chức năng,” tại *Hội thảo lần thứ 7* *về Ngôn ngữ lập trình và Hệ điều hành* (PLOS), tháng 11 năm 2013. doi: 10.1145/2525528.2525538 \[46\] “Tài liệu chung grpc,” Google, Inc., *github.com*, tháng 2 năm 2015.

\[47\] Aditya Narayan và Irina Singh: “Thiết kế và tạo phiên bản cho các dịch vụ web tương thích,” *ibm.com*, ngày 28 tháng 3 năm 2007.

\[48\] Troy Hunt: “Phiên bản API của bạn sai, đó là lý do tại sao tôi quyết định thực hiện theo 3 cách sai khác nhau,” *troyhunt.com*, ngày 10 tháng 2 năm 2014.

\[49\] “Nâng cấp API,” Stripe, Inc., tháng 4 năm 2015.

\[50\] Jonas Bonér: “Nâng cấp trong cụm Akka,” gửi email tới danh sách gửi thư của *akka-user*, *grok‐ base.com*, ngày 28 tháng 8 năm 2013.

\[51\] Philip A. Bernstein, Sergey Bykov, Alan Geller, và những người khác: “Orleans: Các tác nhân ảo phân tán cho khả năng lập trình và khả năng mở rộng,” Báo cáo kỹ thuật nghiên cứu của Microsoft MSR-TR-2014-41, tháng 3 năm 2014.

\[52\] “Tài liệu của Microsoft Project Orleans,” Microsoft Research,  *dotnet.git‐* *hub.io*, 2015.

\[53\] David Mercer, Sean Hinde, Yinso Chen và Richard A O'Keefe: “người mới bắt đầu: Cập nhật cấu trúc dữ liệu,” chuỗi email trên danh sách gửi thư *erlang-questions*, *erlang.com*, ngày 29 tháng 10 năm 2007.

\[54\] Fred Hebert: “Phần tái bút: Bản đồ,” *learnyousomeerlang.com*, ngày 9 tháng 4 năm 2014.

