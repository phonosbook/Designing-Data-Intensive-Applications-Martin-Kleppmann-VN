---
title: "CHAPTER 6 Partitioning"
---

# CHAPTER 6 Partitioning

*Rõ ràng, chúng ta phải thoát khỏi tính tuần tự và không giới hạn máy tính. Chúng ta* *phải nêu định nghĩa và đưa ra mức độ ưu tiên cũng như mô tả dữ liệu. Chúng ta phải* *nêu rõ các mối quan hệ chứ không phải các thủ tục.*

—Grace Murray Hopper, *Quản lý và Máy tính của Tương lai* (1962)

Trong Chương 5 chúng ta đã thảo luận về việc sao chép—nghĩa là có nhiều bản sao của cùng một dữ liệu trên các nút khác nhau. Đối với các tập dữ liệu rất lớn hoặc thông lượng truy vấn rất cao, điều đó là chưa đủ: chúng tôi cần chia dữ liệu thành *phân vùng*, còn được gọi là *phân* *đoạn*.i

### Nhầm lẫn về thuật ngữ

Cái mà chúng tôi gọi là *phân vùng* ở đây được gọi là *phân đoạn* trong MongoDB, Elaticsearch và SolrCloud; nó được gọi là *khu* *vực* trong HBase, *máy tính bảng* trong Bigtable,  *vnode* trong Cassandra và Riak và  *vBucket* trong Couchbase. Tuy nhiên, *phân* *vùng* là thuật ngữ được sử dụng phổ biến nhất nên chúng tôi sẽ tuân theo thuật ngữ đó. Thông thường, các phân vùng được xác định theo cách mỗi phần dữ liệu (mỗi bản ghi, hàng hoặc tài liệu) thuộc về chính xác một phân vùng. Có nhiều cách khác nhau để đạt được điều này, chúng tôi sẽ thảo luận sâu hơn trong chương này. Trên thực tế, mỗi phân vùng là một cơ sở dữ liệu nhỏ của riêng nó, mặc dù cơ sở dữ liệu có thể hỗ trợ các hoạt động chạm vào nhiều phân vùng cùng một lúc.

Lý do chính muốn phân vùng dữ liệu là *khả năng mở rộng*. Các phân vùng khác nhau có thể được đặt trên các nút khác nhau trong một cụm không chia sẻ gì (xem phần giới thiệu về

i. Partitioning, as discussed in this chapter, is a way of intentionally breaking a large database down into smaller ones. It has nothing to do with *network partitions* (netsplits), a type of fault in the network between nodes. We will discuss such faults in Chapter 8.

Phần II về định nghĩa  *không chia sẻ gì*).  Do đó, một tập dữ liệu lớn có thể được phân phối trên nhiều đĩa và tải truy vấn có thể được phân phối trên nhiều bộ xử lý.

Đối với các truy vấn hoạt động trên một phân vùng duy nhất, mỗi nút có thể thực hiện các truy vấn một cách độc lập cho phân vùng riêng của nó, do đó thông lượng truy vấn có thể được điều chỉnh bằng cách thêm nhiều nút hơn.  Các truy vấn lớn, phức tạp có thể được song song trên nhiều nút, mặc dù việc này khó hơn đáng kể.

Cơ sở dữ liệu phân vùng được tiên phong vào những năm 1980 bởi các sản phẩm như Teradata và Tandem NonStop SQL \[1\], và gần đây được khám phá lại bởi cơ sở dữ liệu NoSQL và kho dữ liệu dựa trên Hadoop. Một số hệ thống được thiết kế cho khối lượng công việc giao dịch và một số hệ thống khác dành cho phân tích (xem “Xử lý giao dịch hoặc phân tích?” trên trang 90): sự khác biệt này ảnh hưởng đến cách điều chỉnh hệ thống, nhưng các nguyên tắc cơ bản của phân vùng áp dụng cho cả hai loại khối lượng công việc. Trong chương này, trước tiên chúng ta sẽ xem xét các cách tiếp cận khác nhau để phân vùng các tập dữ liệu lớn và quan sát cách lập chỉ mục dữ liệu tương tác với việc phân vùng.  Sau đó chúng ta sẽ nói về việc tái cân bằng, điều này cần thiết nếu bạn muốn thêm hoặc xóa các nút trong cụm của mình. Cuối cùng, chúng ta sẽ có cái nhìn tổng quan về cách cơ sở dữ liệu định tuyến các yêu cầu đến đúng phân vùng và thực hiện các truy vấn. **Phân vùng và sao chép** Việc phân vùng thường được kết hợp với việc sao chép sao cho các bản sao của mỗi phân vùng được lưu trữ trên nhiều nút.  Điều này có nghĩa là, mặc dù mỗi bản ghi thuộc về chính xác một phân vùng, nó vẫn có thể được lưu trữ trên một số nút khác nhau để có khả năng chịu lỗi.

Một nút có thể lưu trữ nhiều hơn một phân vùng. Nếu sử dụng mô hình sao chép người lãnh đạo-người theo dõi, sự kết hợp giữa phân vùng và sao chép có thể trông giống như Hình 6-1. Người lãnh đạo của mỗi phân vùng được gán cho một nút và những người theo dõi nó được gán cho các nút khác. Mỗi nút có thể là nút dẫn đầu cho một số phân vùng và là nút nối tiếp cho các phân vùng khác.

Mọi điều chúng ta đã thảo luận trong Chương 5 về việc sao chép cơ sở dữ liệu đều áp dụng như nhau cho việc sao chép các phân vùng. Việc lựa chọn sơ đồ phân vùng hầu hết độc lập với việc lựa chọn sơ đồ sao chép, vì vậy chúng ta sẽ giữ mọi thứ đơn giản và bỏ qua việc sao chép trong chương này.

![Hình](/img/p223-55.jpg)

*Hình 6-1. Kết hợp sao chép và phân vùng: mỗi nút đóng vai trò dẫn đầu cho một số* *phân vùng và theo sau cho các phân vùng khác.*

## Phân vùng dữ liệu khóa-giá trị

Giả sử bạn có một lượng lớn dữ liệu và bạn muốn phân vùng nó. Làm thế nào để bạn quyết định bản ghi nào sẽ được lưu trữ trên các nút nào?

Mục tiêu của chúng tôi với việc phân vùng là trải đều dữ liệu và tải truy vấn trên các nút. Nếu mỗi nút chiếm một phần công bằng thì—về lý thuyết—10 nút sẽ có thể xử lý lượng dữ liệu nhiều gấp 10 lần và thông lượng đọc và ghi gấp 10 lần so với một nút duy nhất (bỏ qua tính năng sao chép hiện tại).

Nếu việc phân vùng không công bằng, khiến một số phân vùng có nhiều dữ liệu hoặc truy vấn hơn những phân vùng khác, chúng tôi gọi đó là *bị lệch*. Sự hiện diện của độ lệch làm cho việc phân vùng kém hiệu quả hơn nhiều. Trong trường hợp cực đoan, tất cả tải có thể dồn lên một phân vùng, vì vậy 9 trên 10 nút không hoạt động và nút thắt cổ chai của bạn là nút bận duy nhất. Một phân vùng có tải cao không tương xứng được gọi là *điểm nóng*. Cách tiếp cận đơn giản nhất để tránh các điểm nóng là gán ngẫu nhiên các bản ghi cho các nút. Điều đó sẽ phân phối dữ liệu khá đồng đều trên các nút, nhưng nó có một nhược điểm lớn: khi bạn đang cố đọc một mục cụ thể, bạn không có cách nào biết nó nằm trên nút nào, vì vậy bạn phải truy vấn song song tất cả các nút.

Chúng ta có thể làm tốt hơn. Giả sử bây giờ bạn có một mô hình dữ liệu khóa-giá trị đơn giản, trong đó bạn luôn truy cập vào một bản ghi bằng khóa chính của nó.  Ví dụ, trong một cuốn bách khoa toàn thư bằng giấy kiểu cũ, bạn tra cứu một mục theo tiêu đề của nó;  vì tất cả các mục được sắp xếp theo tiêu đề theo thứ tự bảng chữ cái nên bạn có thể nhanh chóng tìm thấy mục bạn đang tìm kiếm.

**Partitioning of Key-Value Data** **|** **201**

### Phân vùng theo phạm vi khóa

Một cách phân vùng là gán một dãy khóa liên tục (từ mức tối thiểu đến mức tối đa) cho mỗi phân vùng, giống như các tập của một bộ bách khoa toàn thư bằng giấy (Hình 6-2).  Nếu bạn biết ranh giới giữa các phạm vi, bạn có thể dễ dàng xác định phân vùng nào chứa khóa nhất định.  Nếu bạn cũng biết phân vùng nào được gán cho nút nào thì bạn có thể gửi yêu cầu của mình trực tiếp đến nút thích hợp (hoặc, trong trường hợp là bách khoa toàn thư, hãy chọn đúng cuốn sách trên giá).

![Hình](/img/p224-56.jpg)

*Hình 6-2. Một bách khoa toàn thư in được phân chia theo phạm vi khóa.*

Phạm vi khóa không nhất thiết phải cách đều nhau vì dữ liệu của bạn có thể không được phân bổ đều. Ví dụ: trong Hình 6-2, tập 1 chứa các từ bắt đầu bằng A và B, nhưng tập 12 chứa các từ bắt đầu bằng T, U, V, X, Y và Z. Chỉ cần có một tập cho hai chữ cái trong bảng chữ cái sẽ dẫn đến một số tập lớn hơn nhiều so với các tập khác. Để phân phối dữ liệu một cách đồng đều, ranh giới phân vùng cần phải thích ứng với dữ liệu.

Các ranh giới phân vùng có thể được quản trị viên chọn thủ công hoặc cơ sở dữ liệu có thể chọn chúng tự động (chúng ta sẽ thảo luận về các lựa chọn ranh giới phân vùng chi tiết hơn trong “Tái cân bằng phân vùng” trên trang 209). Chiến lược phân vùng này được sử dụng bởi Bigtable, HBase mã nguồn mở tương đương \[2, 3\], RethinkDB và MongoDB trước phiên bản 2.4 \[4\].

Trong mỗi phân vùng, chúng ta có thể sắp xếp các khóa theo thứ tự (xem “SSTables và LSM- Trees” trên trang 76).  Điều này có ưu điểm là dễ dàng quét phạm vi và bạn có thể coi khóa như một chỉ mục được nối để tìm nạp một số bản ghi liên quan trong một truy vấn (xem “Chỉ mục nhiều cột” trên trang 87). Ví dụ: hãy xem xét một ứng dụng lưu trữ dữ liệu từ mạng cảm biến, trong đó khóa là dấu thời gian của phép đo (*năm-tháng-ngày-giờ-phút-giây*).  Quét phạm vi rất hữu ích trong trường hợp này vì chúng cho phép bạn dễ dàng tìm nạp tất cả các bài đọc từ một tháng cụ thể.

Tuy nhiên, nhược điểm của việc phân vùng phạm vi khóa là một số kiểu truy cập nhất định có thể dẫn đến các điểm nóng. Nếu khóa là dấu thời gian thì các phân vùng sẽ tương ứng với khoảng thời gian—ví dụ: một phân vùng mỗi ngày.  Thật không may, vì chúng tôi ghi dữ liệu từ các cảm biến vào cơ sở dữ liệu khi các phép đo diễn ra, nên tất cả các lần ghi cuối cùng sẽ được chuyển đến cùng một phân vùng (phân vùng cho ngày hôm nay), do đó phân vùng đó có thể bị quá tải với việc ghi trong khi những phân vùng khác không hoạt động \[5\]. Để tránh vấn đề này trong cơ sở dữ liệu cảm biến, bạn cần sử dụng thứ gì đó không phải dấu thời gian làm thành phần đầu tiên của khóa.  Ví dụ: bạn có thể thêm tiền tố vào mỗi dấu thời gian bằng tên cảm biến để phân vùng trước tiên theo tên cảm biến, sau đó là thời gian.  Giả sử bạn có nhiều cảm biến hoạt động cùng lúc, tải ghi sẽ trải đều hơn trên các phân vùng.  Bây giờ, khi bạn muốn tìm nạp giá trị của nhiều cảm biến trong một phạm vi thời gian, bạn cần thực hiện truy vấn phạm vi riêng biệt cho từng tên cảm biến.

### Phân vùng theo hàm băm của khóa

Do nguy cơ sai lệch và điểm nóng này, nhiều kho dữ liệu phân tán sử dụng hàm băm để xác định phân vùng cho một khóa nhất định.

Hàm băm tốt sẽ lấy dữ liệu sai lệch và làm cho nó được phân bổ đồng đều. Giả sử bạn có hàm băm 32 bit lấy một chuỗi. Bất cứ khi nào bạn cung cấp cho nó một chuỗi mới, nó sẽ trả về một số dường như ngẫu nhiên trong khoảng từ 0 đến 232 − 1. Ngay cả khi các chuỗi đầu vào rất giống nhau, hàm băm của chúng vẫn được phân bổ đều trên phạm vi số đó. Đối với mục đích phân vùng, hàm băm không cần phải mạnh về mặt mật mã: ví dụ: Cassandra và MongoDB sử dụng MD5 và Voldemort sử dụng hàm Fowler– Noll–Vo. Nhiều ngôn ngữ lập trình có sẵn các hàm băm đơn giản (vì chúng được sử dụng cho bảng băm), nhưng chúng có thể không phù hợp để phân vùng: ví dụ: trong `Object.hashCode()` của Java và `Object#hash` của Ruby, cùng một khóa có thể có giá trị băm khác nhau trong các quy trình khác nhau \[6\].

Sau khi có hàm băm phù hợp cho các khóa, bạn có thể chỉ định cho mỗi phân vùng một phạm vi giá trị băm (chứ không phải một phạm vi khóa) và mọi khóa có hàm băm nằm trong phạm vi của phân vùng sẽ được lưu trữ trong phân vùng đó. Điều này được minh họa trong Hình 6-3.

**Partitioning of Key-Value Data** **|** **203**

![Hình](/img/p226-57.jpg)

*Hình 6-3. Phân vùng theo mã băm của khóa.*

Kỹ thuật này rất tốt trong việc phân phối khóa một cách công bằng giữa các phân vùng. Các ranh giới phân vùng có thể cách đều nhau hoặc có thể được chọn giả ngẫu nhiên (trong trường hợp đó, kỹ thuật này đôi khi được gọi là *băm nhất quán*).

## Băm nhất quán

Băm nhất quán, theo định nghĩa của Karger et al. \[7\], là một cách phân phối tải đồng đều trên một hệ thống bộ đệm trên toàn Internet, chẳng hạn như mạng phân phối nội dung (CDN). Nó sử dụng các ranh giới phân vùng được chọn ngẫu nhiên để tránh sự cần thiết phải có sự kiểm soát tập trung hoặc sự đồng thuận phân tán. Lưu ý rằng *nhất* *quán* ở đây không liên quan gì đến tính nhất quán của bản sao (xem Chương 5) hoặc tính nhất quán của ACID (xem Chương 7), mà mô tả một cách tiếp cận cụ thể để tái cân bằng. Như chúng ta sẽ thấy trong “Tái cân bằng phân vùng” ở trang 209, cách tiếp cận cụ thể này thực sự không hiệu quả lắm đối với cơ sở dữ liệu \[8\], vì vậy nó hiếm khi được sử dụng trong thực tế (tài liệu của một số cơ sở dữ liệu vẫn đề cập đến việc băm nhất quán, nhưng nó thường không chính xác). Bởi vì điều này rất khó hiểu nên tốt nhất nên tránh thuật ngữ *băm nhất quán* và thay vào đó chỉ gọi nó là *phân vùng băm*.

Tuy nhiên, thật không may, bằng cách sử dụng hàm băm của khóa để phân vùng, chúng ta sẽ đánh mất một đặc tính hay của phân vùng phạm vi khóa: khả năng thực hiện các truy vấn phạm vi hiệu quả. Các khóa từng nằm cạnh nhau giờ nằm rải rác trên tất cả các phân vùng, do đó thứ tự sắp xếp của chúng bị mất. Trong MongoDB, nếu bạn đã bật chế độ phân chia dựa trên hàm băm thì mọi truy vấn phạm vi đều phải được gửi đến tất cả các phân vùng \[4\]. Các truy vấn phạm vi trên khóa chính không được Riak \[9\], Couchbase \[10\] hoặc Voldemort hỗ trợ. Cassandra đạt được sự thỏa hiệp giữa hai chiến lược phân vùng \[11, 12, 13\]. Một bảng trong Cassandra có thể được khai báo bằng *khóa chính ghép* bao gồm một số cột. Chỉ phần đầu tiên của khóa đó được băm để xác định phân vùng, nhưng các cột khác được sử dụng làm chỉ mục nối để sắp xếp dữ liệu trong SSTables của Cassandra.  Do đó, một truy vấn không thể tìm kiếm một phạm vi giá trị trong phạm vi cột đầu tiên của khóa ghép, nhưng nếu nó chỉ định một giá trị cố định cho cột đầu tiên thì nó có thể thực hiện quét phạm vi hiệu quả trên các cột khác của khóa.

Cách tiếp cận chỉ mục được nối cho phép tạo ra một mô hình dữ liệu tinh tế cho các mối quan hệ một-nhiều. Ví dụ: trên một trang truyền thông xã hội, một người dùng có thể đăng nhiều thông tin cập nhật. Nếu khóa chính cho các bản cập nhật được chọn là `(user_id, update_timestamp)` thì bạn có thể truy xuất hiệu quả tất cả các bản cập nhật do một người dùng cụ thể thực hiện trong một khoảng thời gian, được sắp xếp theo dấu thời gian.  Những người dùng khác nhau có thể được lưu trữ trên các phân vùng khác nhau, nhưng trong mỗi người dùng, các bản cập nhật được lưu trữ theo thứ tự dấu thời gian trên một phân vùng duy nhất.

**Khối lượng công việc bị sai lệch và giảm bớt các điểm nóng** Như đã thảo luận, việc băm một khóa để xác định phân vùng của nó có thể giúp giảm các điểm nóng. Tuy nhiên, không thể tránh chúng hoàn toàn: trong trường hợp cực đoan khi tất cả các lần đọc và ghi đều dành cho cùng một khóa, bạn vẫn kết thúc với việc tất cả các yêu cầu được chuyển đến cùng một phân vùng.

Loại khối lượng công việc này có lẽ là bất thường nhưng không phải là chưa từng xảy ra: ví dụ: trên một trang mạng xã hội, một người dùng là người nổi tiếng với hàng triệu người theo dõi có thể gây ra một cơn bão hoạt động khi họ làm điều gì đó \[14\].  Sự kiện này có thể dẫn đến việc ghi một lượng lớn dữ liệu vào cùng một khóa (trong đó khóa có thể là ID người dùng của người nổi tiếng hoặc ID của hành động mà mọi người đang bình luận). Việc băm khóa không giúp ích gì vì hàm băm của hai ID giống hệt nhau vẫn giống nhau. Ngày nay, hầu hết các hệ thống dữ liệu không thể tự động bù đắp cho khối lượng công việc có độ lệch cao như vậy, do đó, trách nhiệm của ứng dụng là giảm độ lệch. Ví dụ: nếu một phím được biết là rất nóng, một kỹ thuật đơn giản là thêm một số ngẫu nhiên vào đầu hoặc cuối phím. Chỉ một số ngẫu nhiên thập phân gồm hai chữ số sẽ chia đều số lần ghi vào khóa trên 100 khóa khác nhau, cho phép các khóa đó được phân phối đến các phân vùng khác nhau.

Tuy nhiên, sau khi phân chia thao tác ghi trên các khóa khác nhau, mọi lần đọc giờ đây đều phải thực hiện thêm công việc vì chúng phải đọc dữ liệu từ tất cả 100 khóa và kết hợp nó. Kỹ thuật này cũng yêu cầu ghi sổ kế toán bổ sung: việc thêm số ngẫu nhiên cho số lượng phím nóng nhỏ chỉ có ý nghĩa; đối với phần lớn các khóa có thông lượng ghi thấp thì đây sẽ là chi phí không cần thiết. Vì vậy, bạn cũng cần một số cách để theo dõi những khóa nào đang được phân chia.

Có lẽ trong tương lai, hệ thống dữ liệu sẽ có thể tự động phát hiện và bù đắp khối lượng công việc bị sai lệch; nhưng hiện tại, bạn cần suy nghĩ kỹ về những đánh đổi cho ứng dụng của riêng mình.

**Partitioning of Key-Value Data** **|** **205**

## Phân vùng và chỉ mục phụ

Các sơ đồ phân vùng mà chúng ta đã thảo luận cho đến nay đều dựa vào mô hình dữ liệu khóa-giá trị. Nếu các bản ghi chỉ được truy cập thông qua khóa chính của chúng, chúng ta có thể xác định phân vùng từ khóa đó và sử dụng nó để định tuyến các yêu cầu đọc và ghi đến phân vùng chịu trách nhiệm về khóa đó.

Tình hình trở nên phức tạp hơn nếu có liên quan đến các chỉ mục phụ (xem thêm “Cấu trúc chỉ mục khác” trên trang 85). Chỉ mục phụ thường không xác định duy nhất một bản ghi mà là một cách tìm kiếm sự xuất hiện của một giá trị cụ thể: tìm tất cả hành động của người dùng `123`, tìm tất cả bài viết có chứa từ `hogwash`, tìm tất cả ô tô có màu `red`, v.v.

Các chỉ mục phụ là nguồn sống của cơ sở dữ liệu quan hệ và chúng cũng phổ biến trong cơ sở dữ liệu tài liệu. Nhiều cửa hàng khóa-giá trị (chẳng hạn như HBase và Volde-mort) đã tránh các chỉ mục phụ vì tính phức tạp khi triển khai bổ sung của chúng, nhưng một số (chẳng hạn như Riak) đã bắt đầu thêm chúng vì chúng rất hữu ích cho việc lập mô hình dữ liệu.  Và cuối cùng, các chỉ mục phụ là  *lý do tồn tại* của các máy chủ tìm kiếm như Solr và Elaticsearch.

Vấn đề với các chỉ mục phụ là chúng không ánh xạ gọn gàng tới các phân vùng. Có hai cách tiếp cận chính để phân vùng cơ sở dữ liệu với các chỉ mục phụ: phân vùng dựa trên tài liệu và phân vùng dựa trên thuật ngữ.

## Phân vùng chỉ mục phụ theo tài liệu

Ví dụ, hãy tưởng tượng bạn đang điều hành một trang web bán ô tô đã qua sử dụng (minh họa trong Hình 6-4). Mỗi danh sách có một ID duy nhất—gọi nó là *ID tài* *liệu*—và bạn phân vùng cơ sở dữ liệu theo ID tài liệu (ví dụ: ID 0 đến 499 trong phân vùng 0, ID 500 đến 999 trong phân vùng 1, v.v.).

Bạn muốn cho phép người dùng tìm kiếm ô tô, cho phép họ lọc theo màu sắc và nhãn hiệu, vì vậy, bạn cần chỉ mục phụ trên `color` và `make` (trong cơ sở dữ liệu tài liệu, đây sẽ là các trường; trong cơ sở dữ liệu quan hệ, chúng sẽ là các cột).  Nếu bạn đã khai báo chỉ mục, cơ sở dữ liệu có thể thực hiện việc lập chỉ mục một cách tự động.ii Ví dụ: bất cứ khi nào một chiếc ô tô màu đỏ được thêm vào cơ sở dữ liệu, phân vùng cơ sở dữ liệu sẽ tự động thêm nó vào danh sách ID tài liệu cho mục nhập chỉ mục `color:red`.

ii. If your database only supports a key-value model, you might be tempted to implement a secondary index yourself by creating a mapping from values to document IDs in application code. If you go down this route, you need to take great care to ensure your indexes remain consistent with the underlying data. Race condi‐ tions and intermittent write failures (where some changes were saved but others weren’t) can very easily cause the data to go out of sync—see “The need for multi-object transactions” on page 231.

![Hình](/img/p229-58.jpg)

*Hình 6-4. Phân vùng chỉ mục phụ theo tài liệu.*

Trong phương pháp lập chỉ mục này, mỗi phân vùng hoàn toàn riêng biệt: mỗi phân vùng duy trì các chỉ mục phụ của riêng nó, chỉ bao gồm các tài liệu trong phân vùng đó.  Nó không quan tâm dữ liệu nào được lưu trữ trong các phân vùng khác.  Bất cứ khi nào bạn cần ghi vào cơ sở dữ liệu—để thêm, xóa hoặc cập nhật tài liệu—bạn chỉ cần xử lý phân vùng chứa ID tài liệu mà bạn đang viết.  Vì lý do đó, chỉ mục được phân vùng tài liệu còn được gọi là  *chỉ mục cục bộ* (trái ngược với  *chỉ mục toàn cầu*, được mô tả trong phần tiếp theo).

Tuy nhiên, việc đọc từ một chỉ mục được phân vùng tài liệu cần phải cẩn thận: trừ khi bạn đã làm điều gì đó đặc biệt với ID tài liệu, không có lý do gì mà tất cả những chiếc ô tô có một màu cụ thể hoặc một nhãn hiệu cụ thể lại nằm trong cùng một phân vùng.  Trong Hình 6-4, ô tô màu đỏ xuất hiện ở cả phân vùng 0 và phân vùng 1. Vì vậy, nếu bạn muốn tìm kiếm ô tô màu đỏ, bạn cần gửi truy vấn đến *tất cả* phân vùng và kết hợp tất cả các kết quả bạn nhận được.

Cách tiếp cận này để truy vấn cơ sở dữ liệu được phân vùng đôi khi được gọi là  *phân* *tán/thu thập* và nó có thể khiến các truy vấn đọc trên chỉ mục phụ khá tốn kém.  Ngay cả khi bạn truy vấn các phân vùng song song, phân tán/thu thập vẫn có xu hướng tăng độ trễ đuôi (xem “Phần trăm trong thực tế” trên trang 16). Tuy nhiên, nó được sử dụng rộng rãi: MongoDB, Riak \[15\], Cassandra \[16\], Elaticsearch \[17\], SolrCloud \[18\] và VoltDB \[19\] đều sử dụng các chỉ mục phụ được phân vùng tài liệu. Hầu hết các nhà cung cấp cơ sở dữ liệu khuyên bạn nên cấu trúc sơ đồ phân vùng của mình để các truy vấn chỉ mục phụ có thể được cung cấp từ một phân vùng duy nhất, nhưng điều đó không phải lúc nào cũng có thể thực hiện được, đặc biệt là khi bạn đang sử dụng nhiều chỉ mục phụ trong một truy vấn (chẳng hạn như lọc ô tô theo màu sắc và theo hãng sản xuất cùng một lúc).

**Partitioning and Secondary Indexes** **|** **207**

![Hình](/img/p230-59.jpg)

*Hình 6-5. Phân chia chỉ mục phụ theo thuật ngữ.*

### Phân vùng chỉ mục phụ theo thuật ngữ

Thay vì mỗi phân vùng có chỉ mục phụ riêng ( *chỉ mục cục bộ*), chúng ta có thể xây dựng một *chỉ mục chung* bao gồm dữ liệu trong tất cả các phân vùng. Tuy nhiên, chúng ta không thể chỉ lưu trữ chỉ mục đó trên một nút vì nó có thể trở thành nút thắt cổ chai và làm mất đi mục đích phân vùng. Chỉ mục chung cũng phải được phân vùng, nhưng nó có thể được phân vùng khác với chỉ mục khóa chính.

Hình 6-5 minh họa điều này trông như thế nào: ô tô màu đỏ từ tất cả các phân vùng xuất hiện dưới `color:red` trong chỉ mục, nhưng chỉ mục được phân vùng sao cho các màu bắt đầu bằng các chữ cái *a* đến *r* xuất hiện trong phân vùng 0 và các màu bắt đầu bằng *s* đến *z* xuất hiện trong phân vùng 1. Chỉ mục trên nhãn hiệu ô tô được phân vùng tương tự (với phân vùng) ranh giới giữa *f* và *h*).

Chúng tôi gọi loại chỉ mục này là *được phân vùng theo thuật ngữ*, bởi vì thuật ngữ chúng tôi đang tìm kiếm sẽ xác định phân vùng của chỉ mục. Ví dụ ở đây, một thuật ngữ sẽ là `color:red`. Tên *thuật ngữ* xuất phát từ các chỉ mục toàn văn bản (một loại chỉ mục phụ cụ thể), trong đó các thuật ngữ là tất cả các từ xuất hiện trong tài liệu.

Như trước đây, chúng ta có thể phân vùng chỉ mục theo chính thuật ngữ đó hoặc sử dụng hàm băm của thuật ngữ đó. Việc phân vùng theo thuật ngữ có thể hữu ích cho việc quét phạm vi (ví dụ: trên một thuộc tính số, chẳng hạn như giá yêu cầu của chiếc ô tô), trong khi việc phân vùng theo hàm băm của thuật ngữ mang lại sự phân bổ tải đồng đều hơn. Ưu điểm của chỉ mục toàn cục (được phân vùng theo thuật ngữ) so với chỉ mục được phân vùng tài liệu là nó có thể giúp việc đọc hiệu quả hơn: thay vì thực hiện phân tán/thu thập trên tất cả các phân vùng, máy khách chỉ cần đưa ra yêu cầu tới phân vùng chứa thuật ngữ mà nó muốn. Tuy nhiên, nhược điểm của chỉ mục toàn cục là việc ghi chậm hơn và phức tạp hơn, vì việc ghi vào một tài liệu giờ đây có thể ảnh hưởng đến nhiều tài liệu.

các phân vùng của chỉ mục (mọi thuật ngữ trong tài liệu có thể nằm trên một phân vùng khác, trên một nút khác).

Trong một thế giới lý tưởng, chỉ mục sẽ luôn được cập nhật và mọi tài liệu được ghi vào cơ sở dữ liệu sẽ ngay lập tức được phản ánh trong chỉ mục.  Tuy nhiên, trong chỉ mục được phân vùng theo thuật ngữ, điều đó sẽ yêu cầu giao dịch phân tán trên tất cả các phân vùng bị ảnh hưởng bởi thao tác ghi, điều này không được hỗ trợ trong tất cả các cơ sở dữ liệu (xem Chương 7 và Chương 9).

Trong thực tế, các cập nhật cho chỉ mục phụ toàn cục thường không đồng bộ (nghĩa là nếu bạn đọc chỉ mục ngay sau khi ghi thì thay đổi bạn vừa thực hiện có thể chưa được phản ánh trong chỉ mục). Ví dụ: Amazon DynamoDB tuyên bố rằng các chỉ mục phụ toàn cầu của nó được cập nhật trong vòng một phần giây trong các trường hợp thông thường, nhưng có thể gặp phải độ trễ truyền lâu hơn trong trường hợp có lỗi trong cơ sở hạ tầng \[20\]. Các ứng dụng khác của chỉ mục được phân vùng theo thuật ngữ toàn cầu bao gồm tính năng tìm kiếm của Riak \[21\] và kho dữ liệu Oracle, cho phép bạn chọn giữa lập chỉ mục cục bộ và toàn cầu \[22\]. Chúng ta sẽ quay lại chủ đề triển khai các chỉ mục phụ được phân vùng theo thuật ngữ trong Chương 12.

## Cân bằng lại phân vùng

Theo thời gian, mọi thứ thay đổi trong cơ sở dữ liệu:

- Thông lượng truy vấn tăng lên, do đó bạn muốn thêm nhiều CPU hơn để xử lý tải.
- Kích thước tập dữ liệu tăng lên nên bạn muốn thêm nhiều đĩa và RAM hơn để lưu trữ.
- Một máy bị lỗi và các máy khác cần đảm nhận trách nhiệm của máy bị lỗi.

Tất cả những thay đổi này đòi hỏi phải di chuyển dữ liệu và yêu cầu từ nút này sang nút khác. Quá trình di chuyển tải từ nút này trong cụm sang nút khác được gọi là  *tái* *cân bằng*.

Bất kể sơ đồ phân vùng nào được sử dụng, việc tái cân bằng thường phải đáp ứng một số yêu cầu tối thiểu:

- Sau khi cân bằng lại, tải (lưu trữ dữ liệu, yêu cầu đọc và ghi) sẽ được chia sẻ công bằng giữa các nút trong cụm.
- Trong khi quá trình tái cân bằng đang diễn ra, cơ sở dữ liệu sẽ tiếp tục chấp nhận đọc và ghi.
- Không nên di chuyển nhiều dữ liệu hơn mức cần thiết giữa các nút để giúp việc tái cân bằng nhanh chóng và giảm thiểu tải I/O của mạng và đĩa.

**Rebalancing Partitions** **|** **209**

## Chiến lược tái cân bằng

Có một số cách khác nhau để gán phân vùng cho các nút \[23\]. Chúng ta hãy lần lượt thảo luận ngắn gọn về từng vấn đề.

**Cách không làm: hash mod N** Khi phân vùng theo hàm băm của một khóa, chúng ta đã nói trước đó (Hình 6-3) rằng tốt nhất nên chia các giá trị băm có thể có thành các phạm vi và gán mỗi phạm vi cho một phân vùng (ví dụ: gán *khóa* cho phân vùng 0 nếu 0 ≤*băm*(*khóa*) &lt; *b*0, cho phân vùng 1 nếu *b*0 ≤ *băm*(*khóa*) &lt; *b*1, v.v.). Có lẽ bạn thắc mắc tại sao chúng ta không chỉ sử dụng *mod* (toán tử `%` trong nhiều ngôn ngữ lập trình). Ví dụ: *băm*(*key*) *mod* 10 sẽ trả về một số từ 0 đến 9 (nếu chúng ta viết hàm băm dưới dạng số thập phân thì hàm băm *mod* 10 sẽ là chữ số cuối cùng). Nếu chúng ta có 10 nút, được đánh số từ 0 đến 9, thì đó có vẻ là một cách dễ dàng để gán từng khóa cho một nút.

Vấn đề với cách tiếp cận  *mod N* là nếu số lượng nút  *N* thay đổi thì hầu hết các khóa sẽ cần phải được chuyển từ nút này sang nút khác. Ví dụ: giả sử *hash*(*key*) = 123456. Nếu ban đầu bạn có 10 nút, thì khóa đó sẽ bắt đầu trên nút 6 (vì 123456 *mod* 10 = 6). Khi bạn phát triển lên 11 nút, khóa cần chuyển sang nút 3 (123456  *mod* 11 = 3), và khi bạn phát triển lên 12 nút, khóa cần chuyển sang nút 0 (123456  *mod* 12 = 0). Những động thái thường xuyên như vậy khiến cho việc tái cân bằng trở nên quá tốn kém.

Chúng tôi cần một cách tiếp cận không di chuyển dữ liệu nhiều hơn mức cần thiết.

**Số lượng phân vùng cố định** May mắn thay, có một giải pháp khá đơn giản: tạo nhiều phân vùng hơn số nút và gán một số phân vùng cho mỗi nút.  Ví dụ: một cơ sở dữ liệu chạy trên một cụm gồm 10 nút có thể được chia thành 1.000 phân vùng ngay từ đầu để khoảng 100 phân vùng được gán cho mỗi nút.

Bây giờ, nếu một nút được thêm vào cụm, nút mới có thể *đánh cắp* một vài phân vùng từ mọi nút hiện có cho đến khi các phân vùng được phân bổ lại một cách công bằng. Quá trình này được minh họa trong Hình 6-6. Nếu một nút bị loại bỏ khỏi cụm, điều tương tự cũng xảy ra ngược lại.

Chỉ toàn bộ phân vùng được di chuyển giữa các nút. Số lượng phân vùng không thay đổi và việc gán khóa cho các phân vùng cũng không thay đổi. Điều duy nhất thay đổi là việc phân công các phân vùng cho các nút. Sự thay đổi nhiệm vụ này không diễn ra ngay lập tức—phải mất một thời gian để truyền một lượng lớn dữ liệu qua mạng—do đó, việc phân công cũ của các phân vùng được sử dụng cho bất kỳ hoạt động đọc và ghi nào xảy ra trong khi quá trình truyền đang diễn ra.

![Hình](/img/p233-60.jpg)

*Hình 6-6. Thêm một nút mới vào cụm cơ sở dữ liệu có nhiều phân vùng trên mỗi nút.*

Về nguyên tắc, bạn thậm chí có thể tính đến phần cứng không khớp trong cụm của mình: bằng cách gán nhiều phân vùng hơn cho các nút mạnh hơn, bạn có thể buộc các nút đó nhận phần tải lớn hơn.

Cách tiếp cận tái cân bằng này được sử dụng trong Riak \[15\], Elaticsearch \[24\], Couchbase \[10\] và Voldemort \[25\].

Trong cấu hình này, số lượng phân vùng thường được cố định khi cơ sở dữ liệu được thiết lập lần đầu và không bị thay đổi sau đó. Mặc dù về nguyên tắc có thể phân chia và hợp nhất các phân vùng (xem phần tiếp theo), một số phân vùng cố định sẽ hoạt động đơn giản hơn và rất nhiều cơ sở dữ liệu phân vùng cố định chọn không thực hiện phân chia phân vùng.  Do đó, số lượng phân vùng được cấu hình ngay từ đầu là số lượng nút tối đa bạn có thể có, vì vậy bạn cần chọn nó đủ cao để đáp ứng cho sự phát triển trong tương lai.  Tuy nhiên, mỗi phân vùng cũng có chi phí quản lý nên sẽ phản tác dụng nếu chọn số lượng quá cao.

Việc chọn đúng số lượng phân vùng sẽ khó khăn nếu tổng kích thước của tập dữ liệu có nhiều biến đổi (ví dụ: nếu nó bắt đầu nhỏ nhưng có thể lớn hơn nhiều theo thời gian). Vì mỗi phân vùng chứa một phần cố định của tổng dữ liệu nên kích thước của mỗi phân vùng tăng tỷ lệ thuận với tổng lượng dữ liệu trong cụm. Nếu các phân vùng rất lớn, việc cân bằng lại và phục hồi sau các lỗi nút sẽ trở nên tốn kém. Nhưng nếu các phân vùng quá nhỏ, chúng sẽ phải chịu quá nhiều chi phí.  Hiệu suất tốt nhất đạt được khi kích thước của phân vùng “vừa phải”, không quá lớn cũng không quá nhỏ, điều này có thể khó đạt được nếu số lượng phân vùng cố định nhưng kích thước tập dữ liệu thay đổi.

**Rebalancing Partitions** **|** **211**

### Phân vùng động

Đối với cơ sở dữ liệu sử dụng phân vùng theo phạm vi khóa (xem “Phân vùng theo phạm vi khóa” trên trang 202), một số lượng phân vùng cố định có ranh giới cố định sẽ rất bất tiện: nếu bạn phân vùng sai, bạn có thể kết thúc với tất cả dữ liệu trong một phân vùng và tất cả các phân vùng khác đều trống.  Việc cấu hình lại ranh giới phân vùng theo cách thủ công sẽ rất tẻ nhạt.

Vì lý do đó, các cơ sở dữ liệu được phân vùng theo phạm vi khóa như HBase và RethinkDB sẽ tạo các phân vùng một cách linh hoạt.  Khi một phân vùng phát triển vượt quá kích thước được định cấu hình (trên HBase, mặc định là 10 GB), nó sẽ được chia thành hai phân vùng sao cho khoảng một nửa dữ liệu sẽ ở mỗi bên của phần phân chia \[26\]. Ngược lại, nếu nhiều dữ liệu bị xóa và phân vùng co lại dưới ngưỡng nào đó, nó có thể được hợp nhất với phân vùng liền kề.  Quá trình này tương tự như những gì xảy ra ở cấp cao nhất của cây B (xem “B-Cây” trên trang 79).

Mỗi phân vùng được gán cho một nút và mỗi nút có thể xử lý nhiều phân vùng, giống như trong trường hợp số lượng phân vùng cố định. Sau khi một phân vùng lớn được chia ra, một trong hai nửa của nó có thể được chuyển sang nút khác để cân bằng tải. Trong trường hợp HBase, việc truyền tệp phân vùng xảy ra thông qua HDFS, hệ thống tệp phân tán cơ bản \[3\].

Ưu điểm của phân vùng động là số lượng phân vùng thích ứng với tổng khối lượng dữ liệu. Nếu chỉ có một lượng nhỏ dữ liệu thì một số lượng phân vùng nhỏ là đủ, do đó chi phí chung sẽ nhỏ; nếu có một lượng dữ liệu khổng lồ, kích thước của từng phân vùng riêng lẻ sẽ bị giới hạn ở mức tối đa có thể cấu hình được \[23\].

Tuy nhiên, cần lưu ý rằng cơ sở dữ liệu trống sẽ bắt đầu bằng một phân vùng duy nhất, vì không có *thông tin tiên nghiệm* về nơi vẽ ranh giới phân vùng. Mặc dù tập dữ liệu có dung lượng nhỏ—cho đến khi đạt đến điểm mà phân vùng đầu tiên được tách ra—tất cả hoạt động ghi phải được xử lý bởi một nút duy nhất trong khi các nút khác không hoạt động. Để giảm thiểu vấn đề này, HBase và MongoDB cho phép cấu hình một bộ phân vùng ban đầu trên cơ sở dữ liệu trống (điều này được gọi là *phân tách* *trước*). Trong trường hợp phân vùng theo phạm vi khóa, việc phân tách trước yêu cầu bạn phải biết phân phối khóa sẽ trông như thế nào \[4, 26\].

Phân vùng động không chỉ phù hợp với dữ liệu được phân vùng theo phạm vi khóa mà còn có thể được sử dụng tốt với dữ liệu được phân vùng theo hàm băm. MongoDB kể từ phiên bản 2.4 hỗ trợ cả phân vùng khóa và phân vùng băm, đồng thời nó phân chia các phân vùng một cách linh hoạt trong cả hai trường hợp.

### Phân vùng tương ứng với các nút

Với phân vùng động, số lượng phân vùng tỷ lệ thuận với kích thước của tập dữ liệu, vì quá trình phân tách và hợp nhất giữ kích thước của mỗi phân vùng nằm trong khoảng tối thiểu và tối đa cố định. Mặt khác, với một số cố định của các phân vùng, kích thước của mỗi phân vùng tỷ lệ thuận với kích thước của tập dữ liệu. Trong cả hai trường hợp này, số lượng phân vùng không phụ thuộc vào số lượng nút. Tùy chọn thứ ba, được Cassandra và Ketama sử dụng, là tạo số lượng phân vùng tỷ lệ thuận với số lượng nút—nói cách khác, có số lượng phân vùng cố định *mỗi nút* \[23, 27, 28\]. Trong trường hợp này, kích thước của mỗi phân vùng tăng tỷ lệ thuận với kích thước tập dữ liệu trong khi số lượng nút không thay đổi, nhưng khi bạn tăng số lượng nút, các phân vùng lại trở nên nhỏ hơn.  Vì khối lượng dữ liệu lớn hơn thường yêu cầu số lượng nút lớn hơn để lưu trữ nên phương pháp này cũng giữ cho kích thước của mỗi phân vùng khá ổn định.

Khi một nút mới tham gia vào cụm, nó chọn ngẫu nhiên một số phân vùng hiện có cố định để phân chia, sau đó sở hữu một nửa của mỗi phân vùng được phân chia đó trong khi vẫn giữ nguyên nửa còn lại của mỗi phân vùng. Việc ngẫu nhiên hóa có thể tạo ra sự phân chia không công bằng, nhưng khi tính trung bình trên một số lượng phân vùng lớn hơn (trong Casandra, 256 phân vùng cho mỗi nút theo mặc định), nút mới cuối cùng sẽ nhận một phần tải hợp lý từ các nút hiện có. Cassandra 3.0 đã giới thiệu một thuật toán tái cân bằng thay thế nhằm tránh sự phân chia không công bằng \[29\]. Việc chọn ngẫu nhiên các ranh giới phân vùng yêu cầu sử dụng phân vùng dựa trên hàm băm (vì vậy các ranh giới có thể được chọn từ phạm vi số do hàm băm tạo ra). Thật vậy, cách tiếp cận này tương ứng chặt chẽ nhất với định nghĩa ban đầu về băm nhất quán \[7\] (xem “Băm nhất quán” trên trang 204). Các hàm băm mới hơn có thể đạt được hiệu quả tương tự với chi phí siêu dữ liệu thấp hơn \[8\].

### Hoạt động: Tái cân bằng tự động hoặc thủ công

Có một câu hỏi quan trọng liên quan đến việc tái cân bằng mà chúng tôi đã bỏ qua: việc tái cân bằng diễn ra tự động hay thủ công?

Có một sự khác biệt giữa việc tái cân bằng hoàn toàn tự động (hệ thống tự động quyết định thời điểm di chuyển các phân vùng từ nút này sang nút khác mà không có bất kỳ tương tác nào của quản trị viên) và hoàn toàn thủ công (việc gán phân vùng cho các nút được quản trị viên cấu hình rõ ràng và chỉ thay đổi khi quản trị viên cấu hình lại nó một cách rõ ràng). Ví dụ: Couchbase, Riak và Voldemort tự động tạo phân vùng được đề xuất nhưng yêu cầu quản trị viên phải cam kết trước khi nó có hiệu lực.

Việc tái cân bằng hoàn toàn tự động có thể thuận tiện vì có ít công việc vận hành hơn để thực hiện bảo trì thông thường. Tuy nhiên, nó có thể không thể đoán trước được. Tái cân bằng là một hoạt động tốn kém vì nó yêu cầu định tuyến lại các yêu cầu và di chuyển một lượng lớn dữ liệu từ nút này sang nút khác. Nếu không được thực hiện cẩn thận, quá trình này có thể làm quá tải mạng hoặc các nút và gây tổn hại đến hiệu suất của các yêu cầu khác trong khi quá trình tái cân bằng đang diễn ra.

**Rebalancing Partitions** **|** **213**

Việc tự động hóa như vậy có thể nguy hiểm khi kết hợp với việc phát hiện lỗi tự động. Ví dụ: giả sử một nút bị quá tải và tạm thời phản hồi chậm các yêu cầu. Các nút khác kết luận rằng nút quá tải đã chết và tự động cân bằng lại cụm để di chuyển tải ra khỏi nút đó. Điều này gây thêm tải cho nút quá tải, các nút khác và mạng—làm cho tình hình trở nên tồi tệ hơn và có khả năng gây ra lỗi phân tầng.

Vì lý do đó, việc có con người tham gia vào quá trình tái cân bằng có thể là một điều tốt. Nó chậm hơn so với quy trình hoàn toàn tự động nhưng có thể giúp ngăn ngừa những bất ngờ trong vận hành.

### Yêu cầu định tuyến

Hiện tại chúng tôi đã phân vùng tập dữ liệu của mình trên nhiều nút chạy trên nhiều máy.  Nhưng vẫn còn một câu hỏi mở: khi khách hàng muốn đưa ra yêu cầu, làm sao nó biết nên kết nối với nút nào?  Khi các phân vùng được cân bằng lại, việc gán phân vùng cho các nút sẽ thay đổi.  Ai đó cần theo dõi những thay đổi đó để trả lời câu hỏi: nếu tôi muốn đọc hoặc viết khóa “foo”, tôi cần kết nối với địa chỉ IP và số cổng nào?

Đây là một ví dụ của một vấn đề tổng quát hơn được gọi là  *khám phá dịch vụ*, vấn đề này không chỉ giới hạn ở cơ sở dữ liệu. Bất kỳ phần mềm nào có thể truy cập qua mạng đều gặp phải vấn đề này, đặc biệt nếu phần mềm đó hướng tới tính sẵn sàng cao (chạy trong cấu hình dự phòng trên nhiều máy).  Nhiều công ty đã viết các công cụ khám phá dịch vụ nội bộ của riêng họ và nhiều công cụ trong số này đã được phát hành dưới dạng nguồn mở \[30\].

Ở mức độ cao hơn, có một số cách tiếp cận khác nhau cho vấn đề này (được minh họa trong Hình 6-7):

1. Cho phép khách hàng liên hệ với bất kỳ nút nào (ví dụ: thông qua bộ cân bằng tải vòng tròn). Nếu nút đó tình cờ sở hữu phân vùng mà yêu cầu được áp dụng, nó có thể xử lý yêu cầu trực tiếp;  mặt khác, nó chuyển tiếp yêu cầu đến nút thích hợp, nhận phản hồi và chuyển phản hồi đó đến máy khách.
2. Trước tiên, hãy gửi tất cả yêu cầu từ máy khách đến tầng định tuyến để xác định nút sẽ xử lý từng yêu cầu và chuyển tiếp yêu cầu đó cho phù hợp.  Tầng định tuyến này không tự xử lý bất kỳ yêu cầu nào; nó chỉ hoạt động như một bộ cân bằng tải nhận biết phân vùng.
3. Yêu cầu khách hàng biết về việc phân vùng và gán phân vùng cho các nút.  Trong trường hợp này, máy khách có thể kết nối trực tiếp với nút thích hợp mà không cần bất kỳ trung gian nào.

Trong mọi trường hợp, vấn đề chính là: làm thế nào thành phần đưa ra quyết định định tuyến (có thể là một trong các nút, tầng định tuyến hoặc máy khách) tìm hiểu về những thay đổi trong việc gán phân vùng cho các nút?

![Hình](/img/p237-61.jpg)

*Hình 6-7. Ba cách khác nhau để định tuyến yêu cầu đến nút bên phải.*

Đây là một vấn đề đầy thách thức vì điều quan trọng là tất cả những người tham gia phải đồng ý— nếu không các yêu cầu sẽ được gửi đến sai nút và không được xử lý chính xác. Có các giao thức để đạt được sự đồng thuận trong hệ thống phân tán, nhưng chúng khó thực hiện chính xác (xem Chương 9).

Nhiều hệ thống dữ liệu phân tán dựa vào dịch vụ phối hợp riêng biệt như Zoo‐ Keeper để theo dõi siêu dữ liệu cụm này, như được minh họa trong Hình 6-8. Mỗi nút tự đăng ký trong ZooKeeper và ZooKeeper duy trì ánh xạ có thẩm quyền của các phân vùng tới các nút.  Các tác nhân khác, chẳng hạn như tầng định tuyến hoặc ứng dụng khách nhận biết phân vùng, có thể đăng ký thông tin này trong ZooKeeper. Bất cứ khi nào một phân vùng thay đổi quyền sở hữu hoặc một nút được thêm hoặc xóa, ZooKeeper sẽ thông báo cho tầng định tuyến để nó có thể cập nhật thông tin định tuyến của nó.

![Hình](/img/p237-62.jpg)

*Hình 6-8. Sử dụng ZooKeeper để theo dõi việc gán phân vùng cho các nút.*

**Request Routing** **|** **215**

Ví dụ: Espresso của LinkedIn sử dụng Helix \[31\] để quản lý cụm (do đó dựa vào ZooKeeper), triển khai tầng định tuyến như trong Hình 6-8. HBase, SolrCloud và Kafka cũng sử dụng ZooKeeper để theo dõi việc phân vùng. MongoDB có kiến trúc tương tự, nhưng nó dựa trên việc triển khai *máy chủ cấu hình* của chính nó và các daemon *mongos* làm tầng định tuyến.

Cassandra và Riak thực hiện một cách tiếp cận khác: họ sử dụng *giao thức tin đồn* giữa các nút để phổ biến mọi thay đổi về trạng thái cụm. Các yêu cầu có thể được gửi đến bất kỳ nút nào và nút đó sẽ chuyển tiếp chúng đến nút thích hợp cho phân vùng được yêu cầu (cách tiếp cận 1 trong Hình 6-7). Mô hình này đặt các nút cơ sở dữ liệu phức tạp hơn nhưng tránh sự phụ thuộc vào dịch vụ điều phối bên ngoài như ZooKeeper. Couchbase không tự động cân bằng lại, giúp đơn giản hóa thiết kế. Thông thường, nó được định cấu hình với tầng định tuyến có tên  *moxi*, tầng này tìm hiểu về các thay đổi định tuyến từ các nút cụm \[32\].

Khi sử dụng tầng định tuyến hoặc khi gửi yêu cầu đến một nút ngẫu nhiên, máy khách vẫn cần tìm địa chỉ IP để kết nối.  Chúng không thay đổi nhanh như việc gán phân vùng cho các nút, vì vậy chỉ cần sử dụng DNS cho mục đích này là đủ.

### Thực thi truy vấn song song

Cho đến nay chúng ta đã tập trung vào các truy vấn rất đơn giản đọc hoặc ghi một khóa duy nhất (cộng với các truy vấn phân tán/thu thập trong trường hợp các chỉ mục phụ được phân vùng tài liệu). Đây là về mức độ truy cập được hỗ trợ bởi hầu hết các kho dữ liệu phân tán NoSQL. Tuy nhiên, các sản phẩm cơ sở dữ liệu quan hệ  *xử lý song song đại chúng* (MPP), thường được sử dụng để phân tích, lại phức tạp hơn nhiều về các loại truy vấn mà chúng hỗ trợ. Một truy vấn kho dữ liệu điển hình chứa một số hoạt động nối, lọc, nhóm và tổng hợp. Trình tối ưu hóa truy vấn MPP chia truy vấn phức tạp này thành một số giai đoạn thực hiện và phân vùng, nhiều giai đoạn trong số đó có thể được thực thi song song trên các nút khác nhau của cụm cơ sở dữ liệu. Các truy vấn liên quan đến việc quét qua các phần lớn của tập dữ liệu đặc biệt được hưởng lợi từ việc thực thi song song như vậy.

Thực hiện song song nhanh các truy vấn kho dữ liệu là một chủ đề chuyên biệt và do tầm quan trọng của việc phân tích trong kinh doanh nên nó nhận được rất nhiều sự quan tâm về mặt thương mại. Chúng ta sẽ thảo luận về một số kỹ thuật thực hiện truy vấn song song trong Chương 10. Để biết tổng quan chi tiết hơn về các kỹ thuật được sử dụng trong cơ sở dữ liệu song song, vui lòng xem tài liệu tham khảo \[1, 33\].

## Tóm tắt

Trong chương này, chúng ta đã khám phá các cách khác nhau để phân chia một tập dữ liệu lớn thành các tập con nhỏ hơn. Việc phân vùng là cần thiết khi bạn có quá nhiều dữ liệu đến mức việc lưu trữ và xử lý nó trên một máy không còn khả thi nữa.

Mục tiêu của việc phân vùng là trải đều dữ liệu và tải truy vấn trên nhiều máy, tránh các điểm nóng (các nút có tải cao không tương xứng).  Điều này đòi hỏi phải chọn sơ đồ phân vùng phù hợp với dữ liệu của bạn và cân bằng lại các phân vùng khi các nút được thêm vào hoặc xóa khỏi cụm.

Chúng ta đã thảo luận hai cách tiếp cận chính để phân vùng:

- *Phân vùng phạm vi khóa*, trong đó các khóa được sắp xếp và một phân vùng sở hữu tất cả các khóa từ mức tối thiểu đến mức tối đa. Việc sắp xếp có ưu điểm là có thể thực hiện các truy vấn theo phạm vi hiệu quả, nhưng có nguy cơ xảy ra các điểm nóng nếu ứng dụng thường truy cập các khóa gần nhau theo thứ tự đã sắp xếp. Theo cách tiếp cận này, các phân vùng thường được cân bằng lại một cách linh hoạt bằng cách chia phạm vi thành hai phạm vi con khi phân vùng quá lớn.
- *Phân vùng băm*, trong đó hàm băm được áp dụng cho mỗi khóa và một phân vùng sở hữu một phạm vi băm. Phương pháp này phá hủy thứ tự của các khóa, làm cho các truy vấn phạm vi không hiệu quả nhưng có thể phân phối tải đồng đều hơn. Khi phân vùng bằng hàm băm, thông thường phải tạo trước một số phân vùng cố định, gán một số phân vùng cho mỗi nút và di chuyển toàn bộ phân vùng từ nút này sang nút khác khi các nút được thêm hoặc xóa.  Phân vùng động cũng có thể được sử dụng.

Các phương pháp kết hợp cũng có thể thực hiện được, ví dụ như với khóa ghép: sử dụng một phần của khóa để xác định phân vùng và phần khác để sắp xếp thứ tự.

Chúng tôi cũng thảo luận về sự tương tác giữa phân vùng và chỉ mục phụ. Một chỉ mục phụ cũng cần được phân vùng và có hai phương pháp:

- *Chỉ mục được phân vùng tài liệu* (chỉ mục cục bộ), trong đó chỉ mục phụ được lưu trữ trong cùng phân vùng với khóa và giá trị chính. Điều này có nghĩa là chỉ cần cập nhật một phân vùng duy nhất khi ghi, nhưng việc đọc chỉ mục phụ yêu cầu phân tán/tập hợp trên tất cả các phân vùng.
- *Các chỉ mục được phân vùng theo thuật ngữ* (chỉ mục chung), trong đó các chỉ mục phụ được phân vùng riêng biệt, sử dụng các giá trị được lập chỉ mục. Một mục trong chỉ mục phụ có thể bao gồm các bản ghi từ tất cả các phân vùng của khóa chính. Khi một tài liệu được viết ra, một số phân vùng của chỉ mục phụ cần được cập nhật; tuy nhiên, việc đọc có thể được phục vụ từ một phân vùng duy nhất. Cuối cùng, chúng ta đã thảo luận về các kỹ thuật định tuyến truy vấn tới phân vùng thích hợp, bao gồm từ cân bằng tải nhận biết phân vùng đơn giản đến các công cụ thực thi truy vấn song song phức tạp.

Theo thiết kế, mọi phân vùng hầu như hoạt động độc lập—đó là điều cho phép cơ sở dữ liệu được phân vùng có thể mở rộng quy mô cho nhiều máy. Tuy nhiên, các thao tác cần viết to several partitions can be difficult to reason about: for example, what happens if the write to one partition succeeds, but another fails? We will address that question in the following chapters.

### References

\[1\] David J. DeWitt and Jim N. Gray: “Parallel Database Systems: The Future of High Performance Database Systems,” *Communications of the ACM*, volume 35, number 6, pages 85–98, June 1992. doi:10.1145/129888.129894 \[2\] Lars George: “HBase vs. BigTable Comparison,” *larsgeorge.com*, November 2009.

\[3\] “The Apache HBase Reference Guide,” Apache Software Foundation, *hbase.apache.org*, 2014.

\[4\] MongoDB, Inc.: “New Hash-Based Sharding Feature in MongoDB 2.4,” *blog.mon‐* *godb.org*, April 10, 2013.

\[5\] Ikai Lan: “App Engine Datastore Tip: Monotonically Increasing Values Are Bad,” *ikaisays.com*, January 25, 2011.

\[6\] Martin Kleppmann: “Java’s hashCode Is Not Safe for Distributed Systems,” *mar‐* *tin.kleppmann.com*, June 18, 2012.

\[7\] David Karger, Eric Lehman, Tom Leighton, et al.: “Consistent Hashing and Ran‐ dom Trees: Distributed Caching Protocols for Relieving Hot Spots on the World Wide Web,” at *29th Annual ACM Symposium on Theory of Computing* (STOC), pages 654–663, 1997. doi:10.1145/258533.258660 \[8\] John Lamping and Eric Veach: “A Fast, Minimal Memory, Consistent Hash Algo‐ rithm,” *arxiv.org*, June 2014.

\[9\] Eric Redmond: “A Little Riak Book,” Version 1.4.0, Basho Technologies, Septem‐ ber 2013.

\[10\] “Couchbase 2.5 Administrator Guide,” Couchbase, Inc., 2014.

\[11\] Avinash Lakshman and Prashant Malik: “Cassandra – A Decentralized Struc‐ tured Storage System,” at *3rd ACM SIGOPS International Workshop on Large Scale* *Distributed Systems and Middleware* (LADIS), October 2009.

\[12\] Jonathan Ellis: “Facebook’s Cassandra Paper, Annotated and Compared to Apache Cassandra 2.0,” *datastax.com*, September 12, 2013.

\[13\] “Introduction to Cassandra Query Language,” DataStax, Inc., 2014.

\[14\] Samuel Axon: “3% of Twitter’s Servers Dedicated to Justin Bieber,” *masha‐* *ble.com*, September 7, 2010.

\[15\] “Riak 1.4.8 Docs,” Basho Technologies, Inc., 2014.

\[16\] Richard Low: “Điểm hấp dẫn cho việc lập chỉ mục thứ cấp Cassandra,” *wentnet.com*, ngày 21 tháng 10 năm 2013.

\[17\] Zachary Tong: “Tùy chỉnh định tuyến tài liệu của bạn,”  *elasticsearch.org*, ngày 3 tháng 6 năm 2013.

\[18\] “Hướng dẫn tham khảo Apache Solr,” Tổ chức phần mềm Apache, 2014.

\[19\] Andrew Pavlo: “Câu hỏi thường gặp về H-Store,”  *hstore.cs.Brown.edu*, tháng 10 năm 2013.

\[20\] “Hướng dẫn dành cho nhà phát triển Amazon DynamoDB,” Amazon Web Services, Inc., 2014.

\[21\] Rusty Klophaus: “Sự khác biệt giữa 2I và Tìm kiếm,” gửi email tới danh sách gửi thư của *riak-users*, *lists.basho.com*, ngày 25 tháng 10 năm 2011.

\[22\] Donald K. Burleson: “Phân vùng đối tượng trong Oracle,” *dba-oracle.com*, ngày 8 tháng 11 năm 2000.

\[23\] Eric Evans: “Suy nghĩ lại về cấu trúc liên kết trong Cassandra,” tại *ApacheCon* *Europe*, tháng 11 năm 2012.

\[24\] Rafał Kuć: “Giải thích về định tuyến lại API,” *elasticsearchserverbook.com*, ngày 30 tháng 9 năm 2013.

\[25\] “Tài liệu về dự án Voldemort,” *project-voldemort.com*.

\[26\] Enis Soztutar: “Tách và hợp nhất khu vực Apache HBase,” *hortonworks.com*, ngày 1 tháng 2 năm 2013.

\[27\] Brandon Williams: “Các nút ảo trong Cassandra 1.2,”  *datastax.com*, ngày 4 tháng 12 năm 2012.

\[28\] Richard Jones: “libketama: Thư viện băm nhất quán dành cho khách hàng Memcached,” *metabrew.com*, ngày 10 tháng 4 năm 2007.

\[29\] Branimir Lambov: “Thuật toán phân bổ mã thông báo mới trong Cassandra 3.0,” *data-stax.com*, ngày 28 tháng 1 năm 2016.

\[30\] Jason Wilder: “Khám phá dịch vụ nguồn mở,”  *jasonwilder.com*, tháng 2 năm 2014.

\[31\] Kishore Gopalakrishna, Shi Lu, Zhen Zhang, và cộng sự: “Giải quyết vấn đề quản lý cụm bằng Helix,” tại  *Hội nghị chuyên đề ACM về điện toán đám mây* (SoCC), tháng 10 năm 2012. doi:10.1145/2391229.2391248

\[32\] “Hướng dẫn sử dụng Moxi 1.8,” Couchbase, Inc., 2014.

\[33\] Shivnath Babu và Herodotos Herodotou: “Cơ sở dữ liệu song song lớn và hệ thống MapReduce,”  *Nền tảng và xu hướng trong cơ sở dữ liệu*, tập 5, số 1, trang 1–104, tháng 11 năm 2013. doi:10.1561/1900000036

![Hình](/img/p242-63.jpg)

