---
title: "CHAPTER 3 Lưu trữ và truy xuất"
---

# CHAPTER 3 Lưu trữ và truy xuất

*Wer Ordnung hält, ist nur zu faul zum Suchen.* *(Nếu bạn sắp xếp mọi thứ ngăn nắp, bạn sẽ quá lười để tìm kiếm.)* —Tục ngữ Đức

Ở cấp độ cơ bản nhất, cơ sở dữ liệu cần thực hiện hai việc: khi bạn cung cấp cho nó một số dữ liệu, nó sẽ lưu trữ dữ liệu đó và khi bạn hỏi lại sau, nó sẽ trả lại dữ liệu cho bạn.

Trong Chương 2, chúng ta đã thảo luận về các mô hình dữ liệu và ngôn ngữ truy vấn—tức là định dạng mà bạn (nhà phát triển ứng dụng) cung cấp dữ liệu của mình cho cơ sở dữ liệu và cơ chế mà bạn có thể yêu cầu lại dữ liệu đó sau này. Trong chương này, chúng ta sẽ thảo luận điều tương tự theo quan điểm của cơ sở dữ liệu: cách chúng ta có thể lưu trữ dữ liệu được cung cấp và cách chúng ta có thể tìm lại dữ liệu đó khi được yêu cầu. Tại sao bạn, với tư cách là nhà phát triển ứng dụng, nên quan tâm đến cách cơ sở dữ liệu xử lý việc lưu trữ và truy xuất nội bộ?  Có thể bạn sẽ không triển khai công cụ lưu trữ của riêng mình ngay từ đầu, nhưng bạn *phù hợp* cần chọn một công cụ lưu trữ phù hợp với ứng dụng của mình, trong số nhiều công cụ có sẵn. Để điều chỉnh công cụ lưu trữ để hoạt động tốt với loại khối lượng công việc của bạn, bạn cần có ý tưởng sơ bộ về những gì công cụ lưu trữ đang thực hiện.

Đặc biệt, có sự khác biệt lớn giữa các công cụ lưu trữ được tối ưu hóa cho khối lượng công việc giao dịch và các công cụ lưu trữ được tối ưu hóa cho phân tích.  Chúng ta sẽ khám phá sự khác biệt đó sau trong phần “Xử lý giao dịch hoặc phân tích?”  ở trang 90 và trong “Bộ nhớ định hướng theo cột” ở trang 95, chúng ta sẽ thảo luận về một nhóm công cụ lưu trữ được tối ưu hóa cho phân tích.

Tuy nhiên, trước tiên chúng ta sẽ bắt đầu chương này bằng cách nói về các công cụ lưu trữ được sử dụng trong các loại cơ sở dữ liệu mà bạn có thể quen thuộc: cơ sở dữ liệu quan hệ truyền thống và hầu hết các cơ sở dữ liệu được gọi là cơ sở dữ liệu NoSQL.  Chúng ta sẽ khảo sát hai họ của công cụ lưu trữ: công cụ lưu trữ  *có cấu trúc log* và công cụ lưu trữ  *hướng trang* chẳng hạn như cây B.

## Cấu trúc dữ liệu hỗ trợ cơ sở dữ liệu của bạn

Hãy xem xét cơ sở dữ liệu đơn giản nhất thế giới, được triển khai dưới dạng hai hàm Bash:

```
#!/bin/bash
```

```
db_set () {
    echo "$1,$2" >> database
}
```

```
db_get () {
    grep "^$1," database | sed -e "s/^$1,//" | tail -n 1
}
```

Hai hàm này triển khai một kho lưu trữ khóa-giá trị.  Bạn có thể gọi `db_set key value`, nó sẽ lưu trữ `key` và `value` trong cơ sở dữ liệu.  Khóa và giá trị có thể (gần như) bất cứ thứ gì bạn thích—ví dụ: giá trị có thể là tài liệu JSON. Sau đó, bạn có thể gọi `db_get key` để tra cứu giá trị gần đây nhất được liên kết với khóa cụ thể đó và trả về giá trị đó.

Và nó hoạt động:

```
$ db_set 123456 '{"name":"London","attractions":["Big Ben","London Eye"]}'
```

```
$ db_set 42 '{"name":"San Francisco","attractions":["Golden Gate Bridge"]}'
```

```
$ db_get 42
{"name":"San Francisco","attractions":["Golden Gate Bridge"]}
```

Định dạng lưu trữ cơ bản rất đơn giản: một tệp văn bản trong đó mỗi dòng chứa một cặp khóa-giá trị, được phân tách bằng dấu phẩy (gần giống như tệp CSV, bỏ qua các vấn đề thoát). Mỗi lệnh gọi `db_set` sẽ thêm vào cuối tệp, vì vậy nếu bạn cập nhật một khóa nhiều lần, các phiên bản cũ của giá trị sẽ không bị ghi đè—bạn cần xem lần xuất hiện cuối cùng của khóa trong tệp để tìm giá trị mới nhất (do đó là `tail -n 1` trong `db_get`):

```
$ db_set 42 '{"name":"San Francisco","attractions":["Exploratorium"]}'
```

```
$ db_get 42
{"name":"San Francisco","attractions":["Exploratorium"]}
```

```
$ cat database
123456,{"name":"London","attractions":["Big Ben","London Eye"]}
42,{"name":"San Francisco","attractions":["Golden Gate Bridge"]}
42,{"name":"San Francisco","attractions":["Exploratorium"]}
```

Hàm `db_set` của chúng tôi thực sự có hiệu suất khá tốt đối với một thứ quá đơn giản, bởi vì việc thêm vào một tệp thường rất hiệu quả.  Tương tự như những gì `db_set` thực hiện, nhiều cơ sở dữ liệu nội bộ sử dụng *nhật ký*, đây là một tệp dữ liệu chỉ gắn thêm. Cơ sở dữ liệu thực có nhiều vấn đề cần giải quyết hơn (chẳng hạn như kiểm soát đồng thời, lấy lại dung lượng ổ đĩa để nhật ký không phát triển mãi và xử lý lỗi cũng như các bản ghi được ghi một phần), nhưng nguyên tắc cơ bản là giống nhau. Nhật ký cực kỳ hữu ích và chúng ta sẽ gặp chúng nhiều lần trong phần còn lại của cuốn sách này.

Từ  *nhật ký* thường được dùng để chỉ nhật ký ứng dụng, trong đó ứng dụng xuất ra văn bản mô tả những gì đang xảy ra.  Trong cuốn sách này,  *nhật ký* được sử dụng theo nghĩa tổng quát hơn: một chuỗi các bản ghi chỉ gắn thêm. Nó không cần phải có thể đọc được; nó có thể ở dạng nhị phân và chỉ dành cho các chương trình khác đọc.

Mặt khác, hàm `db_get` của chúng tôi có hiệu suất khủng khiếp nếu bạn có số lượng lớn bản ghi trong cơ sở dữ liệu của mình. Mỗi lần muốn tra cứu một khóa, `db_get` phải quét toàn bộ tệp cơ sở dữ liệu từ đầu đến cuối, tìm kiếm các lần xuất hiện của khóa. Theo thuật ngữ thuật toán, chi phí tra cứu là *O*(*n*): nếu bạn tăng gấp đôi số lượng bản ghi *n* trong cơ sở dữ liệu của mình thì thời gian tra cứu sẽ dài gấp đôi. Điều đó không tốt. Để tìm giá trị cho một khóa cụ thể trong cơ sở dữ liệu một cách hiệu quả, chúng ta cần một cấu trúc dữ liệu khác: *chỉ mục*. Trong chương này chúng ta sẽ xem xét một loạt các cấu trúc chỉ mục và xem chúng so sánh như thế nào; Ý tưởng chung đằng sau chúng là giữ một số siêu dữ liệu bổ sung ở bên cạnh, hoạt động như một biển chỉ dẫn và giúp bạn xác định vị trí dữ liệu bạn muốn. Nếu bạn muốn tìm kiếm cùng một dữ liệu theo nhiều cách khác nhau, bạn có thể cần một số chỉ mục khác nhau trên các phần khác nhau của dữ liệu. Chỉ mục là một cấu trúc *bổ sung* được lấy từ dữ liệu chính. Nhiều cơ sở dữ liệu cho phép bạn thêm và xóa chỉ mục và điều này không ảnh hưởng đến nội dung của cơ sở dữ liệu; nó chỉ ảnh hưởng đến hiệu suất của truy vấn. Việc duy trì các cấu trúc bổ sung phát sinh chi phí, đặc biệt là khi ghi. Đối với việc ghi, thật khó để đánh bại hiệu suất của việc chỉ thêm vào một tệp, vì đó là thao tác ghi đơn giản nhất có thể. Bất kỳ loại chỉ mục nào cũng thường làm chậm quá trình ghi vì chỉ mục cũng cần được cập nhật mỗi khi dữ liệu được ghi.

Đây là một sự cân bằng quan trọng trong hệ thống lưu trữ: các chỉ mục được chọn tốt sẽ tăng tốc các truy vấn đọc, nhưng mọi chỉ mục đều làm chậm quá trình ghi. Vì lý do này, cơ sở dữ liệu thường không lập chỉ mục mọi thứ theo mặc định mà yêu cầu bạn—nhà phát triển ứng dụng hoặc quản trị viên cơ sở dữ liệu—chọn chỉ mục theo cách thủ công, sử dụng kiến thức của bạn về các mẫu truy vấn điển hình của ứng dụng. Sau đó, bạn có thể chọn các chỉ mục mang lại lợi ích lớn nhất cho ứng dụng của mình mà không cần tốn nhiều chi phí hơn mức cần thiết.

### Chỉ mục băm

Hãy bắt đầu với các chỉ mục cho dữ liệu khóa-giá trị. Đây không phải là loại dữ liệu duy nhất bạn có thể lập chỉ mục nhưng nó rất phổ biến và là khối xây dựng hữu ích cho các chỉ mục phức tạp hơn.

Kho lưu trữ khóa-giá trị khá giống với loại  *từ điển* mà bạn có thể tìm thấy trong hầu hết các ngôn ngữ lập trình và thường được triển khai dưới dạng bản đồ băm (bảng băm). Bản đồ băm được mô tả trong nhiều sách giáo khoa về thuật toán \[1, 2\], vì vậy chúng tôi sẽ không đi sâu vào chi tiết cách chúng hoạt động ở đây.  Vì chúng ta đã có bản đồ băm cho cấu trúc dữ liệu trong bộ nhớ của mình, tại sao không sử dụng chúng để lập chỉ mục dữ liệu trên đĩa? Giả sử bộ lưu trữ dữ liệu của chúng tôi chỉ bao gồm việc thêm vào một tệp, như trong ví dụ trước.  Sau đó, chiến lược lập chỉ mục đơn giản nhất có thể là: giữ một bản đồ băm trong bộ nhớ trong đó mọi khóa được ánh xạ tới một byte offset trong tệp dữ liệu—vị trí có thể tìm thấy giá trị, như minh họa trong Hình 3-1.  Bất cứ khi nào bạn thêm một cặp khóa-giá trị mới vào tệp, bạn cũng cập nhật bản đồ băm để phản ánh phần bù của dữ liệu bạn vừa viết (điều này hoạt động cho cả việc chèn khóa mới và cập nhật khóa hiện có). Khi bạn muốn tra cứu một giá trị, hãy sử dụng bản đồ băm để tìm phần bù trong tệp dữ liệu, tìm đến vị trí đó và đọc giá trị.

![Hình](/img/p094-18.jpg)

*Hình 3-1. Lưu trữ nhật ký các cặp khóa-giá trị ở định dạng giống CSV, được lập* *chỉ mục bằng bản đồ băm trong bộ nhớ.*

Điều này nghe có vẻ đơn giản, nhưng nó là một cách tiếp cận khả thi. Trên thực tế, đây thực chất là những gì Bitcask (công cụ lưu trữ mặc định trong Riak) thực hiện \[3\]. Bitcask cung cấp khả năng đọc và ghi hiệu suất cao, tùy thuộc vào yêu cầu tất cả các khóa phải vừa với RAM có sẵn vì bản đồ băm được lưu giữ hoàn toàn trong bộ nhớ.  Các giá trị có thể sử dụng nhiều dung lượng hơn bộ nhớ khả dụng vì chúng có thể được tải từ đĩa chỉ bằng một đĩa tìm kiếm.  Nếu phần đó của tệp dữ liệu đã có trong bộ nhớ đệm của hệ thống tệp thì việc đọc hoàn toàn không yêu cầu bất kỳ thao tác I/O đĩa nào.

Công cụ lưu trữ như Bitcask rất phù hợp với các tình huống mà giá trị của mỗi khóa được cập nhật thường xuyên. Ví dụ: khóa có thể là URL của video về mèo và giá trị có thể là số lần video đó được phát (tăng lên mỗi khi ai đó nhấn nút phát). Trong loại khối lượng công việc này, có rất nhiều thao tác ghi nhưng không có quá nhiều khóa riêng biệt—bạn có số lượng thao tác ghi lớn cho mỗi khóa nhưng việc giữ tất cả các khóa trong bộ nhớ là khả thi.

Như đã mô tả cho đến nay, chúng ta chỉ thêm vào một tệp—vậy làm cách nào để tránh bị hết dung lượng ổ đĩa? Một giải pháp tốt là chia nhật ký thành các phân đoạn có kích thước nhất định bằng cách đóng tệp phân đoạn khi nó đạt đến kích thước nhất định và thực hiện thao tác ghi tiếp theo vào tệp phân đoạn mới.  Sau đó chúng ta có thể thực hiện  *nén* trên các đoạn này, như minh họa trong Hình 3-2.  Nén có nghĩa là loại bỏ các khóa trùng lặp trong nhật ký và chỉ giữ lại bản cập nhật mới nhất cho mỗi khóa.

![Hình](/img/p095-19.jpg)

*Hình 3-2. Nén nhật ký cập nhật khóa-giá trị (đếm số lần mỗi video về mèo được* *phát), chỉ giữ lại giá trị gần đây nhất cho mỗi khóa.*

Hơn nữa, vì việc nén thường làm cho các phân đoạn nhỏ hơn nhiều (giả sử rằng một khóa được ghi đè trung bình nhiều lần trong một phân đoạn), chúng ta cũng có thể hợp nhất một số phân đoạn lại với nhau cùng lúc khi thực hiện nén, như trong Hình 3-3.  Các phân đoạn không bao giờ được sửa đổi sau khi chúng được viết, vì vậy phân đoạn đã hợp nhất sẽ được ghi vào một tệp mới. Việc hợp nhất và nén các phân đoạn cố định có thể được thực hiện trong một luồng nền và trong khi quá trình này đang diễn ra, chúng ta vẫn có thể tiếp tục cung cấp các yêu cầu đọc và ghi như bình thường bằng cách sử dụng các tệp phân đoạn cũ. Sau khi quá trình hợp nhất hoàn tất, chúng tôi chuyển các yêu cầu đọc sang sử dụng phân đoạn được hợp nhất mới thay vì các phân đoạn cũ—và sau đó các tệp phân đoạn cũ có thể bị xóa một cách đơn giản.

![Hình](/img/p096-20.jpg)

*Hình 3-3. Thực hiện đồng thời việc nén và gộp phân đoạn.*

Mỗi phân đoạn hiện có bảng băm trong bộ nhớ riêng, ánh xạ các khóa tới các phần bù của tệp. Để tìm giá trị cho khóa, trước tiên chúng tôi kiểm tra bản đồ băm của phân đoạn gần đây nhất; nếu không có khóa, chúng tôi sẽ kiểm tra phân đoạn gần đây thứ hai, v.v.  Quá trình hợp nhất giữ cho số lượng phân đoạn nhỏ, do đó việc tra cứu không cần kiểm tra nhiều bản đồ băm.

Rất nhiều chi tiết cần được thực hiện để biến ý tưởng đơn giản này thành hiện thực. Tóm lại, một số vấn đề quan trọng khi triển khai thực tế là:

*Định dạng tệp* CSV không phải là định dạng tốt nhất cho nhật ký. Sẽ nhanh hơn và đơn giản hơn khi sử dụng định dạng nhị phân mã hóa độ dài của chuỗi theo byte trước, sau đó là chuỗi thô (không cần thoát).

*Xóa bản ghi* Nếu bạn muốn xóa một khóa và giá trị liên quan của nó, bạn phải thêm một bản ghi xóa đặc biệt vào tệp dữ liệu (đôi khi được gọi là  *bia mộ*).  Khi các phân đoạn nhật ký được hợp nhất, bia mộ sẽ thông báo cho quá trình hợp nhất loại bỏ mọi giá trị trước đó cho khóa đã xóa.

*Khôi phục sự cố* Nếu cơ sở dữ liệu được khởi động lại, bản đồ băm trong bộ nhớ sẽ bị mất. Về nguyên tắc, bạn có thể khôi phục bản đồ băm của từng phân đoạn bằng cách đọc toàn bộ tệp phân đoạn từ đầu đến cuối và ghi lại phần bù của giá trị gần đây nhất cho mỗi khóa khi bạn thực hiện. Tuy nhiên, việc đó có thể mất nhiều thời gian nếu tệp phân đoạn lớn, điều này sẽ khiến việc khởi động lại máy chủ trở nên khó khăn. Bitcask tăng tốc độ phục hồi bằng cách lưu trữ ảnh chụp nhanh bản đồ băm của từng phân đoạn trên đĩa, có thể được tải vào bộ nhớ nhanh hơn.

*Hồ sơ được viết một phần* Cơ sở dữ liệu có thể gặp sự cố bất cứ lúc nào, kể cả khi đang thêm một bản ghi vào nhật ký giữa chừng. Các tệp bitcask bao gồm tổng kiểm tra, cho phép phát hiện và bỏ qua các phần bị hỏng như vậy của nhật ký.

*Kiểm soát đồng thời* Vì việc ghi được thêm vào nhật ký theo thứ tự tuần tự nghiêm ngặt nên lựa chọn triển khai phổ biến là chỉ có một luồng ghi.  Các phân đoạn tệp dữ liệu chỉ là phần bổ sung và không thể thay đổi, vì vậy chúng có thể được đọc đồng thời bởi nhiều luồng.

Nhật ký chỉ có phần bổ sung thoạt nhìn có vẻ lãng phí: tại sao bạn không cập nhật tệp tại chỗ, ghi đè giá trị cũ bằng giá trị mới? Tuy nhiên, thiết kế chỉ có phần bổ sung hóa ra lại tốt vì một số lý do:

- Nối thêm và hợp nhất phân đoạn là các thao tác ghi tuần tự, thường nhanh hơn nhiều so với ghi ngẫu nhiên, đặc biệt là trên các ổ cứng đĩa quay từ tính. Ở một mức độ nào đó, việc ghi tuần tự cũng thích hợp hơn trên *ổ đĩa thể rắn* (SSD) dựa trên flash \[4\]. Chúng ta sẽ thảo luận thêm về vấn đề này trong phần “So sánh Cây B và Cây LSM” ở trang 83.
- Việc khôi phục đồng thời và khắc phục sự cố sẽ đơn giản hơn nhiều nếu các tệp phân đoạn chỉ có tính chất bổ sung hoặc không thể thay đổi. Ví dụ, bạn không phải lo lắng về trường hợp xảy ra sự cố khi một giá trị bị ghi đè, khiến bạn có một tệp chứa một phần giá trị cũ và một phần giá trị mới được ghép lại với nhau.
- Việc hợp nhất các phân đoạn cũ sẽ tránh được vấn đề tệp dữ liệu bị phân mảnh theo thời gian.

Tuy nhiên, chỉ mục bảng băm cũng có những hạn chế:

- Bảng băm phải vừa với bộ nhớ, vì vậy nếu bạn có số lượng khóa rất lớn thì bạn sẽ không gặp may.  Về nguyên tắc, bạn có thể duy trì bản đồ băm trên đĩa, nhưng thật không may là rất khó để làm cho bản đồ băm trên đĩa hoạt động tốt.  Nó đòi hỏi nhiều I/O truy cập ngẫu nhiên, rất tốn kém khi phát triển khi nó đầy và các xung đột băm đòi hỏi logic khó hiểu \[5\].
- Truy vấn phạm vi không hiệu quả. Ví dụ: bạn không thể dễ dàng quét qua tất cả các khóa giữa `kitty00000` và `kitty99999`—bạn phải tra cứu từng khóa riêng lẻ trong bản đồ băm.

Trong phần tiếp theo chúng ta sẽ xem xét một cấu trúc lập chỉ mục không có những hạn chế đó.

## SSTable và Cây LSM

Trong Hình 3-3, mỗi phân đoạn lưu trữ có cấu trúc nhật ký là một chuỗi các cặp khóa-giá trị. Các cặp này xuất hiện theo thứ tự chúng được viết và các giá trị sau này trong nhật ký sẽ được ưu tiên hơn các giá trị cho cùng một khóa trước đó trong nhật ký. Ngoài ra, thứ tự của các cặp khóa-giá trị trong tệp không quan trọng.

Bây giờ chúng ta có thể thực hiện một thay đổi đơn giản đối với định dạng của các tệp phân đoạn: chúng ta yêu cầu chuỗi các cặp khóa-giá trị phải được  *sắp xếp theo khóa*.  Thoạt nhìn, yêu cầu đó dường như phá vỡ khả năng sử dụng tính năng ghi tuần tự của chúng tôi, nhưng chúng tôi sẽ giải quyết vấn đề đó ngay lập tức.

Chúng tôi gọi định dạng này là  *Bảng chuỗi được sắp xếp* hoặc gọi tắt là  *SSTable*. Chúng tôi cũng yêu cầu mỗi khóa chỉ xuất hiện một lần trong mỗi tệp phân đoạn được hợp nhất (quá trình nén đã đảm bảo điều đó).  SSTable có một số lợi thế lớn so với các phân đoạn nhật ký có chỉ mục băm:

1. Việc hợp nhất các phân đoạn rất đơn giản và hiệu quả, ngay cả khi các tệp lớn hơn bộ nhớ khả dụng. Cách tiếp cận này giống như cách được sử dụng trong thuật toán *mergesort* và được minh họa trong Hình 3-4: bạn bắt đầu đọc các tệp đầu vào cạnh nhau, nhìn vào khóa đầu tiên trong mỗi tệp, sao chép khóa thấp nhất (theo thứ tự sắp xếp) vào tệp đầu ra và lặp lại. Điều này tạo ra một tệp phân đoạn được hợp nhất mới, cũng được sắp xếp theo khóa.

![Hình](/img/p098-21.jpg)

*Hình 3-4. Hợp nhất một số phân đoạn SSTable, chỉ giữ lại giá trị gần đây nhất* *cho mỗi khóa.*

Điều gì sẽ xảy ra nếu cùng một khóa xuất hiện trong một số phân đoạn đầu vào?  Hãy nhớ rằng mỗi phân đoạn chứa tất cả các giá trị được ghi vào cơ sở dữ liệu trong một khoảng thời gian. Điều này có nghĩa là tất cả các giá trị trong một phân đoạn đầu vào phải mới hơn tất cả các giá trị trong phân đoạn khác (giả sử rằng chúng ta luôn hợp nhất các phân đoạn liền kề). Khi nhiều phân đoạn chứa cùng một khóa, chúng ta có thể giữ giá trị từ phân đoạn gần đây nhất và loại bỏ các giá trị trong các phân đoạn cũ hơn.

2. Để tìm một khóa cụ thể trong tệp, bạn không cần phải giữ chỉ mục của tất cả các khóa trong bộ nhớ nữa. Xem Hình 3-5 để biết ví dụ: giả sử bạn đang tìm khóa `handiwork` nhưng bạn không biết độ lệch chính xác của khóa đó trong tệp phân đoạn. Tuy nhiên, bạn biết khoảng cách giữa chìa khóa *túi xách* và *đẹp trai*, và do cách sắp xếp nên bạn biết rằng *đồ thủ công* phải xuất hiện giữa hai chiếc chìa khóa đó. Điều này có nghĩa là bạn có thể chuyển sang phần bù cho *túi xách* và quét từ đó cho đến khi bạn tìm thấy *đồ thủ công* (hoặc không, nếu khóa không có trong tệp).

![Hình](/img/p099-22.jpg)

*Hình 3-5. Một SSTable có chỉ mục trong bộ nhớ.*

Bạn vẫn cần một chỉ mục trong bộ nhớ để cho bạn biết độ lệch của một số khóa, nhưng nó có thể thưa thớt: một khóa cho mỗi vài kilobyte tệp phân đoạn là đủ, vì một vài kilobyte có thể được quét rất nhanh.i

3. Vì các yêu cầu đọc dù sao cũng cần quét qua một số cặp khóa-giá trị trong phạm vi được yêu cầu, nên có thể nhóm các bản ghi đó thành một khối và nén nó trước khi ghi vào đĩa (được biểu thị bằng vùng bóng mờ trong Hình 3-5). Sau đó, mỗi mục nhập của chỉ mục trong bộ nhớ thưa thớt sẽ trỏ vào điểm bắt đầu của khối nén. Ngoài việc tiết kiệm dung lượng ổ đĩa, tính năng nén còn làm giảm việc sử dụng băng thông I/O.

i. If all keys and values had a fixed size, you could use binary search on a segment file and avoid the in- memory index entirely. However, they are usually variable-length in practice, which makes it difficult to tell where one record ends and the next one starts if you don’t have an index.

### Xây dựng và duy trì SSTables

Cho đến nay thì vẫn ổn—nhưng làm cách nào để dữ liệu của bạn được sắp xếp theo khóa ngay từ đầu? Việc ghi vào của chúng tôi có thể diễn ra theo bất kỳ thứ tự nào.

Có thể duy trì cấu trúc được sắp xếp trên đĩa (xem “B-Cây” ở trang 79), nhưng việc duy trì cấu trúc đó trong bộ nhớ thì dễ dàng hơn nhiều.  Có rất nhiều cấu trúc dữ liệu cây nổi tiếng mà bạn có thể sử dụng, chẳng hạn như cây đỏ đen hoặc cây AVL \[2\]. Với các cấu trúc dữ liệu này, bạn có thể chèn khóa theo bất kỳ thứ tự nào và đọc lại chúng theo thứ tự được sắp xếp.

Bây giờ chúng ta có thể làm cho công cụ lưu trữ của mình hoạt động như sau:

- Khi có lệnh ghi, hãy thêm nó vào cấu trúc dữ liệu dạng cây cân bằng trong bộ nhớ (ví dụ: cây đỏ-đen). Cây trong bộ nhớ này đôi khi được gọi là *có thể ghi nhớ*.
- Khi memtable lớn hơn ngưỡng nào đó—thường là vài megabyte—hãy ghi nó ra đĩa dưới dạng tệp SSTable. Điều này có thể được thực hiện một cách hiệu quả vì cây đã duy trì các cặp khóa-giá trị được sắp xếp theo khóa.  Tệp SSTable mới trở thành phân đoạn gần đây nhất của cơ sở dữ liệu.  Trong khi SSTable đang được ghi ra đĩa, việc ghi có thể tiếp tục sang một phiên bản có thể ghi nhớ mới.
- Để phục vụ yêu cầu đọc, trước tiên hãy thử tìm khóa trong bảng ghi nhớ, sau đó trong phân đoạn trên đĩa gần đây nhất, sau đó là phân đoạn cũ hơn tiếp theo, v.v.
- Thỉnh thoảng, hãy chạy quy trình hợp nhất và nén ở chế độ nền để kết hợp các tệp phân đoạn và loại bỏ các giá trị bị ghi đè hoặc bị xóa.

Đề án này hoạt động rất tốt.  Nó chỉ gặp một vấn đề: nếu cơ sở dữ liệu gặp sự cố, các lần ghi gần đây nhất (nằm trong memtable nhưng chưa được ghi ra đĩa) sẽ bị mất. Để tránh vấn đề đó, chúng ta có thể giữ một nhật ký riêng trên đĩa mà mỗi lần ghi sẽ được thêm vào ngay lập tức, giống như trong phần trước. Nhật ký đó không được sắp xếp theo thứ tự, nhưng điều đó không thành vấn đề, vì mục đích duy nhất của nó là khôi phục memtable sau khi xảy ra sự cố. Mỗi khi bảng ghi nhớ được ghi vào SSTable, nhật ký tương ứng có thể bị loại bỏ.

### Tạo cây LSM từ SSTables

Thuật toán được mô tả ở đây về cơ bản là những gì được sử dụng trong LevelDB \[6\] và RocksDB \[7\], các thư viện công cụ lưu trữ khóa-giá trị được thiết kế để nhúng vào các ứng dụng khác. Trong số những thứ khác, LevelDB có thể được sử dụng trong Riak như một giải pháp thay thế cho Bitcask. Các công cụ lưu trữ tương tự được sử dụng trong Cassandra và HBase \[8\], cả hai đều được lấy cảm hứng từ bài báo Bigtable của Google \[9\] (đã giới thiệu các thuật ngữ  *SSTable* và *memtable*).

Ban đầu cấu trúc chỉ mục này được mô tả bởi Patrick O'Neil et al.  dưới tên  *Cây hợp* *nhất có cấu trúc log* (hoặc LSM-Tree) \[10\], dựa trên công việc trước đó về hệ thống tập tin có cấu trúc log \[11\].  Các công cụ lưu trữ dựa trên nguyên tắc hợp nhất và nén các tệp được sắp xếp này thường được gọi là công cụ lưu trữ LSM.

Lucene, một công cụ lập chỉ mục cho tìm kiếm toàn văn bản được Elaticsearch và Solr sử dụng, sử dụng một phương pháp tương tự để lưu trữ *từ điển thuật ngữ* của nó \[12, 13\]. Chỉ mục toàn văn bản phức tạp hơn nhiều so với chỉ mục khóa-giá trị nhưng dựa trên ý tưởng tương tự: đưa ra một từ trong truy vấn tìm kiếm, tìm tất cả tài liệu (trang web, mô tả sản phẩm, v.v.) đề cập đến từ đó. Điều này được triển khai với cấu trúc khóa-giá trị trong đó khóa là một từ ( *thuật ngữ*) và giá trị là danh sách ID của tất cả các tài liệu có chứa từ đó (*danh sách bài đăng*). Trong Lucene, ánh xạ từ danh sách thuật ngữ đến danh sách bài đăng này được lưu giữ trong các tệp được sắp xếp giống như SSTable, được hợp nhất trong nền nếu cần \[14\].

### Tối ưu hóa hiệu suất

Như thường lệ, cần có rất nhiều chi tiết để làm cho công cụ lưu trữ hoạt động tốt trong thực tế. Ví dụ: thuật toán cây LSM có thể chậm khi tra cứu các khóa không tồn tại trong cơ sở dữ liệu: bạn phải kiểm tra bảng ghi nhớ, sau đó các phân đoạn quay trở lại phân đoạn cũ nhất (có thể phải đọc từ đĩa cho từng khóa) trước khi bạn có thể chắc chắn rằng khóa đó không tồn tại.  Để tối ưu hóa kiểu truy cập này, các công cụ lưu trữ thường sử dụng thêm *bộ lọc Bloom* \[15\]. (Bộ lọc Bloom là cấu trúc dữ liệu tiết kiệm bộ nhớ để ước tính nội dung của một tập hợp. Bộ lọc này có thể cho bạn biết nếu một khóa không xuất hiện trong cơ sở dữ liệu và do đó tiết kiệm nhiều lần đọc đĩa không cần thiết cho các khóa không tồn tại.)

Ngoài ra còn có các chiến lược khác nhau để xác định thứ tự và thời gian các SSTable được nén và hợp nhất như thế nào.  Các tùy chọn phổ biến nhất là nén  *theo* *kích thước* và  *theo cấp độ*. LevelDB và RocksDB sử dụng nén theo cấp độ (do đó có tên là LevelDB), HBase sử dụng phân cấp kích thước và Cassandra hỗ trợ cả hai \[16\]. Trong quá trình thu gọn theo kích thước, các SSTable mới hơn và nhỏ hơn sẽ được hợp nhất lần lượt thành các SSTable cũ hơn và lớn hơn. Trong quá trình nén theo cấp độ, phạm vi khóa được chia thành các SSTable nhỏ hơn và dữ liệu cũ hơn được chuyển thành các “cấp” riêng biệt, cho phép quá trình nén tiến hành tăng dần và sử dụng ít dung lượng ổ đĩa hơn. Mặc dù có nhiều điều phức tạp, nhưng ý tưởng cơ bản của cây LSM—giữ một loạt SSTable được hợp nhất ở chế độ nền—rất đơn giản và hiệu quả.  Ngay cả khi tập dữ liệu lớn hơn nhiều so với bộ nhớ khả dụng, nó vẫn tiếp tục hoạt động tốt. Vì dữ liệu được lưu trữ theo thứ tự được sắp xếp, nên bạn có thể thực hiện các truy vấn phạm vi một cách hiệu quả (quét tất cả các khóa trên mức tối thiểu và tối đa) và vì việc ghi đĩa là tuần tự nên cây LSM có thể hỗ trợ thông lượng ghi cao đáng kể.

## Cây B

Các chỉ mục có cấu trúc log mà chúng ta đã thảo luận cho đến nay đang được chấp nhận, nhưng chúng không phải là loại chỉ mục phổ biến nhất. Cấu trúc lập chỉ mục được sử dụng rộng rãi nhất khá khác biệt: *B-cây*.

Được giới thiệu vào năm 1970 \[17\] và chưa đầy 10 năm sau được gọi là “có mặt khắp nơi” \[18\], cây B đã đứng vững trước thử thách của thời gian. Chúng vẫn là cách triển khai chỉ mục tiêu chuẩn trong hầu hết tất cả các cơ sở dữ liệu quan hệ và nhiều cơ sở dữ liệu phi quan hệ cũng sử dụng chúng. Giống như SSTable, cây B giữ các cặp khóa-giá trị được sắp xếp theo khóa, điều này cho phép tra cứu phạm vi khóa và giá trị hiệu quả. Nhưng điểm giống nhau chỉ dừng ở đó: B-tree có triết lý thiết kế rất khác.

Các chỉ mục có cấu trúc nhật ký mà chúng ta đã thấy trước đó chia cơ sở dữ liệu thành *các phân đoạn* có kích thước thay đổi, thường có kích thước vài megabyte trở lên và luôn ghi một phân đoạn một cách tuần tự.  Ngược lại, cây B chia cơ sở dữ liệu thành các khối  hoặc  *trang* có kích thước cố định, kích thước truyền thống là 4 KB (đôi khi lớn hơn) và đọc hoặc ghi một trang mỗi lần. Thiết kế này tương ứng chặt chẽ hơn với phần cứng cơ bản, vì các đĩa cũng được sắp xếp theo các khối có kích thước cố định. Mỗi trang có thể được xác định bằng cách sử dụng một địa chỉ hoặc vị trí, cho phép một trang tham chiếu đến một trang khác—tương tự như một con trỏ, nhưng trên đĩa thay vì trong bộ nhớ. Chúng ta có thể sử dụng các tham chiếu trang này để xây dựng một cây trang, như minh họa trong Hình 3-6.

![Hình](/img/p102-23.jpg)

*Hình 3-6. Tra cứu khóa bằng chỉ mục cây B.*

Một trang được chỉ định là *gốc* của cây B; bất cứ khi nào bạn muốn tra cứu một khóa trong chỉ mục, bạn bắt đầu từ đây.  Trang này chứa một số khóa và tham chiếu đến các trang con. Mỗi đứa trẻ chịu trách nhiệm về một phạm vi khóa liên tục và các khóa giữa các tham chiếu cho biết ranh giới giữa các phạm vi đó nằm ở đâu.

Trong ví dụ ở Hình 3-6, chúng ta đang tìm khóa 251, vì vậy chúng ta biết rằng chúng ta cần tuân theo tham chiếu trang giữa các ranh giới 200 và 300. Điều đó đưa chúng ta đến một trang có giao diện tương tự, tiếp tục chia nhỏ phạm vi 200–300 thành các phạm vi phụ.

Cuối cùng, chúng tôi đi xuống một trang chứa các khóa riêng lẻ (một  *trang lá*), trang này chứa giá trị cho mỗi khóa nội tuyến hoặc chứa các tham chiếu đến các trang có thể tìm thấy các giá trị.

Số lượng tham chiếu đến các trang con trong một trang của cây B được gọi là*hệ số* *phân nhánh*. Ví dụ, trong Hình 3-6 hệ số phân nhánh là sáu. Trong thực tế, hệ số phân nhánh phụ thuộc vào lượng không gian cần thiết để lưu trữ các tham chiếu trang và ranh giới phạm vi, nhưng thông thường nó là vài trăm.

Nếu bạn muốn cập nhật giá trị cho một khóa hiện có trong cây B, bạn tìm kiếm trang lá chứa khóa đó, thay đổi giá trị trong trang đó và ghi trang đó trở lại đĩa (mọi tham chiếu đến trang đó vẫn hợp lệ).  Nếu bạn muốn thêm khóa mới, bạn cần tìm trang có phạm vi bao gồm khóa mới và thêm nó vào trang đó. Nếu không có đủ không gian trống trong trang để chứa khóa mới, nó sẽ được chia thành hai trang nửa trang và trang mẹ được cập nhật để chứa phân mục mới của các phạm vi khóa—xem Hình 3-7.ii

![Hình](/img/p103-24.jpg)

*Hình 3-7. Trồng cây B bằng cách chia trang.*

Thuật toán này đảm bảo rằng cây vẫn  *cân bằng*: cây B có khóa  *n* luôn có độ sâu *O*(log *n*). Hầu hết các cơ sở dữ liệu có thể phù hợp với cây B có độ sâu ba hoặc bốn cấp độ, vì vậy bạn không cần phải theo dõi nhiều tài liệu tham khảo trang để tìm trang bạn đang tìm kiếm. (Cây bốn cấp gồm các trang 4 KB có hệ số phân nhánh là 500 có thể lưu trữ tới 256 TB.)

ii. Inserting a new key into a B-tree is reasonably intuitive, but deleting one (while keeping the tree balanced) is somewhat more involved \[2\].

**Làm cho cây B trở nên đáng tin cậy** Hoạt động ghi cơ bản của cây B là ghi đè lên một trang trên đĩa bằng dữ liệu mới. Giả định rằng việc ghi đè không làm thay đổi vị trí của trang; tức là tất cả các tham chiếu đến trang đó vẫn còn nguyên khi trang bị ghi đè. Điều này hoàn toàn trái ngược với các chỉ mục có cấu trúc nhật ký như cây LSM, chỉ nối thêm vào các tệp (và cuối cùng xóa các tệp lỗi thời) nhưng không bao giờ sửa đổi các tệp tại chỗ.

Bạn có thể coi việc ghi đè một trang trên đĩa như một thao tác phần cứng thực sự. Trên ổ cứng từ tính, điều này có nghĩa là di chuyển đầu đĩa đến đúng vị trí, chờ đến đúng vị trí trên đĩa quay, sau đó ghi đè lên khu vực thích hợp bằng dữ liệu mới. Trên SSD, những gì xảy ra phức tạp hơn một chút, do thực tế là SSD phải xóa và ghi lại các khối chip lưu trữ khá lớn tại một thời điểm \[19\].

Hơn nữa, một số thao tác yêu cầu ghi đè lên một số trang khác nhau.  Ví dụ: nếu bạn chia một trang vì việc chèn khiến trang đó quá đầy, bạn cần phải viết hai trang bị chia, đồng thời ghi đè lên trang mẹ của chúng để cập nhật tham chiếu đến hai trang con. Đây là một hoạt động nguy hiểm, vì nếu cơ sở dữ liệu gặp sự cố chỉ sau khi một số trang được viết, bạn sẽ có một chỉ mục bị hỏng (ví dụ: có thể có một trang *mồ côi* không phải là trang con của bất kỳ phụ huynh nào).

Để giúp cơ sở dữ liệu có khả năng phục hồi trước các sự cố, việc triển khai cây B thường bao gồm một cấu trúc dữ liệu bổ sung trên đĩa: *nhật ký ghi trước* (WAL, còn được gọi là *nhật ký làm lại*). Đây là một tệp chỉ gắn thêm mà mọi sửa đổi cây B phải được ghi vào đó trước khi có thể áp dụng cho các trang của chính cây đó. Khi cơ sở dữ liệu hoạt động trở lại sau sự cố, nhật ký này được sử dụng để khôi phục cây B về trạng thái nhất quán \[5, 20\].

Một điều phức tạp nữa của việc cập nhật các trang tại chỗ là cần phải có sự kiểm soát đồng thời cẩn thận nếu nhiều luồng truy cập vào cây B cùng một lúc — nếu không, một luồng có thể thấy cây ở trạng thái không nhất quán. Điều này thường được thực hiện bằng cách bảo vệ cấu trúc dữ liệu của cây bằng  *chốt* (khóa nhẹ).  Về mặt này, các cách tiếp cận có cấu trúc log đơn giản hơn vì chúng thực hiện tất cả việc hợp nhất ở chế độ nền mà không can thiệp vào các truy vấn đến và thỉnh thoảng hoán đổi các phân đoạn cũ lấy các phân đoạn mới một cách nguyên tử.

### Tối ưu hóa cây B

Vì cây B đã tồn tại từ rất lâu nên không có gì đáng ngạc nhiên khi nhiều biện pháp tối ưu hóa đã được phát triển trong nhiều năm qua. Chỉ đề cập đến một số:

- Thay vì ghi đè các trang và duy trì WAL để khắc phục sự cố, một số cơ sở dữ liệu (như LMDB) sử dụng sơ đồ sao chép khi ghi \[21\].  Một trang đã sửa đổi được ghi vào một vị trí khác và một phiên bản mới của các trang mẹ trong cây được tạo ra, trỏ đến vị trí mới.  Cách tiếp cận này cũng hữu ích cho việc đồng tình kiểm soát tần suất, như chúng ta sẽ thấy trong phần “Cách ly ảnh chụp nhanh và đọc lặp lại” trên trang 237.
- Chúng ta có thể tiết kiệm không gian trong các trang bằng cách không lưu trữ toàn bộ khóa mà viết tắt nó. Đặc biệt là trong các trang bên trong cây, các khóa chỉ cần cung cấp đủ thông tin để đóng vai trò là ranh giới giữa các phạm vi khóa. Việc đóng gói nhiều khóa hơn vào một trang cho phép cây có hệ số phân nhánh cao hơn và do đó có ít cấp độ hơn.iii
- Nói chung, các trang có thể được định vị ở bất kỳ đâu trên đĩa; không có gì yêu cầu các trang có phạm vi khóa gần đó phải ở gần trên đĩa. Nếu một truy vấn cần quét trên một phần lớn phạm vi khóa theo thứ tự được sắp xếp thì bố cục theo từng trang đó có thể không hiệu quả vì có thể cần phải tìm kiếm trên đĩa cho mỗi trang được đọc. Do đó, nhiều triển khai cây B cố gắng bố trí cây sao cho các trang lá xuất hiện theo thứ tự tuần tự trên đĩa. Tuy nhiên, thật khó để duy trì trật tự đó khi cây lớn lên. Ngược lại, vì cây LSM ghi lại các phân đoạn lớn của bộ lưu trữ trong một lần trong quá trình hợp nhất, nên chúng dễ dàng giữ các khóa tuần tự gần nhau trên đĩa hơn.
- Các con trỏ bổ sung đã được thêm vào cây. Ví dụ: mỗi trang lá có thể có các tham chiếu đến các trang anh chị em của nó ở bên trái và bên phải, điều này cho phép quét các phím theo thứ tự mà không cần quay lại trang mẹ.
- Các biến thể của cây B như  *cây fractal* \[22\] mượn một số ý tưởng có cấu trúc log để giảm việc tìm kiếm đĩa (và chúng không liên quan gì đến fractal).

## So sánh Cây B và Cây LSM

Mặc dù việc triển khai cây B thường hoàn thiện hơn việc triển khai cây LSM, nhưng cây LSM cũng rất thú vị do đặc tính hiệu suất của chúng.  Theo nguyên tắc chung, cây LSM thường ghi nhanh hơn, trong khi cây B được cho là đọc nhanh hơn \[23\]. Việc đọc thường chậm hơn trên cây LSM vì chúng phải kiểm tra một số cấu trúc dữ liệu và SSTable khác nhau ở các giai đoạn nén khác nhau.

Tuy nhiên, điểm chuẩn thường không có tính thuyết phục và nhạy cảm với các chi tiết của khối lượng công việc. Bạn cần kiểm tra các hệ thống với khối lượng công việc cụ thể của mình để đưa ra so sánh hợp lệ. Trong phần này chúng ta sẽ thảo luận ngắn gọn về một số điều đáng xem xét khi đo hiệu suất của công cụ lưu trữ.

iii. This variant is sometimes known as a B+ tree, although the optimization is so common that it often isn’t distinguished from other B-tree variants.

### Ưu điểm của cây LSM

Chỉ mục cây B phải ghi từng phần dữ liệu ít nhất hai lần: một lần vào nhật ký ghi trước và một lần vào chính trang cây đó (và có thể một lần nữa khi các trang được chia ra).  Ngoài ra còn có chi phí do phải viết toàn bộ trang cùng một lúc, ngay cả khi chỉ một vài byte trong trang đó thay đổi. Một số công cụ lưu trữ thậm chí còn ghi đè lên cùng một trang hai lần để tránh kết thúc bằng một trang được cập nhật một phần trong trường hợp mất điện \[24, 25\].

Các chỉ mục có cấu trúc nhật ký cũng ghi lại dữ liệu nhiều lần do quá trình nén và hợp nhất các SSTable lặp đi lặp lại. Hiệu ứng này—một lần ghi vào cơ sở dữ liệu dẫn đến nhiều lần ghi vào đĩa trong suốt vòng đời của cơ sở dữ liệu—được gọi là *khuếch* *đại ghi*. Điều đặc biệt đáng quan tâm là SSD chỉ có thể ghi đè lên các khối trong một số lần giới hạn trước khi bị hao mòn.

Trong các ứng dụng ghi nhiều, nút cổ chai về hiệu năng có thể là tốc độ cơ sở dữ liệu có thể ghi vào đĩa.  Trong trường hợp này, việc khuếch đại ghi có chi phí hiệu suất trực tiếp: công cụ lưu trữ ghi vào đĩa càng nhiều thì số lần ghi mỗi giây mà nó có thể xử lý trong phạm vi băng thông đĩa sẵn có càng ít.

Hơn nữa, cây LSM thường có khả năng duy trì thông lượng ghi cao hơn cây B, một phần vì chúng đôi khi có khả năng khuếch đại ghi thấp hơn (mặc dù điều này phụ thuộc vào cấu hình công cụ lưu trữ và khối lượng công việc) và một phần vì chúng ghi tuần tự các tệp SSTable nhỏ gọn thay vì phải ghi đè lên một số trang trong cây \[26\].  Sự khác biệt này đặc biệt quan trọng trên các ổ cứng từ tính, nơi việc ghi tuần tự nhanh hơn nhiều so với việc ghi ngẫu nhiên.

Cây LSM có thể được nén tốt hơn và do đó thường tạo ra các tệp nhỏ hơn trên đĩa so với cây B. Công cụ lưu trữ cây B để lại một số không gian đĩa không được sử dụng do phân mảnh: khi một trang bị chia nhỏ hoặc khi một hàng không thể vừa với một trang hiện có, một số không gian trong trang vẫn không được sử dụng.  Do cây LSM không hướng trang và viết lại SSTable định kỳ để loại bỏ phân mảnh nên chúng có chi phí lưu trữ thấp hơn, đặc biệt khi sử dụng nén theo cấp độ \[27\].

Trên nhiều ổ SSD, phần sụn bên trong sử dụng thuật toán có cấu trúc nhật ký để biến việc ghi ngẫu nhiên thành ghi tuần tự trên các chip lưu trữ cơ bản, do đó tác động của kiểu ghi của công cụ lưu trữ ít rõ ràng hơn \[19\].  Tuy nhiên, khả năng khuếch đại ghi thấp hơn và giảm phân mảnh vẫn là lợi thế trên SSD: việc biểu diễn dữ liệu gọn hơn cho phép nhiều yêu cầu đọc và ghi hơn trong băng thông I/O có sẵn.

**Nhược điểm của cây LSM** Nhược điểm của lưu trữ có cấu trúc nhật ký là quá trình nén đôi khi có thể ảnh hưởng đến hiệu suất của quá trình đọc và ghi đang diễn ra.  Mặc dù các công cụ lưu trữ cố gắng thực hiện việc nén tăng dần và không ảnh hưởng đến các hoạt động đồng thời.

truy cập, các đĩa có tài nguyên hạn chế, do đó có thể dễ dàng xảy ra trường hợp một yêu cầu cần phải đợi trong khi đĩa hoàn thành một thao tác nén tốn kém.  Tác động đến thông lượng và thời gian phản hồi trung bình thường nhỏ, nhưng ở phân vị cao hơn (xem “Mô tả hiệu suất” ở trang 13), thời gian phản hồi của các truy vấn tới công cụ lưu trữ có cấu trúc nhật ký đôi khi có thể khá cao và cây B có thể dễ dự đoán hơn \[28\].

Một vấn đề khác với quá trình nén phát sinh ở thông lượng ghi cao: băng thông ghi hữu hạn của đĩa cần được chia sẻ giữa lần ghi ban đầu (ghi nhật ký và chuyển memtable vào đĩa) và các luồng nén chạy trong nền.  Khi ghi vào cơ sở dữ liệu trống, băng thông toàn bộ đĩa có thể được sử dụng cho lần ghi đầu tiên, nhưng cơ sở dữ liệu càng lớn thì càng cần nhiều băng thông đĩa để nén.

Nếu thông lượng ghi cao và quá trình nén không được định cấu hình cẩn thận thì có thể xảy ra việc nén không thể theo kịp tốc độ ghi đến.  Trong trường hợp này, số lượng phân đoạn chưa được hợp nhất trên đĩa tiếp tục tăng cho đến khi bạn hết dung lượng đĩa và quá trình đọc cũng chậm lại vì chúng cần kiểm tra thêm tệp phân đoạn. Thông thường, các công cụ lưu trữ dựa trên SSTable không điều chỉnh tốc độ ghi đến, ngay cả khi quá trình nén không thể theo kịp, vì vậy bạn cần giám sát rõ ràng để phát hiện tình huống này \[29, 30\].

Ưu điểm của cây B là mỗi khóa tồn tại ở chính xác một vị trí trong chỉ mục, trong khi công cụ lưu trữ có cấu trúc nhật ký có thể có nhiều bản sao của cùng một khóa trong các phân đoạn khác nhau.  Khía cạnh này làm cho cây B trở nên hấp dẫn trong các cơ sở dữ liệu muốn cung cấp ngữ nghĩa giao dịch mạnh mẽ: trong nhiều cơ sở dữ liệu quan hệ, việc cô lập giao dịch được thực hiện bằng cách sử dụng các khóa trên phạm vi khóa và trong chỉ mục cây B, các khóa đó có thể được gắn trực tiếp vào cây \[5\]. Trong Chương 7 chúng ta sẽ thảo luận chi tiết hơn về điểm này.

Cây B đã ăn sâu vào kiến trúc cơ sở dữ liệu và cung cấp hiệu suất tốt liên tục cho nhiều khối lượng công việc, do đó, khó có khả năng chúng sẽ sớm biến mất.  Trong các kho dữ liệu mới, các chỉ mục có cấu trúc nhật ký ngày càng trở nên phổ biến. Không có quy tắc nhanh chóng và dễ dàng nào để xác định loại công cụ lưu trữ nào tốt hơn cho trường hợp sử dụng của bạn, vì vậy nó đáng để thử nghiệm theo kinh nghiệm. **Cấu trúc chỉ mục khác** Cho đến nay chúng ta chỉ thảo luận về các chỉ mục khóa-giá trị, giống như chỉ mục *khóa chính* trong mô hình quan hệ. Khóa chính xác định duy nhất một hàng trong bảng quan hệ hoặc một tài liệu trong cơ sở dữ liệu tài liệu hoặc một đỉnh trong cơ sở dữ liệu đồ thị. Các bản ghi khác trong cơ sở dữ liệu có thể tham chiếu đến hàng/tài liệu/đỉnh đó bằng khóa chính (hoặc ID) của nó và chỉ mục được sử dụng để giải quyết các tham chiếu đó. Việc có  *chỉ mục phụ* cũng rất phổ biến.  Trong cơ sở dữ liệu quan hệ, bạn có thể tạo một số chỉ mục phụ trên cùng một bảng bằng cách sử dụng cổng `CREATE INDEX` mand và chúng thường rất quan trọng để thực hiện các phép nối một cách hiệu quả. Ví dụ, trong Hình 2-1 ở Chương 2, rất có thể bạn sẽ có chỉ mục phụ trên các cột `user_id` để có thể tìm thấy tất cả các hàng thuộc về cùng một người dùng trong mỗi bảng.

Chỉ mục phụ có thể dễ dàng được xây dựng từ chỉ mục khóa-giá trị. Sự khác biệt chính là các khóa không phải là duy nhất; tức là có thể có nhiều hàng (tài liệu, đỉnh) có cùng khóa. Điều này có thể được giải quyết theo hai cách: bằng cách biến mỗi giá trị trong chỉ mục thành một danh sách các mã định danh hàng phù hợp (như danh sách bài đăng trong chỉ mục toàn văn bản) hoặc bằng cách làm cho mỗi khóa trở thành duy nhất bằng cách gắn thêm mã định danh hàng vào nó. Dù bằng cách nào, cả cây B và chỉ mục có cấu trúc log đều có thể được sử dụng làm chỉ mục phụ.

**Lưu trữ các giá trị trong chỉ mục** Khóa trong chỉ mục là thứ mà truy vấn tìm kiếm, nhưng giá trị có thể là một trong hai thứ: nó có thể là hàng thực tế (tài liệu, đỉnh) được đề cập hoặc có thể là tham chiếu đến hàng được lưu trữ ở nơi khác.  Trong trường hợp sau, nơi lưu trữ các hàng được gọi là  *tệp heap* và nó lưu trữ dữ liệu không theo thứ tự cụ thể nào (nó có thể chỉ là phần nối thêm hoặc có thể theo dõi các hàng đã xóa để ghi đè lên chúng bằng dữ liệu mới sau này). Cách tiếp cận tệp heap rất phổ biến vì nó tránh trùng lặp dữ liệu khi có nhiều chỉ mục phụ: mỗi chỉ mục chỉ tham chiếu đến một vị trí trong tệp heap và dữ liệu thực tế được lưu ở một nơi.

Khi cập nhật một giá trị mà không thay đổi khóa, cách tiếp cận tệp heap có thể khá hiệu quả: bản ghi có thể được ghi đè tại chỗ, miễn là giá trị mới không lớn hơn giá trị cũ. Tình hình sẽ phức tạp hơn nếu giá trị mới lớn hơn, vì nó có thể cần được chuyển đến một vị trí mới trong heap nơi có đủ không gian.  Trong trường hợp đó, tất cả các chỉ mục cần được cập nhật để trỏ đến vị trí vùng heap mới của bản ghi hoặc một con trỏ chuyển tiếp bị bỏ lại ở vị trí vùng heap cũ \[5\].

Trong một số trường hợp, bước nhảy bổ sung từ chỉ mục đến tệp heap gây ảnh hưởng quá lớn đến hiệu suất đối với các lần đọc, vì vậy có thể lưu trữ hàng được lập chỉ mục trực tiếp trong một chỉ mục.  Đây được gọi là  *chỉ mục nhóm*.  Ví dụ: trong công cụ lưu trữ InnoDB của MySQL, khóa chính của bảng luôn là một chỉ mục được nhóm và các chỉ mục phụ tham chiếu đến khóa chính (chứ không phải vị trí tệp heap) \[31\]. Trong SQL Server, bạn có thể chỉ định một chỉ mục được nhóm cho mỗi bảng \[32\].

Sự thỏa hiệp giữa một chỉ mục được nhóm (lưu trữ tất cả dữ liệu hàng trong chỉ mục) và một chỉ mục không được phân cụm (chỉ lưu trữ các tham chiếu đến dữ liệu trong chỉ mục) được gọi là *chỉ mục bao phủ* hoặc *chỉ mục có các cột được bao gồm*, lưu trữ *một số* cột của bảng trong chỉ mục \[33\].  Điều này cho phép trả lời một số truy vấn chỉ bằng cách sử dụng chỉ mục (trong trường hợp đó, chỉ mục được cho là *bao gồm* truy vấn) \[32\].

Giống như bất kỳ loại sao chép dữ liệu nào, các chỉ mục được nhóm và bao phủ có thể tăng tốc độ đọc nhưng chúng yêu cầu bộ nhớ bổ sung và có thể tăng thêm chi phí cho việc ghi. Cơ sở dữ liệu cũng cần phải nỗ lực thêm để thực thi các đảm bảo giao dịch, vì các ứng dụng sẽ không thấy sự mâu thuẫn do sự trùng lặp.

### Chỉ mục nhiều cột

Các chỉ mục được thảo luận cho đến nay chỉ ánh xạ một khóa duy nhất tới một giá trị. Điều đó là không đủ nếu chúng ta cần truy vấn đồng thời nhiều cột của một bảng (hoặc nhiều trường trong tài liệu).

Loại chỉ mục nhiều cột phổ biến nhất được gọi là *chỉ mục được nối*, chỉ đơn giản là kết hợp nhiều trường thành một khóa bằng cách nối thêm cột này với cột khác (định nghĩa chỉ mục chỉ định thứ tự các trường được nối). Điều này giống như một cuốn danh bạ điện thoại bằng giấy kiểu cũ, cung cấp chỉ mục từ (*họ*,  *tên*) đến số điện thoại. Do thứ tự sắp xếp, chỉ mục có thể được sử dụng để tìm tất cả những người có họ cụ thể hoặc tất cả những người có tổ hợp  *họ-tên* cụ thể. Tuy nhiên, chỉ mục này sẽ vô ích nếu bạn muốn tìm tất cả những người có tên cụ thể.

Chỉ mục đa chiều là một cách tổng quát hơn để truy vấn nhiều cột cùng một lúc, điều này đặc biệt quan trọng đối với dữ liệu không gian địa lý. Ví dụ: một trang web tìm kiếm nhà hàng có thể có cơ sở dữ liệu chứa vĩ độ và kinh độ của từng nhà hàng.  Khi người dùng xem các nhà hàng trên bản đồ, trang web cần tìm kiếm tất cả các nhà hàng trong khu vực bản đồ hình chữ nhật mà người dùng hiện đang xem. Điều này đòi hỏi một truy vấn phạm vi hai chiều như sau:

```
SELECT * FROM restaurants WHERE latitude  > 51.4946 AND latitude  < 51.5079
                            AND longitude > -0.1162 AND longitude < -0.1004;
```

Chỉ mục cây B hoặc cây LSM tiêu chuẩn không thể trả lời loại truy vấn đó một cách hiệu quả: nó có thể cung cấp cho bạn tất cả các nhà hàng ở một phạm vi vĩ độ (nhưng ở bất kỳ kinh độ nào) hoặc tất cả các nhà hàng ở một phạm vi kinh độ (nhưng ở bất kỳ đâu giữa cực Bắc và Nam), nhưng không phải cả hai cùng một lúc.

Một lựa chọn là dịch một vị trí hai chiều thành một số bằng cách sử dụng đường cong lấp đầy khoảng trống, sau đó sử dụng chỉ mục cây B thông thường \[34\]. Thông thường hơn, các chỉ mục không gian chuyên biệt như cây R được sử dụng.  Ví dụ: PostGIS triển khai các chỉ mục không gian địa lý dưới dạng cây R bằng cách sử dụng cơ sở lập chỉ mục Cây tìm kiếm tổng quát của PostgreSQL \[35\]. Chúng tôi không có chỗ để mô tả chi tiết về cây R ở đây, nhưng có rất nhiều tài liệu về chúng.

Một ý tưởng thú vị là các chỉ mục đa chiều không chỉ dành cho các vị trí địa lý. Ví dụ: trên trang web thương mại điện tử, bạn có thể sử dụng chỉ mục ba chiều theo các kích thước (*đỏ*, *xanh lục*, *xanh lam*) để tìm kiếm sản phẩm trong một phạm vi màu nhất định hoặc trong cơ sở dữ liệu quan sát thời tiết, bạn có thể có chỉ mục hai chiều chỉ mục về (*ngày*,  *nhiệt độ*) để tìm kiếm hiệu quả tất cả các quan sát trong năm 2013 khi nhiệt độ nằm trong khoảng từ 25 đến 30℃. Với chỉ mục một chiều, bạn sẽ phải quét qua tất cả các bản ghi từ năm 2013 (bất kể nhiệt độ) và sau đó lọc chúng theo nhiệt độ hoặc ngược lại. Chỉ mục 2D có thể thu hẹp đồng thời theo dấu thời gian và nhiệt độ. Kỹ thuật này được HyperDex sử dụng \[36\].

**Tìm kiếm toàn văn và chỉ mục mờ** Tất cả các chỉ mục được thảo luận cho đến nay đều giả định rằng bạn có dữ liệu chính xác và cho phép bạn truy vấn các giá trị chính xác của khóa hoặc một phạm vi giá trị của khóa theo thứ tự sắp xếp. Điều họ không cho phép bạn làm là tìm kiếm các khóa *tương tự*, chẳng hạn như các từ sai chính tả. Truy vấn *mờ* như vậy đòi hỏi các kỹ thuật khác nhau. Ví dụ: các công cụ tìm kiếm toàn văn bản thường cho phép mở rộng tìm kiếm một từ để bao gồm các từ đồng nghĩa của từ đó, bỏ qua các biến thể ngữ pháp của từ và tìm kiếm sự xuất hiện của các từ gần nhau trong cùng một tài liệu và hỗ trợ nhiều tính năng khác phụ thuộc vào phân tích ngôn ngữ của văn bản. Để xử lý lỗi chính tả trong tài liệu hoặc truy vấn, Lucene có thể tìm kiếm văn bản cho các từ trong một khoảng cách chỉnh sửa nhất định (khoảng cách chỉnh sửa là 1 có nghĩa là một chữ cái đã được thêm, xóa hoặc thay thế) \[37\].

Như đã đề cập trong “Tạo cây LSM từ SSTables” ở trang 78, Lucene sử dụng cấu trúc giống SSTable cho từ điển thuật ngữ của nó.  Cấu trúc này yêu cầu một chỉ mục nhỏ trong bộ nhớ để cho biết các truy vấn tại vị trí nào trong tệp được sắp xếp mà chúng cần tìm khóa.  Trong LevelDB, chỉ mục trong bộ nhớ này là tập hợp thưa thớt của một số khóa, nhưng trong Lucene, chỉ mục trong bộ nhớ là một máy tự động trạng thái hữu hạn đối với các ký tự trong khóa, tương tự như *trie* \[38\]. Máy tự động này có thể được chuyển đổi thành *máy tự động Levenshtein*, hỗ trợ tìm kiếm hiệu quả các từ trong khoảng cách chỉnh sửa nhất định \[39\].

Các kỹ thuật tìm kiếm mờ khác đi theo hướng phân loại tài liệu và học máy. Xem sách giáo khoa tìm kiếm thông tin để biết thêm chi tiết \[ví dụ: 40\].

### Giữ mọi thứ trong bộ nhớ

Các cấu trúc dữ liệu được thảo luận cho đến nay trong chương này đều là câu trả lời cho những hạn chế của đĩa.  So với bộ nhớ chính, việc xử lý đĩa rất khó khăn.  Với cả đĩa từ và SSD, dữ liệu trên đĩa cần phải được sắp xếp cẩn thận nếu bạn muốn có hiệu suất đọc và ghi tốt.  Tuy nhiên, chúng tôi chấp nhận sự bất tiện này vì đĩa có hai ưu điểm đáng kể: chúng bền (nội dung của chúng không bị mất nếu tắt nguồn) và chúng có chi phí trên mỗi gigabyte thấp hơn RAM.

Khi RAM trở nên rẻ hơn, đối số giá mỗi gigabyte bị xói mòn. Nhiều tập dữ liệu đơn giản là không lớn đến thế, vì vậy việc giữ chúng hoàn toàn trong bộ nhớ là hoàn toàn khả thi.

được phân phối đồng đều trên một số máy.  Điều này đã dẫn đến sự phát triển của  *cơ* *sở dữ liệu trong bộ nhớ*.

Một số kho lưu trữ khóa-giá trị trong bộ nhớ, chẳng hạn như Memcached, chỉ nhằm mục đích sử dụng bộ nhớ đệm, trong đó dữ liệu có thể bị mất nếu máy được khởi động lại. Nhưng các cơ sở dữ liệu trong bộ nhớ khác hướng tới độ bền, có thể đạt được bằng phần cứng đặc biệt (chẳng hạn như RAM chạy bằng pin), bằng cách ghi nhật ký các thay đổi vào đĩa, bằng cách ghi ảnh chụp nhanh định kỳ vào đĩa hoặc bằng cách sao chép trạng thái trong bộ nhớ sang các máy khác. Khi cơ sở dữ liệu trong bộ nhớ được khởi động lại, nó cần tải lại trạng thái từ đĩa hoặc qua mạng từ một bản sao (trừ khi sử dụng phần cứng đặc biệt). Mặc dù ghi vào đĩa nhưng nó vẫn là cơ sở dữ liệu trong bộ nhớ vì đĩa chỉ được sử dụng làm nhật ký chỉ bổ sung để đảm bảo độ bền và các lần đọc được cung cấp hoàn toàn từ bộ nhớ. Việc ghi vào đĩa cũng có những ưu điểm về vận hành: các tập tin trên đĩa có thể dễ dàng được sao lưu, kiểm tra và phân tích bởi các tiện ích bên ngoài.

Các sản phẩm như VoltDB, MemSQL và Oracle TimesTen là cơ sở dữ liệu trong bộ nhớ với mô hình quan hệ và các nhà cung cấp tuyên bố rằng họ có thể cung cấp những cải tiến hiệu suất lớn bằng cách loại bỏ tất cả chi phí liên quan đến việc quản lý cấu trúc dữ liệu trên đĩa \[41, 42\].  RAMCloud là một kho lưu trữ khóa-giá trị trong bộ nhớ, mã nguồn mở có độ bền cao (sử dụng cách tiếp cận có cấu trúc nhật ký cho dữ liệu trong bộ nhớ cũng như dữ liệu trên đĩa) \[43\]. Redis và Couchbase có độ bền yếu do ghi vào đĩa không đồng bộ.

Ngược lại, lợi thế về hiệu suất của cơ sở dữ liệu trong bộ nhớ không phải do chúng không cần đọc từ đĩa. Ngay cả một công cụ lưu trữ dựa trên đĩa cũng có thể không bao giờ cần đọc từ đĩa nếu bạn có đủ bộ nhớ, vì hệ điều hành vẫn lưu trữ các khối đĩa được sử dụng gần đây trong bộ nhớ. Đúng hơn, chúng có thể nhanh hơn vì chúng có thể tránh được chi phí mã hóa cấu trúc dữ liệu trong bộ nhớ ở dạng có thể ghi vào đĩa \[44\].

Bên cạnh hiệu suất, một lĩnh vực thú vị khác dành cho cơ sở dữ liệu trong bộ nhớ là cung cấp các mô hình dữ liệu khó triển khai với các chỉ mục dựa trên đĩa.  Ví dụ: Redis cung cấp giao diện giống cơ sở dữ liệu cho các cấu trúc dữ liệu khác nhau như hàng đợi và bộ ưu tiên. Bởi vì nó giữ tất cả dữ liệu trong bộ nhớ nên việc thực hiện nó tương đối đơn giản.

Nghiên cứu gần đây chỉ ra rằng kiến trúc cơ sở dữ liệu trong bộ nhớ có thể được mở rộng để hỗ trợ các tập dữ liệu lớn hơn bộ nhớ khả dụng mà không phải gánh lại chi phí chung của kiến trúc tập trung vào đĩa \[45\]. Cách tiếp cận được gọi là *chống bộ* *nhớ đệm* hoạt động bằng cách chuyển dữ liệu ít được sử dụng gần đây nhất từ bộ nhớ sang đĩa khi không đủ bộ nhớ và tải lại dữ liệu đó vào bộ nhớ khi được truy cập lại trong tương lai.  Điều này tương tự như những gì hệ điều hành thực hiện với bộ nhớ ảo và tệp hoán đổi, nhưng cơ sở dữ liệu có thể quản lý bộ nhớ hiệu quả hơn hệ điều hành vì nó có thể hoạt động ở mức độ chi tiết của từng bản ghi thay vì toàn bộ trang bộ nhớ. Cái này

Tuy nhiên, cách tiếp cận này vẫn yêu cầu các chỉ mục phải nằm hoàn toàn trong bộ nhớ (như ví dụ về Bitcask ở đầu chương).

Những thay đổi tiếp theo về thiết kế công cụ lưu trữ có thể sẽ cần thiết nếu các công nghệ  *bộ nhớ cố định* (NVM) được áp dụng rộng rãi hơn \[46\]. Hiện tại, đây là một lĩnh vực nghiên cứu mới nhưng đáng để mắt tới trong tương lai.

## Xử lý giao dịch hoặc phân tích?

Trong những ngày đầu của quá trình xử lý dữ liệu kinh doanh, việc ghi vào cơ sở dữ liệu thường tương ứng với một  *giao dịch thương mại* diễn ra: bán hàng, đặt hàng với nhà cung cấp, trả lương cho nhân viên, v.v. Khi cơ sở dữ liệu mở rộng sang các lĩnh vực không liên quan đến việc đổi tiền, thuật ngữ  *giao dịch* vẫn bị mắc kẹt, đề cập đến một nhóm các lần đọc và ghi tạo thành một đơn vị logic.

Một giao dịch không nhất thiết phải có các thuộc tính ACID (tính nguyên tử, tính nhất quán, tính cô lập và độ bền).  *Xử lý giao dịch* chỉ có nghĩa là cho phép khách hàng thực hiện các thao tác đọc và ghi có độ trễ thấp— trái ngược với các công việc  *xử lý hàng loạt* chỉ chạy định kỳ (ví dụ: một lần mỗi ngày).  Chúng ta thảo luận về các thuộc tính ACID trong Chương 7 và xử lý hàng loạt trong Chương 10. Mặc dù cơ sở dữ liệu bắt đầu được sử dụng cho nhiều loại dữ liệu khác nhau—bình luận trên các bài đăng trên blog, hành động trong trò chơi, danh bạ trong sổ địa chỉ, v.v.—mô hình truy cập cơ bản vẫn tương tự như xử lý các giao dịch kinh doanh.  Một ứng dụng thường tra cứu một số lượng nhỏ bản ghi theo một khóa nào đó bằng cách sử dụng chỉ mục.  Các bản ghi được chèn hoặc cập nhật dựa trên thông tin đầu vào của người dùng.  Vì các ứng dụng này có tính tương tác nên mẫu truy cập được gọi là *xử lý giao dịch trực tuyến* (OLTP).

Tuy nhiên, cơ sở dữ liệu cũng bắt đầu được sử dụng ngày càng nhiều cho *phân tích* *dữ liệu*, với các kiểu truy cập rất khác nhau.  Thông thường, truy vấn phân tích cần quét qua một số lượng lớn bản ghi, chỉ đọc một vài cột trên mỗi bản ghi và tính toán số liệu thống kê tổng hợp (chẳng hạn như số lượng, tổng hoặc trung bình) thay vì trả về dữ liệu thô cho người dùng.  Ví dụ: nếu dữ liệu của bạn là bảng giao dịch bán hàng thì truy vấn phân tích có thể là:

- Tổng doanh thu của mỗi cửa hàng của chúng tôi trong tháng 1 là bao nhiêu?
- Chúng ta đã bán được bao nhiêu quả chuối hơn bình thường trong đợt khuyến mãi mới nhất?
- Thương hiệu thức ăn trẻ em nào thường được mua cùng với tã lót thương hiệu X?

Những truy vấn này thường được các nhà phân tích kinh doanh viết và đưa vào các báo cáo giúp ban quản lý công ty đưa ra quyết định tốt hơn (*thông tin kinh doanh*). Để phân biệt mô hình sử dụng cơ sở dữ liệu này với xử lý giao dịch, nó được gọi là *xử lý phân tích trực tuyến* (OLAP) \[47\].iv Sự khác biệt giữa OLTP và OLAP không phải lúc nào cũng rõ ràng, nhưng một số đặc điểm điển hình được liệt kê trong Bảng 3-1.

*Bảng 3-1. So sánh đặc điểm xử lý giao dịch với hệ thống phân tích* **Tài sản** **Hệ thống xử lý giao dịch (OLTP)** **Hệ thống phân tích (OLAP)** Mẫu đọc chính Số lượng bản ghi nhỏ cho mỗi truy vấn, được tìm nạp theo khóa Tổng hợp trên số lượng lớn hồ sơ Mẫu viết chính Truy cập ngẫu nhiên, ghi có độ trễ thấp từ đầu vào của người dùng Nhập hàng loạt (ETL) hoặc luồng sự kiện Chủ yếu được sử dụng bởi Người dùng cuối/khách hàng, thông qua ứng dụng web Nhà phân tích nội bộ, để hỗ trợ quyết định Dữ liệu nào thể hiện Trạng thái dữ liệu mới nhất (thời điểm hiện tại) Lịch sử các sự kiện xảy ra theo thời gian Kích thước tập dữ liệu Gigabyte sang terabyte Terabyte sang petabyte

Lúc đầu, các cơ sở dữ liệu giống nhau được sử dụng cho cả truy vấn phân tích và xử lý giao dịch.  SQL tỏ ra khá linh hoạt về mặt này: nó hoạt động tốt với các truy vấn loại OLTP cũng như các truy vấn loại OLAP. Tuy nhiên, vào cuối những năm 1980 và đầu những năm 1990, các công ty có xu hướng ngừng sử dụng hệ thống OLTP của họ cho mục đích phân tích và thay vào đó chạy phân tích trên một cơ sở dữ liệu riêng biệt. Cơ sở dữ liệu riêng biệt này được gọi là *kho dữ liệu*.

## Kho dữ liệu

Một doanh nghiệp có thể có hàng tá hệ thống xử lý giao dịch khác nhau: hệ thống hỗ trợ trang web hướng tới khách hàng, hệ thống kiểm soát điểm bán hàng (thanh toán) trong các cửa hàng thực tế, theo dõi hàng tồn kho trong kho, lập kế hoạch lộ trình cho phương tiện, quản lý nhà cung cấp, quản lý nhân viên, v.v. Mỗi hệ thống này đều phức tạp và cần một nhóm người để duy trì nó, vì vậy các hệ thống hầu như hoạt động độc lập với nhau.

Các hệ thống OLTP này thường được mong đợi là có tính sẵn sàng cao và xử lý các giao dịch với độ trễ thấp vì chúng thường rất quan trọng đối với hoạt động của doanh nghiệp. Do đó, quản trị viên cơ sở dữ liệu bảo vệ chặt chẽ cơ sở dữ liệu OLTP của họ. Họ thường miễn cưỡng để các nhà phân tích kinh doanh chạy các truy vấn phân tích đặc biệt trên cơ sở dữ liệu OLTP, vì những truy vấn đó thường tốn kém, quét phần lớn tập dữ liệu, có thể gây tổn hại đến hiệu suất của các giao dịch thực hiện đồng thời.

iv. The meaning of *online* in OLAP is unclear; it probably refers to the fact that queries are not just for prede‐ fined reports, but that analysts use the OLAP system interactively for explorative queries.

**Transaction Processing or Analytics?** **|** **91**

Ngược lại, *kho dữ liệu* là một cơ sở dữ liệu riêng biệt mà các nhà phân tích có thể truy vấn theo nội dung cốt lõi của họ mà không ảnh hưởng đến hoạt động OLTP \[48\]. Kho dữ liệu chứa bản sao dữ liệu chỉ đọc trong tất cả các hệ thống OLTP khác nhau trong công ty. Dữ liệu được trích xuất từ cơ sở dữ liệu OLTP (sử dụng kết xuất dữ liệu định kỳ hoặc luồng cập nhật liên tục), được chuyển thành lược đồ thân thiện với phân tích, được làm sạch và sau đó được tải vào kho dữ liệu.  Quá trình lấy dữ liệu vào kho này được gọi là  *Trích xuất–Chuyển đổi–Tải* (ETL) và được minh họa trong Hình 3-8.

![Hình](/img/p114-25.jpg)

*Hình 3-8. Phác thảo đơn giản hóa ETL vào kho dữ liệu.*

Kho dữ liệu hiện nay hầu như đều có ở các doanh nghiệp lớn, nhưng ở các công ty nhỏ thì hầu như chưa từng có.  Điều này có thể là do hầu hết các công ty nhỏ không có nhiều hệ thống OLTP khác nhau và hầu hết các công ty nhỏ đều có một lượng dữ liệu nhỏ—đủ nhỏ để có thể truy vấn trong cơ sở dữ liệu SQL thông thường hoặc thậm chí được phân tích trong bảng tính.  Trong một công ty lớn, cần phải gánh vác rất nhiều công việc nặng nhọc để làm những việc đơn giản trong một công ty nhỏ.

Lợi thế lớn của việc sử dụng kho dữ liệu riêng biệt, thay vì truy vấn trực tiếp các hệ thống OLTP để phân tích, là kho dữ liệu có thể được tối ưu hóa cho các mẫu truy cập phân tích. Hoá ra là các thuật toán lập chỉ mục được thảo luận trong nửa đầu của chương này hoạt động tốt cho OLTP, nhưng lại không tốt trong việc trả lời các truy vấn phân tích.

Trong phần còn lại của chương này, chúng ta sẽ xem xét các công cụ lưu trữ được tối ưu hóa cho hoạt động phân tích.

### Sự khác biệt giữa cơ sở dữ liệu OLTP và kho dữ liệu

Mô hình dữ liệu của kho dữ liệu phổ biến nhất là mô hình quan hệ, vì SQL thường phù hợp với các truy vấn phân tích. Có nhiều công cụ phân tích dữ liệu đồ họa tạo ra các truy vấn SQL, trực quan hóa kết quả và cho phép các nhà phân tích khám phá dữ liệu (thông qua các thao tác như *truy sâu* và *cắt và cắt nhỏ*).

Nhìn bề ngoài, kho dữ liệu và cơ sở dữ liệu OLTP quan hệ trông giống nhau vì cả hai đều có giao diện truy vấn SQL. Tuy nhiên, phần bên trong của hệ thống có thể trông khá khác nhau vì chúng được tối ưu hóa cho các mẫu truy vấn rất khác nhau. Nhiều nhà cung cấp cơ sở dữ liệu hiện tập trung vào việc hỗ trợ khối lượng công việc xử lý giao dịch hoặc phân tích, chứ không phải cả hai.

Một số cơ sở dữ liệu, chẳng hạn như Microsoft SQL Server và SAP HANA, có hỗ trợ xử lý giao dịch và lưu trữ dữ liệu trong cùng một sản phẩm. Tuy nhiên, chúng ngày càng trở thành hai công cụ lưu trữ và truy vấn riêng biệt, có thể truy cập được thông qua giao diện SQL chung \[49, 50, 51\].

Các nhà cung cấp kho dữ liệu như Teradata, Vertica, SAP HANA và ParAccel thường bán hệ thống của họ theo giấy phép thương mại đắt tiền.  Amazon RedShift là phiên bản lưu trữ của ParAccel.  Gần đây hơn, rất nhiều dự án SQL-on-Hadoop mã nguồn mở đã xuất hiện; họ còn trẻ nhưng đang hướng tới cạnh tranh với các hệ thống kho dữ liệu thương mại.  Chúng bao gồm Apache Hive, Spark SQL, Cloudera Impala, Facebook Presto, Apache Tajo và Apache Drill \[52, 53\]. Một số trong số chúng dựa trên ý tưởng từ Dremel của Google \[54\].

## Sao và bông tuyết: Lược đồ phân tích

Như đã khám phá trong Chương 2, nhiều mô hình dữ liệu khác nhau được sử dụng trong lĩnh vực xử lý giao dịch, tùy thuộc vào nhu cầu của ứng dụng.  Mặt khác, trong phân tích, các mô hình dữ liệu ít đa dạng hơn nhiều. Nhiều kho dữ liệu được sử dụng theo kiểu khá công thức, được gọi là  *lược đồ sao* (còn được gọi là  *mô hình hóa thứ* *nguyên* \[55\]).

Lược đồ ví dụ trong Hình 3-9 hiển thị kho dữ liệu có thể tìm thấy tại một cửa hàng bán lẻ tạp hóa. Ở trung tâm của lược đồ là cái gọi là *bảng dữ kiện* (trong ví dụ này, nó được gọi là `fact_sales`). Mỗi hàng của bảng dữ kiện thể hiện một sự kiện xảy ra tại một thời điểm cụ thể (ở đây, mỗi hàng thể hiện việc mua sản phẩm của khách hàng). Nếu chúng tôi đang phân tích lưu lượng truy cập trang web thay vì doanh số bán lẻ thì mỗi hàng có thể biểu thị một lượt xem trang hoặc một lần nhấp chuột của người dùng.

**Transaction Processing or Analytics?** **|** **93**

![Hình](/img/p116-26.jpg)

*Hình 3-9. Ví dụ về lược đồ sao để sử dụng trong kho dữ liệu.*

Thông thường, các sự kiện được ghi lại dưới dạng các sự kiện riêng lẻ, vì điều này cho phép phân tích sau này linh hoạt tối đa. Tuy nhiên, điều này có nghĩa là bảng sự kiện có thể trở nên cực kỳ lớn.  Một doanh nghiệp lớn như Apple, Walmart hay eBay có thể có hàng chục petabyte lịch sử giao dịch trong kho dữ liệu của mình, hầu hết trong số đó thực tế là các bảng \[56\]. Một số cột trong bảng sự kiện là các thuộc tính, chẳng hạn như giá bán sản phẩm và chi phí mua sản phẩm đó từ nhà cung cấp (cho phép tính toán tỷ suất lợi nhuận).  Các cột khác trong bảng dữ kiện là các tham chiếu khóa ngoại tới các bảng khác, được gọi là *bảng thứ nguyên*. Vì mỗi hàng trong bảng dữ kiện đại diện cho một sự kiện nên các thứ nguyên thể hiện *ai*, *cái gì*, *ở đâu*, *khi nào*, *như thế nào* và *tại sao* của sự kiện.

Ví dụ, trong Hình 3-9, một trong các tham số là sản phẩm đã được bán. Mỗi hàng trong bảng `dim_product` đại diện cho một loại sản phẩm được bán, bao gồm đơn vị lưu kho (SKU), mô tả, tên thương hiệu, danh mục, hàm lượng chất béo, kích thước gói hàng, v.v. Mỗi hàng trong bảng `fact_sales` sử dụng khóa ngoại để cho biết sản phẩm nào đã được bán trong giao dịch cụ thể đó. (Để đơn giản, nếu khách hàng mua nhiều sản phẩm khác nhau cùng một lúc, chúng sẽ được thể hiện dưới dạng các hàng riêng biệt trong bảng dữ kiện.)

Ngày và giờ chẵn thường được biểu diễn bằng bảng thứ nguyên, vì điều này cho phép mã hóa thông tin bổ sung về ngày (chẳng hạn như ngày lễ), cho phép truy vấn phân biệt giữa doanh số bán hàng vào ngày lễ và không phải ngày lễ.

Cái tên “lược đồ sao” xuất phát từ thực tế là khi các mối quan hệ của bảng được trực quan hóa, bảng dữ kiện nằm ở giữa, được bao quanh bởi các bảng chiều của nó;  sự kết nối với những chiếc bàn này giống như những tia sáng của một ngôi sao.

Một biến thể của mẫu này được gọi là *lược đồ bông tuyết*, trong đó các thứ nguyên được chia nhỏ thành các thứ nguyên phụ. Ví dụ: có thể có các bảng riêng biệt cho nhãn hiệu và danh mục sản phẩm và mỗi hàng trong bảng `dim_product` có thể tham chiếu nhãn hiệu và danh mục dưới dạng khóa ngoại, thay vì lưu trữ chúng dưới dạng chuỗi trong bảng `dim_product`.  Lược đồ bông tuyết được chuẩn hóa nhiều hơn lược đồ sao, nhưng lược đồ sao thường được ưa thích hơn vì chúng đơn giản hơn cho các nhà phân tích làm việc với \[55\].

Trong một kho dữ liệu điển hình, các bảng thường rất rộng: các bảng sự kiện thường có trên 100 cột, đôi khi có tới vài trăm cột \[51\]. Bảng thứ nguyên cũng có thể rất rộng vì chúng bao gồm tất cả siêu dữ liệu có thể liên quan đến phân tích—ví dụ: bảng `dim_store` có thể bao gồm thông tin chi tiết về dịch vụ nào được cung cấp tại mỗi cửa hàng, liệu cửa hàng đó có tiệm bánh trong cửa hàng hay không, diện tích, ngày mở cửa hàng lần đầu tiên, lần tu sửa gần đây nhất là khi nào, khoảng cách từ đường cao tốc gần nhất đến đường cao tốc gần nhất, v.v. **Bộ nhớ theo cột** Nếu bạn có hàng nghìn tỷ hàng và hàng petabyte dữ liệu trong các bảng dữ kiện của mình thì việc lưu trữ và truy vấn chúng một cách hiệu quả sẽ trở thành một vấn đề đầy thách thức. Các bảng thứ nguyên thường nhỏ hơn nhiều (hàng triệu hàng), vì vậy trong phần này chúng ta sẽ tập trung chủ yếu vào việc lưu trữ dữ kiện.

Mặc dù các bảng sự kiện thường rộng hơn 100 cột, một truy vấn kho dữ liệu thông thường chỉ truy cập 4 hoặc 5 cột trong số đó cùng một lúc (`"SELECT *"` hiếm khi cần truy vấn để phân tích) \[51\].  Lấy truy vấn trong Ví dụ 3-1: nó truy cập một số lượng lớn các hàng (mỗi lần có người mua trái cây hoặc kẹo trong năm dương lịch 2013), nhưng nó chỉ cần truy cập vào ba cột của bảng `fact_sales`: `date_key`, `product_sk` và `quantity`. Truy vấn bỏ qua tất cả các cột khác.

**Column-Oriented Storage** **|** **95**

*Ví dụ 3-1. Phân tích xem mọi người có xu hướng mua trái cây tươi hay kẹo nhiều* *hơn tùy theo ngày trong tuần*

```
SELECT
  dim_date.weekday, dim_product.category,
  SUM(fact_sales.quantity) AS quantity_sold
FROM fact_sales
  JOIN dim_date    ON fact_sales.date_key   = dim_date.date_key
  JOIN dim_product ON fact_sales.product_sk = dim_product.product_sk
WHERE
  dim_date.year = 2013 AND
  dim_product.category IN ('Fresh fruit', 'Candy')
GROUP BY
  dim_date.weekday, dim_product.category;
```

Làm thế nào chúng ta có thể thực hiện truy vấn này một cách hiệu quả?

Trong hầu hết các cơ sở dữ liệu OLTP, việc lưu trữ được sắp xếp theo kiểu *hướng* *hàng*: tất cả các giá trị từ một hàng của bảng được lưu trữ cạnh nhau. Cơ sở dữ liệu tài liệu cũng tương tự: toàn bộ tài liệu thường được lưu trữ dưới dạng một chuỗi byte liền kề. Bạn có thể thấy điều này trong ví dụ CSV ở Hình 3-1.

Để xử lý một truy vấn như Ví dụ 3-1, bạn có thể có các chỉ mục trên `fact_sales.date_key` và/hoặc `fact_sales.product_sk` cho công cụ lưu trữ biết nơi tìm thấy tất cả doanh số bán hàng cho một ngày cụ thể hoặc cho một sản phẩm cụ thể. Tuy nhiên, công cụ lưu trữ định hướng theo hàng vẫn cần tải tất cả các hàng đó (mỗi hàng bao gồm hơn 100 thuộc tính) từ đĩa vào bộ nhớ, phân tích cú pháp chúng và lọc ra những hàng không đáp ứng các điều kiện bắt buộc. Điều đó có thể mất một thời gian dài. Ý tưởng đằng sau *lưu trữ theo cột* rất đơn giản: không lưu trữ tất cả các giá trị từ một hàng cùng nhau mà thay vào đó hãy lưu trữ tất cả các giá trị từ mỗi *cột* cùng nhau. Nếu mỗi cột được lưu trữ trong một tệp riêng biệt, một truy vấn chỉ cần đọc và phân tích các cột được sử dụng trong truy vấn đó, điều này có thể tiết kiệm rất nhiều công việc. Nguyên tắc này được minh họa trong Hình 3-10.

Lưu trữ theo cột là cách dễ hiểu nhất trong mô hình dữ liệu quan hệ, nhưng nó cũng áp dụng tương tự cho dữ liệu phi quan hệ.  Ví dụ: Parquet \[57\] là định dạng lưu trữ cột hỗ trợ mô hình dữ liệu tài liệu, dựa trên Dremel của Google \[54\].

![Hình](/img/p119-27.jpg)

*Fihình 3-10. Lưu trữ dữ liệu quan hệ theo cột, thay vì theo hàng.*

Bố cục lưu trữ theo hướng cột dựa trên từng tệp cột chứa các hàng theo cùng thứ tự. Do đó, nếu bạn cần tập hợp lại toàn bộ một hàng, bạn có thể lấy mục nhập thứ 23 từ mỗi tệp cột riêng lẻ và ghép chúng lại với nhau để tạo thành hàng thứ 23 của bảng.

## Nén cột

Ngoài việc chỉ tải các cột cần thiết cho truy vấn từ đĩa, chúng tôi còn có thể giảm nhu cầu về thông lượng đĩa bằng cách nén dữ liệu.  May mắn thay, việc lưu trữ theo cột thường có khả năng nén rất tốt.

Hãy xem chuỗi giá trị cho từng cột trong Hình 3-10: chúng thường trông khá lặp lại, đây là dấu hiệu tốt cho việc nén. Tùy thuộc vào dữ liệu trong cột, có thể sử dụng các kỹ thuật nén khác nhau. Một kỹ thuật đặc biệt hiệu quả trong kho dữ liệu là *mã hóa* *bitmap*, được minh họa trong Hình 3-11.

**Column-Oriented Storage** **|** **97**

![Hình](/img/p120-28.jpg)

*Hình 3-11. Bộ lưu trữ được nén, lập chỉ mục bitmap của một cột duy nhấtphút.*

Thông thường, số lượng giá trị riêng biệt trong một cột là nhỏ so với số lượng hàng (ví dụ: một nhà bán lẻ có thể có hàng tỷ giao dịch bán hàng nhưng chỉ có 100.000 sản phẩm riêng biệt). Bây giờ chúng ta có thể lấy một cột có *n* giá trị riêng biệt và biến nó thành *n* bitmap riêng biệt: một bitmap cho mỗi giá trị riêng biệt, với một bit cho mỗi hàng. Bit là 1 nếu hàng có giá trị đó và 0 nếu không.

Nếu  *n* rất nhỏ (ví dụ: cột  *quốc gia* có thể có khoảng 200 giá trị riêng biệt), thì những ảnh bitmap đó có thể được lưu trữ với một bit trên mỗi hàng.  Nhưng nếu  *n* lớn hơn thì sẽ có rất nhiều số 0 trong hầu hết các bitmap (chúng tôi nói rằng chúng *thưa thớt*). Trong trường hợp đó, các ảnh bitmap có thể được mã hóa theo thời gian chạy bổ sung, như minh họa ở cuối Hình 3-11. Điều này có thể làm cho việc mã hóa một cột trở nên nhỏ gọn đáng kể. Các chỉ mục bitmap như thế này rất phù hợp với các loại truy vấn phổ biến trong kho dữ liệu. Ví dụ:

```
WHERE product_sk IN (30, 68, 69):
```

Tải ba bitmap cho `product_sk = 30`, `product_sk = 68` và `product_sk` `= 69` và tính toán *HOẶC* theo bit của ba bitmap, việc này có thể được thực hiện rất hiệu quả.

```
WHERE product_sk = 31 AND store_sk = 3:
```

Tải các bitmap cho `product_sk = 31` và `store_sk = 3` và tính toán *AND* theo bit. Điều này có tác dụng vì các cột chứa các hàng theo cùng thứ tự, do đó bit thứ *k* trong bitmap của một cột tương ứng với cùng một hàng với bit thứ *k* trong bitmap của cột khác.

Ngoài ra còn có nhiều sơ đồ nén khác cho các loại dữ liệu khác nhau, nhưng chúng tôi sẽ không đi sâu vào chi tiết—xem \[58\] để biết tổng quan.

### Bộ lưu trữ theo cột và họ cột

Cassandra và HBase có khái niệm về  *họ cột* mà họ kế thừa từ Bigtable \[9\]. Tuy nhiên, sẽ rất sai lầm khi gọi chúng là hướng cột: trong mỗi họ cột, chúng lưu trữ tất cả các cột từ một hàng cùng với khóa hàng và chúng không sử dụng tính năng nén cột.  Vì vậy, mô hình Bigtable vẫn chủ yếu theo định hướng hàng.

### Băng thông bộ nhớ và xử lý vector hóa

Đối với các truy vấn kho dữ liệu cần quét qua hàng triệu hàng, điểm nghẽn lớn là băng thông để lấy dữ liệu từ đĩa vào bộ nhớ.  Tuy nhiên, đó không phải là nút thắt duy nhất. Các nhà phát triển cơ sở dữ liệu phân tích cũng lo lắng về việc sử dụng hiệu quả băng thông từ bộ nhớ chính vào bộ đệm CPU, tránh các dự đoán sai nhánh và bong bóng trong đường dẫn xử lý lệnh CPU và tận dụng các lệnh một lệnh-đa dữ liệu (SIMD) trong các CPU hiện đại \[59, 60\].

Bên cạnh việc giảm khối lượng dữ liệu cần được tải từ đĩa, bố cục lưu trữ theo cột cũng rất tốt để sử dụng hiệu quả chu kỳ CPU.  Ví dụ: công cụ truy vấn có thể lấy một đoạn dữ liệu cột nén vừa khít với bộ nhớ đệm L1 của CPU và lặp qua nó theo một vòng lặp chặt chẽ (nghĩa là không có lệnh gọi hàm nào).  CPU có thể thực thi vòng lặp như vậy nhanh hơn nhiều so với mã yêu cầu nhiều lệnh gọi hàm và điều kiện cho mỗi bản ghi được xử lý. Nén cột cho phép nhiều hàng hơn từ một cột phù hợp với cùng một lượng bộ nhớ đệm L1.  Các toán tử, chẳng hạn như  *AND* và  *OR* theo bit được mô tả trước đây, có thể được thiết kế để hoạt động trực tiếp trên các khối dữ liệu cột được nén như vậy. Kỹ thuật này được gọi là *xử lý vector hóa* \[58, 49\].

### Thứ tự sắp xếp trong bộ nhớ cột

Trong kho lưu trữ theo cột, việc các hàng được lưu trữ theo thứ tự nào không nhất thiết quan trọng. Dễ dàng nhất là lưu trữ chúng theo thứ tự chúng được chèn vào, vì khi đó việc chèn một hàng mới chỉ có nghĩa là thêm vào từng tệp cột. Tuy nhiên, chúng ta có thể chọn áp đặt một mệnh lệnh, giống như chúng ta đã làm với SSTable trước đây và sử dụng mệnh lệnh đó làm cơ chế lập chỉ mục.

**Column-Oriented Storage** **|** **99**

Lưu ý rằng sẽ không có ý nghĩa gì nếu sắp xếp từng cột một cách độc lập vì khi đó chúng ta sẽ không còn biết mục nào trong các cột thuộc cùng một hàng. Chúng tôi chỉ có thể xây dựng lại một hàng vì chúng tôi biết rằng mục thứ *k* trong một cột thuộc cùng hàng với mục thứ *k* trong một cột khác.

Đúng hơn, dữ liệu cần được sắp xếp toàn bộ hàng cùng một lúc, mặc dù dữ liệu được lưu trữ theo cột.  Quản trị viên cơ sở dữ liệu có thể chọn các cột để sắp xếp bảng bằng cách sử dụng kiến thức của họ về các truy vấn phổ biến.  Ví dụ: nếu các truy vấn thường nhắm mục tiêu phạm vi ngày, chẳng hạn như tháng trước, thì việc đặt `date_key` làm khóa sắp xếp đầu tiên là hợp lý. Sau đó, trình tối ưu hóa truy vấn chỉ có thể quét các hàng từ tháng trước, việc này sẽ nhanh hơn nhiều so với việc quét tất cả các hàng. Cột thứ hai có thể xác định thứ tự sắp xếp của bất kỳ hàng nào có cùng giá trị trong cột đầu tiên.  Ví dụ: nếu `date_key` là khóa sắp xếp đầu tiên trong Hình 3-10, thì `product_sk` là khóa sắp xếp thứ hai có thể hợp lý để tất cả doanh số bán hàng cho cùng một sản phẩm trong cùng một ngày sẽ được nhóm lại với nhau trong kho. Điều đó sẽ giúp ích cho các truy vấn cần nhóm hoặc lọc doanh số bán hàng theo sản phẩm trong một phạm vi ngày nhất định. Một ưu điểm khác của thứ tự sắp xếp là nó có thể giúp nén các cột. Nếu cột sắp xếp chính không có nhiều giá trị riêng biệt thì sau khi sắp xếp, nó sẽ có các chuỗi dài trong đó cùng một giá trị được lặp lại nhiều lần trong một hàng. Một mã hóa độ dài chạy đơn giản, như chúng tôi đã sử dụng cho ảnh bitmap trong Hình 3-11, có thể nén cột đó xuống vài kilobyte—ngay cả khi bảng có hàng tỷ hàng.

Hiệu ứng nén đó mạnh nhất ở phím sắp xếp đầu tiên. Các khóa sắp xếp thứ hai và thứ ba sẽ lộn xộn hơn và do đó không có các giá trị lặp lại dài như vậy. Các cột ở phía dưới mức độ ưu tiên sắp xếp xuất hiện theo thứ tự cơ bản là ngẫu nhiên, vì vậy chúng có thể sẽ không nén được. Nhưng việc sắp xếp một số cột đầu tiên vẫn là một chiến thắng chung.

**Một số thứ tự sắp xếp khác nhau** Một phần mở rộng thông minh của ý tưởng này đã được giới thiệu trong C-Store và được áp dụng trong kho dữ liệu thương mại Vertica \[61, 62\]. Các truy vấn khác nhau được hưởng lợi từ thứ tự sắp xếp khác nhau, vậy tại sao không lưu trữ cùng một dữ liệu được sắp xếp theo *một số* cách khác nhau? Dù sao thì dữ liệu cũng cần được sao chép sang nhiều máy để bạn không bị mất dữ liệu nếu một máy bị lỗi.  Bạn cũng có thể lưu trữ dữ liệu dư thừa được sắp xếp theo nhiều cách khác nhau để khi xử lý truy vấn, bạn có thể sử dụng phiên bản phù hợp nhất với mẫu truy vấn.

Việc có nhiều đơn hàng sắp xếp trong cửa hàng hướng theo cột hơi giống với việc có nhiều chỉ mục phụ trong cửa hàng hướng theo hàng. Nhưng sự khác biệt lớn là kho lưu trữ theo hàng giữ mỗi hàng ở một nơi (trong tệp heap hoặc chỉ mục được nhóm) và các chỉ mục phụ chỉ chứa các con trỏ tới các hàng phù hợp.  Trong kho lưu trữ cột, thông thường không có bất kỳ con trỏ nào tới dữ liệu ở nơi khác, chỉ có các cột chứa giá trị.

### Ghi vào bộ nhớ định hướng theo cột

Những tối ưu hóa này có ý nghĩa trong kho dữ liệu vì hầu hết tải bao gồm các truy vấn chỉ đọc lớn do các nhà phân tích thực hiện.  Lưu trữ, nén và sắp xếp theo cột đều giúp làm cho các truy vấn đọc đó nhanh hơn. Tuy nhiên, chúng có nhược điểm là làm cho việc viết trở nên khó khăn hơn.

Cách tiếp cận cập nhật tại chỗ, như sử dụng cây B, không thể thực hiện được với các cột nén. Nếu bạn muốn chèn một hàng vào giữa một bảng đã được sắp xếp, rất có thể bạn sẽ phải ghi lại tất cả các tệp cột.  Vì các hàng được xác định theo vị trí của chúng trong một cột nên thao tác chèn phải cập nhật tất cả các cột một cách nhất quán.

May mắn thay, chúng ta đã thấy một giải pháp tốt ở phần trước của chương này: cây LSM. Tất cả các thao tác ghi trước tiên sẽ được chuyển đến kho lưu trữ trong bộ nhớ, nơi chúng được thêm vào cấu trúc đã sắp xếp và chuẩn bị ghi vào đĩa.  Việc lưu trữ trong bộ nhớ được định hướng theo hàng hay theo cột không quan trọng.  Khi đã tích lũy đủ số lần ghi, chúng sẽ được hợp nhất với các tệp cột trên đĩa và được ghi hàng loạt vào các tệp mới. Đây thực chất là những gì Vertica làm \[62\].

Các truy vấn cần kiểm tra cả dữ liệu cột trên đĩa và dữ liệu được ghi gần đây vào bộ nhớ và kết hợp cả hai. Tuy nhiên, trình tối ưu hóa truy vấn sẽ ẩn sự khác biệt này với người dùng.  Theo quan điểm của nhà phân tích, dữ liệu đã được sửa đổi bằng cách chèn, cập nhật hoặc xóa sẽ ngay lập tức được phản ánh trong các truy vấn tiếp theo.

### Tổng hợp: Khối dữ liệu và Chế độ xem cụ thể hóa

Không phải mọi kho dữ liệu đều nhất thiết phải là kho lưu trữ theo cột: cơ sở dữ liệu hướng hàng truyền thống và một số kiến trúc khác cũng được sử dụng. Tuy nhiên, lưu trữ theo cột có thể nhanh hơn đáng kể đối với các truy vấn phân tích đặc biệt, do đó nó nhanh chóng trở nên phổ biến \[51, 63\].

Một khía cạnh khác của kho dữ liệu đáng được đề cập ngắn gọn là  *các tập hợp cụ thể hóa*. Như đã thảo luận trước đó, các truy vấn kho dữ liệu thường liên quan đến hàm tổng hợp, chẳng hạn như `COUNT`, `SUM`, `AVG`, `MIN` hoặc `MAX` trong SQL. Nếu cùng một tập hợp được sử dụng bởi nhiều truy vấn khác nhau, việc xem xét dữ liệu thô mỗi lần có thể sẽ lãng phí. Tại sao không lưu vào bộ nhớ đệm một số số lượng hoặc tổng mà các truy vấn sử dụng thường xuyên nhất? Một cách để tạo bộ đệm như vậy là *chế độ xem cụ thể hóa*. Trong mô hình dữ liệu quan hệ, nó thường được định nghĩa giống như một khung nhìn tiêu chuẩn (ảo): một đối tượng giống như bảng có nội dung là kết quả của một số truy vấn. Sự khác biệt là chế độ xem cụ thể hóa là bản sao thực tế của kết quả truy vấn, được ghi vào đĩa, trong khi chế độ xem ảo chỉ là lối tắt để ghi truy vấn. Khi bạn đọc từ chế độ xem ảo, công cụ SQL sẽ mở rộng nó thành truy vấn cơ bản của chế độ xem một cách nhanh chóng và sau đó xử lý truy vấn mở rộng. Khi dữ liệu cơ bản thay đổi, chế độ xem cụ thể hóa cần phải được cập nhật vì đây là bản sao dữ liệu không chuẩn hóa.  Cơ sở dữ liệu có thể thực hiện điều đó một cách tự động, nhưng

**Column-Oriented Storage** **|** **101** những cập nhật như vậy làm cho việc ghi đắt hơn, đó là lý do tại sao các chế độ xem cụ thể hóa không thường được sử dụng trong cơ sở dữ liệu OLTP.  Trong kho dữ liệu nặng về đọc, chúng có thể có ý nghĩa hơn (việc chúng có thực sự cải thiện hiệu suất đọc hay không tùy thuộc vào từng trường hợp riêng lẻ).

Trường hợp đặc biệt phổ biến của chế độ xem cụ thể hóa được gọi là *khối dữ liệu* hoặc *khối OLAP* \[64\]. Đó là một mạng lưới các tập hợp được nhóm theo các kích thước khác nhau. Hình 3-12 cho thấy một ví dụ.

![Hình](/img/p124-29.jpg)

*Hình 3-12. Hai chiều của khối dữ liệu, tổng hợp dữ liệu bằng cách tính tổng.*

Bây giờ hãy tưởng tượng rằng mỗi thực tế chỉ có khóa ngoại cho hai bảng chiều—trong Hình 3-12, đó là *ngày* và *sản phẩm*. Bây giờ bạn có thể vẽ bảng hai chiều, với ngày dọc theo một trục và sản phẩm dọc theo trục kia. Mỗi ô chứa tập hợp (ví dụ: `SUM`) của một thuộc tính (ví dụ: `net_price`) của tất cả các dữ kiện có kết hợp ngày-sản phẩm đó. Sau đó, bạn có thể áp dụng cùng một cách tổng hợp dọc theo mỗi hàng hoặc cột và nhận được bản tóm tắt đã giảm đi một thứ nguyên (doanh số theo sản phẩm bất kể ngày hoặc doanh số theo ngày bất kể sản phẩm).

Nói chung, sự thật thường có nhiều hơn hai chiều.  Trong Hình 3-9 có năm chiều: ngày tháng, sản phẩm, cửa hàng, khuyến mãi và khách hàng. Thật khó để tưởng tượng một siêu khối năm chiều sẽ trông như thế nào, nhưng nguyên tắc vẫn giữ nguyên: mỗi ô chứa doanh số bán hàng cho một tổ hợp ngày-sản phẩm-cửa hàng-khuyến mãi-khách hàng cụ thể. Các giá trị này sau đó có thể được tóm tắt nhiều lần dọc theo từng chiều.

Ưu điểm của khối dữ liệu được cụ thể hóa là một số truy vấn nhất định trở nên rất nhanh vì chúng đã được tính toán trước một cách hiệu quả.  Ví dụ, nếu bạn muốn biết tổng doanh số bán hàng trên mỗi cửa hàng ngày hôm qua, bạn chỉ cần xem tổng số theo chiều thích hợp—không cần phải quét hàng triệu hàng.

Điểm bất lợi là khối dữ liệu không có tính linh hoạt giống như truy vấn dữ liệu thô. Ví dụ: không có cách nào để tính toán tỷ lệ doanh số bán hàng đến từ các mặt hàng có giá trên 100 USD vì giá không phải là một trong các tham số. Do đó, hầu hết các kho dữ liệu đều cố gắng giữ càng nhiều dữ liệu thô càng tốt và chỉ sử dụng các dữ liệu tổng hợp như khối dữ liệu để tăng hiệu suất cho một số truy vấn nhất định.

## Tóm tắt

Trong chương này, chúng ta đã cố gắng tìm hiểu sâu hơn về cách cơ sở dữ liệu xử lý việc lưu trữ và truy xuất. Điều gì xảy ra khi bạn lưu trữ dữ liệu trong cơ sở dữ liệu và cơ sở dữ liệu sẽ làm gì khi bạn truy vấn lại dữ liệu sau đó?

Ở mức độ cao hơn, chúng tôi thấy rằng các công cụ lưu trữ thuộc hai loại chính: những công cụ được tối ưu hóa để xử lý giao dịch (OLTP) và những công cụ được tối ưu hóa cho phân tích (OLAP). Có sự khác biệt lớn giữa các mẫu hình truy cập trong các trường hợp sử dụng đó:

- Các hệ thống OLTP thường hướng tới người dùng, điều đó có nghĩa là chúng có thể thấy một lượng lớn yêu cầu. Để xử lý tải, các ứng dụng thường chỉ chạm vào một số lượng nhỏ bản ghi trong mỗi truy vấn.  Ứng dụng yêu cầu các bản ghi bằng cách sử dụng một số loại khóa và công cụ lưu trữ sử dụng chỉ mục để tìm dữ liệu cho khóa được yêu cầu. Thời gian tìm kiếm đĩa thường là điểm nghẽn ở đây.
- Kho dữ liệu và các hệ thống phân tích tương tự ít được biết đến hơn vì chúng chủ yếu được sử dụng bởi các nhà phân tích kinh doanh chứ không phải bởi người dùng cuối.  Chúng xử lý khối lượng truy vấn thấp hơn nhiều so với hệ thống OLTP, nhưng mỗi truy vấn thường có yêu cầu rất cao, yêu cầu quét hàng triệu bản ghi trong thời gian ngắn. Băng thông ổ đĩa (không phải thời gian tìm kiếm) thường là điểm nghẽn ở đây và lưu trữ theo cột là giải pháp ngày càng phổ biến cho loại khối lượng công việc này. Về phía OLTP, chúng tôi thấy các công cụ lưu trữ từ hai trường phái tư tưởng chính:
- Trường có cấu trúc nhật ký, chỉ cho phép thêm vào tệp và xóa các tệp lỗi thời nhưng không bao giờ cập nhật tệp đã được ghi.  Bitcask, SSTables, LSM-tree, LevelDB, Cassandra, HBase, Lucene và những loại khác thuộc nhóm này.
- Trường cập nhật tại chỗ xử lý đĩa như một tập hợp các trang có kích thước cố định có thể bị ghi đè. Cây B là ví dụ lớn nhất của triết lý này, được sử dụng trong tất cả các cơ sở dữ liệu quan hệ chính và cả nhiều cơ sở dữ liệu không quan hệ.

Công cụ lưu trữ có cấu trúc nhật ký là một sự phát triển tương đối gần đây.  Ý tưởng chính của họ là biến việc ghi truy cập ngẫu nhiên thành ghi tuần tự trên đĩa một cách có hệ thống, cho phép thông lượng ghi cao hơn do đặc tính hiệu suất của ổ cứng và SSD.

Kết thúc phần OLTP, chúng tôi đã thực hiện một chuyến tham quan ngắn gọn qua một số cấu trúc lập chỉ mục phức tạp hơn và cơ sở dữ liệu được tối ưu hóa để lưu giữ tất cả dữ liệu trong bộ nhớ. Sau đó, chúng tôi đi vòng từ phần bên trong của công cụ lưu trữ để xem xét kiến trúc cấp cao của một kho dữ liệu điển hình.  Nền tảng này minh họa tại sao khối lượng công việc phân tích lại khác với OLTP: khi truy vấn của bạn yêu cầu quét tuần tự trên một số lượng lớn hàng, các chỉ mục sẽ ít liên quan hơn nhiều.  Thay vào đó, điều quan trọng là phải mã hóa dữ liệu thật gọn để giảm thiểu lượng dữ liệu mà truy vấn cần đọc từ đĩa. Chúng tôi đã thảo luận về cách lưu trữ theo cột giúp đạt được mục tiêu này.

Với tư cách là nhà phát triển ứng dụng, nếu bạn được trang bị kiến thức này về phần bên trong của công cụ lưu trữ, bạn sẽ ở vị trí tốt hơn nhiều để biết công cụ nào phù hợp nhất cho ứng dụng cụ thể của mình. Nếu bạn cần điều chỉnh các tham số điều chỉnh của cơ sở dữ liệu, sự hiểu biết này cho phép bạn tưởng tượng giá trị cao hơn hoặc thấp hơn có thể có tác động gì.

Mặc dù chương này không thể giúp bạn trở thành chuyên gia trong việc điều chỉnh bất kỳ một công cụ lưu trữ cụ thể nào, nhưng hy vọng nó đã trang bị cho bạn đủ vốn từ vựng và ý tưởng để bạn có thể hiểu được tài liệu về cơ sở dữ liệu mà bạn chọn.

### References

\[1\] Alfred V. Aho, John E. Hopcroft và Jeffrey D. Ullman:  *Cấu trúc dữ liệu và thuật* *toán*. Addison-Wesley, 1983. ISBN: 978-0-201-00023-8

\[2\] Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest và Clifford Stein: *Giới thiệu về thuật toán*, ấn bản thứ 3. Nhà xuất bản MIT, 2009. ISBN: 978-0-262-53305-8 \[3\] Justin Sheehy và David Smith: “Bitcask: Bảng băm có cấu trúc nhật ký cho dữ liệu khóa/giá trị nhanh,” Basho Technologies, tháng 4 năm 2010.

\[4\] Yinan Li, Bingsheng He, Robin Jun Yang, và những người khác: “Lập chỉ mục cây trên ổ đĩa thể rắn,” *Kỷ yếu của VLDB Endowment*, tập 3, số 1, trang 1195–1206, tháng 9 năm 2010.

\[5\] Goetz Graefe: “Các kỹ thuật cây B hiện đại,”  *Nền tảng và xu hướng trong cơ sở* *dữ liệu*, tập 3, số 4, trang 203–402, tháng 8 năm 2011. doi:10.1561/1900000028 \[6\] Jeffrey Dean và Sanjay Ghemawat: “Ghi chú triển khai LevelDB,” *leveldb.googlecode.com*.

\[7\] Dhruba Borthakur: “Lịch sử của RocksDB,” *rocksdb.blogspot.com*, ngày 24 tháng 11 năm 2013.

\[8\] Matteo Bertozzi: “Apache HBase I/O – HFile,” *blog.cloudera.com*, ngày 29 tháng 6 năm 2012.

\[9\] Fay Chang, Jeffrey Dean, Sanjay Ghemawat, và những người khác: “Bigtable: Hệ thống lưu trữ phân tán cho dữ liệu có cấu trúc,” tại  *Hội nghị chuyên đề USENIX lần* *thứ 7 về thiết kế và triển khai hệ điều hành* (OSDI), tháng 11 năm 2006.

\[10\] Patrick O'Neil, Edward Cheng, Dieter Gawlick, và Elizabeth O'Neil: “Cây hợp nhất có cấu trúc nhật ký (LSM-Cây),” *Acta Informatica*, tập 33, số 4, trang 351–385, tháng 6 năm 1996. doi:10.1007/s002360050048 \[11\] Mendel Rosenblum và John K. Ousterhout: “Thiết kế và triển khai hệ thống tệp có cấu trúc nhật ký,”  *Giao dịch ACM trên hệ thống máy tính*, tập 10, số 1, trang 26–52, tháng 2 năm 1992. doi:10.1145/146941.146943 \[12\] Adrien Grand: “Chỉ số Lucene là gì?” tại *Cuộc cách mạng Lucene/Solr*, ngày 14 tháng 11 năm 2013.

\[13\] Deepak Kandepet: “Hacking Lucene—Định dạng chỉ mục,” *hackerlabs.org*, ngày 1 tháng 10 năm 2011.

\[14\] Michael McCandless: “Hình dung sự hợp nhất phân đoạn của Lucene,” *blog.mikemccand‐less.com*, ngày 11 tháng 2 năm 2011.

\[15\] Burton H. Bloom: “Sự đánh đổi không gian/thời gian trong mã hóa băm với các lỗi cho phép,”  *Truyền thông của ACM*, tập 13, số 7, trang 422–426, tháng 7 năm 1970. doi:10.1145/362686.362692 \[16\] “Vận hành Cassandra: Nén,” Tài liệu Apache Cassandra v4.0, 2016.

\[17\] Rudolf Bayer và Edward M. McCreight: “Tổ chức và duy trì các chỉ số có thứ tự lớn,” Phòng thí nghiệm nghiên cứu khoa học Boeing, Phòng thí nghiệm khoa học toán học và thông tin, báo cáo số 20, tháng 7 năm 1970.

\[18\] Douglas Comer: “Cây B phổ biến,” *Khảo sát máy tính ACM*, tập 11, số 2, trang 121–137, tháng 6 năm 1979. doi:10.1145/356770.356776

\[19\] Emmanuel Goossaert: “Mã hóa cho SSD,” *codecapsule.com*, ngày 12 tháng 2 năm 2014.

\[20\] C. Mohan và Frank Levine: “ARIES/IM: Phương pháp quản lý chỉ số đồng thời hiệu quả và cao bằng cách sử dụng tính năng ghi nhật ký ghi trước,” tại  *Hội nghị* *quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 1992. doi: 10.1145/130283.130338 \[21\] Howard Chu: “LDAP với tốc độ cực nhanh,” tại *Build Stuff '14*, tháng 11 năm 2014.

\[22\] Bradley C. Kuszmaul: “So sánh cây Fractal với cây hợp nhất có cấu trúc log (LSM),” *tokutek.com*, ngày 22 tháng 4 năm 2014.

\[23\] Manos Athanassoulis, Michael S. Kester, Lukas M. Maas, và cộng sự: “Thiết kế các phương pháp truy cập: Giả thuyết RUM,” tại *Hội nghị quốc tế lần thứ 19 về mở* *rộng công nghệ cơ sở dữ liệu* (EDBT), tháng 3 năm 2016. doi:10.5441/002/edbt.2016.42

\[24\] Peter Zaitsev: “Innodb Double Write,” *percona.com*, ngày 4 tháng 8 năm 2006.

\[25\] Tomas Vondra: “Về tác động của việc viết toàn trang,”  *blog.2ndquadrant.com*, ngày 23 tháng 11 năm 2016.

\[26\] Mark Callaghan: “Ưu điểm của LSM so với B-Tree,”  *Smalldatum.blog‐* *Spot.co.uk*, ngày 19 tháng 1 năm 2016.

\[27\] Mark Callaghan: “Lựa chọn giữa Hiệu quả và Hiệu suất với RocksDB,” tại *Code* *Mesh*, ngày 4 tháng 11 năm 2016.

\[28\] Michi Mutsuzaki: “MySQL so với LevelDB,” *github.com*, tháng 8 năm 2011.

\[29\] Benjamin Coverston, Jonathan Ellis và cộng sự: “CASSANDRA-1608: Nén được thiết kế lại, *issues.apache.org*, tháng 7 năm 2011.

\[30\] Igor Canadai, Siying Dong và Mark Callaghan: “Hướng dẫn điều chỉnh RocksDB,” *git‐ hub.com*, 2016.

\[31\] *Hướng dẫn tham khảo MySQL 5.7*. Oracle, 2014.

\[32\] *Sách trực tuyến dành cho SQL Server 2012*. Microsoft, 2012.

\[33\] Joe Webb: “Sử dụng chỉ mục bao phủ để cải thiện hiệu suất truy vấn,” *simple-talk.com*, 29 tháng 9 năm 2008.

\[34\] Frank Ramsak, Volker Markl, Robert Fenk, và những người khác: “Tích hợp UB-Tree vào nhân hệ thống cơ sở dữ liệu,” tại  *Hội nghị quốc tế lần thứ 26 về cơ sở* *dữ liệu rất lớn* (VLDB), tháng 9 năm 2000.

\[35\] Nhóm Phát triển PostGIS: “Hướng dẫn PostGIS 2.1.2dev,” *postgis.net*, 2014.

\[36\] Robert Escriva, Bernard Wong và Emin Gün Sirer: “HyperDex: Cửa hàng giá trị khóa có thể tìm kiếm, phân tán,” tại  *Hội nghị ACM SIGCOMM*, tháng 8 năm 2012. doi: 10.1145/2377677.2377681 \[37\] Michael McCandless: “FuzzyQuery của Lucene nhanh hơn 100 lần trong 4.0,” *blog.mikemccandless.com*, ngày 24 tháng 3 năm 2011.

\[38\] Steffen Heinz, Justin Zobel và Hugh E. Williams: “Thử bùng nổ: Cấu trúc dữ liệu nhanh, hiệu quả cho khóa chuỗi,” *Giao dịch ACM trên hệ thống thông tin*, tập 20, số 2, trang 192–223, tháng 4 năm 2002. doi:10.1145/506309.506312 \[39\] Klaus U. Schulz và Stoyan Mihov: “Sửa chuỗi nhanh bằng Levenshtein Automata,” *Tạp chí quốc tế về phân tích và nhận dạng tài liệu*, tập 5, số 1, trang 67–85, tháng 11 năm 2002. doi:10.1007/s10032-002-0082-8 \[40\] Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze: *Giới thiệu về* *Truy xuất Thông tin*.  Nhà xuất bản Đại học Cambridge, 2008. ISBN: 978-0-521-86571-5, có sẵn trực tuyến tại *nlp.stanford.edu/IR-book*

\[41\] Michael Stonebraker, Samuel Madden, Daniel J. Abadi, và những người khác: “Sự kết thúc của một kỷ nguyên kiến trúc (Đã đến lúc viết lại hoàn chỉnh),” tại *Hội* *nghị quốc tế lần thứ 33 về cơ sở dữ liệu rất lớn* (VLDB), tháng 9 năm 2007.

\[42\] “Sách trắng Tổng quan về Kỹ thuật của VoltDB,” VoltDB, 2014.

\[43\] Stephen M. Rumble, Ankita Kejriwal và John K. Ousterhout: “Bộ nhớ có cấu trúc nhật ký dành cho bộ nhớ dựa trên DRAM,” tại *Hội nghị USENIX lần thứ 12 về* *công nghệ tệp và lưu trữ* (FAST), tháng 2 năm 2014.

\[44\] Stavros Harizopoulos, Daniel J. Abadi, Samuel Madden và Michael Stone-braker: “OLTP Qua Kính Nhìn, và Những Gì Chúng Tôi Tìm Thấy Ở Đó,” tại *Hội nghị Quốc tế ACM về Quản lý Dữ liệu* (SIGMOD), tháng 6 năm 2008. doi: 10.1145/1376616.1376713 \[45\] Justin DeBrabant, Andrew Pavlo, Stephen Tu, và những người khác: “Chống bộ nhớ đệm: Một cách tiếp cận mới đối với kiến trúc hệ thống quản lý cơ sở dữ liệu,” *Kỷ* *yếu của VLDB Endowment*, tập 6, số 14, trang 1942–1953, tháng 9 năm 2013.

\[46\] Joy Arulraj, Andrew Pavlo và Subramanya R. Dulloor: “Hãy nói về các phương pháp lưu trữ và phục hồi cho hệ thống cơ sở dữ liệu bộ nhớ không thay đổi,” tại  *Hội* *nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2015. doi: 10.1145/2723372.2749441 \[47\] Edgar F. Codd, S. B. Codd và C. T. Salley: “Cung cấp OLAP cho các nhà phân tích người dùng: Nhiệm vụ CNTT,” E. F. Codd Associates, 1993.

\[48\] Surajit Chaudhuri và Umeshwar Dayal: “Tổng quan về Kho dữ liệu và Công nghệ OLAP,” *Bản ghi ACM SIGMOD*, tập 26, số 1, trang 65–74, tháng 3 năm 1997. doi:10.1145/248603.248616 \[49\] Per-Åke Larson, Cipri Clinciu, Campbell Fraser, và những người khác: “Các cải tiến đối với các kho lưu trữ cột của SQL Server,” tại  *Hội nghị quốc tế ACM về quản* *lý dữ liệu* (SIGMOD), tháng 6 năm 2013.

\[50\] Franz Färber, Norman May, Wolfgang Lehner, và những người khác: “Cơ sở dữ liệu SAP HANA – Tổng quan về kiến trúc,” *Bản tin kỹ thuật dữ liệu của IEEE*, tập 35, số 1, trang 28–33, tháng 3 năm 2012.

\[51\] Michael Stonebraker: “Trí tuệ RDBMS truyền thống (gần như chắc chắn) hoàn toàn sai,” trình bày tại *EPFL*, tháng 5 năm 2013.

\[52\] Daniel J. Abadi: “Phân loại các giải pháp SQL-on-Hadoop,” *hadapt.com*, ngày 2 tháng 10 năm 2013.

\[53\] Marcel Kornacker, Alexander Behm, Victor Bittorf, và những người khác: “Impala: Công cụ SQL mã nguồn mở, hiện đại cho Hadoop,” tại  *Hội nghị hai năm* *một lần lần thứ 7 về nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2015.

\[54\] Sergey Melnik, Andrey Gubarev, Jing Jing Long, và cộng sự: “Dremel: Phân tích tương tác các bộ dữ liệu quy mô web,” tại *Hội nghị quốc tế lần thứ 36 về cơ sở* *dữ liệu rất lớn* (VLDB), trang 330–339, tháng 9 năm 2010.

\[55\] Ralph Kimball và Margy Ross:  *Bộ công cụ kho dữ liệu: Hướng dẫn dứt khoát* *về mô hình hóa thứ nguyên*, ấn bản thứ 3.  John Wiley & Sons, tháng 7 năm 2013. ISBN: 978-1-118-53080-1 \[56\] Derrick Harris: “Tại sao Apple, eBay và Walmart có một số kho dữ liệu lớn nhất mà bạn từng thấy,” *gigaom.com*, ngày 27 tháng 3 năm 2013.

\[57\] Julien Le Dem: “Dremel trở nên đơn giản với sàn gỗ,” *blog.twitter.com*, ngày 11 tháng 9 năm 2013.

\[58\] Daniel J. Abadi, Peter Boncz, Stavros Harizopoulos, và những người khác: “Thiết kế và triển khai các hệ thống cơ sở dữ liệu hướng cột hiện đại,”  *Nền tảng và* *xu hướng trong cơ sở dữ liệu*, tập 5, số 3, trang 197–280, tháng 12 năm 2013. doi: 10.1561/1900000024 \[59\] Peter Boncz, Marcin Zukowski và Niels Nes: “MonetDB/X100: Thực thi truy vấn siêu đường ống,” tại *Hội nghị hai năm một lần lần thứ 2 về nghiên cứu hệ thống* *dữ liệu đổi mới* (CIDR), tháng 1 năm 2005.

\[60\] Jingren Chu và Kenneth A. Ross: “Triển khai các hoạt động cơ sở dữ liệu bằng hướng dẫn SIMD,” tại *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIG‐ MOD), trang 145–156, tháng 6 năm 2002. doi:10.1145/564691.564709 \[61\] Michael Stonebraker, Daniel J. Abadi, Adam Batkin, và cộng sự: “C-Store: DBMS định hướng theo cột,” tại *Hội nghị quốc tế lần thứ 31 về cơ sở dữ liệu rất lớn* (VLDB), trang 553–564, tháng 9 năm 2005.

\[62\] Andrew Lamb, Matt Fuller, Ramakrishna Varadarajan, và những người khác: “Cơ sở dữ liệu phân tích Vertica: C-Store 7 năm sau,” *Kỷ yếu của VLDB Endowment*, tập 5, số 12, trang 1790–1801, tháng 8 năm 2012.

\[63\] Julien Le Dem và Nong Li: “Lưu trữ dữ liệu hiệu quả để phân tích với Apache Parquet 2.0,” tại *Hội nghị thượng đỉnh Hadoop*, San Jose, tháng 6 năm 2014.

\[64\] Jim Gray, Surajit Chaudhuri, Adam Bosworth, và cộng sự: “Khối dữ liệu: Toán tử tổng hợp quan hệ tổng quát hóa theo nhóm, tab chéo và tổng phụ,”  *Khai thác dữ* *liệu và khám phá kiến thức*, tập 1, số 1, trang 29–53, tháng 3 năm 2007. doi:10.1023/A:1009726021843

![Hình](/img/p132-30.jpg)

