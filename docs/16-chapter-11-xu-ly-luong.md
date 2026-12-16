---
title: "CHAPTER 11 Xử lý luồng"
---

# CHAPTER 11 Xử lý luồng

*Một hệ thống phức tạp hoạt động được luôn được phát triển từ một hệ thống đơn giản* *hoạt động được. Mệnh đề ngược lại cũng có vẻ đúng: Một hệ thống phức tạp được thiết* *kế từ đầu sẽ không bao giờ hoạt động được và không thể chế tạo để hoạt động được.*

—John Gall, *Hệ thống học* (1975)

Trong Chương 10, chúng ta đã thảo luận về xử lý hàng loạt—các kỹ thuật đọc một tập hợp các tệp làm đầu vào và tạo ra một tập hợp các tệp đầu ra mới. Đầu ra là một dạng *dữ liệu dẫn xuất*; nghĩa là, một tập dữ liệu có thể được tạo lại bằng cách chạy lại quy trình hàng loạt nếu cần. Chúng tôi đã thấy ý tưởng đơn giản nhưng mạnh mẽ này có thể được sử dụng như thế nào để tạo chỉ mục tìm kiếm, hệ thống đề xuất, phân tích và hơn thế nữa. Tuy nhiên, một giả định lớn vẫn tồn tại xuyên suốt Chương 10: cụ thể là, đầu vào bị giới hạn—tức là, có kích thước hữu hạn và đã biết—để quy trình xử lý hàng loạt biết khi nào nó đọc xong đầu vào. Ví dụ: thao tác sắp xếp là trọng tâm của MapReduce phải đọc toàn bộ đầu vào trước khi có thể bắt đầu tạo đầu ra: có thể xảy ra trường hợp bản ghi đầu vào cuối cùng là bản ghi có khóa thấp nhất và do đó cần phải là bản ghi đầu ra đầu tiên, vì vậy, việc bắt đầu đầu ra sớm không phải là một lựa chọn.

Trên thực tế, rất nhiều dữ liệu không bị giới hạn vì nó đến dần dần theo thời gian: người dùng của bạn đã tạo ra dữ liệu ngày hôm qua và hôm nay và họ sẽ tiếp tục tạo ra nhiều dữ liệu hơn vào ngày mai. Trừ khi bạn ngừng kinh doanh, quá trình này sẽ không bao giờ kết thúc và do đó, tập dữ liệu không bao giờ “hoàn thành” theo bất kỳ cách có ý nghĩa nào \[1\].  Do đó, bộ xử lý hàng loạt phải chia dữ liệu một cách giả tạo thành các phần có thời lượng cố định: ví dụ: xử lý dữ liệu trị giá một ngày vào cuối mỗi ngày hoặc xử lý dữ liệu trị giá một giờ vào cuối mỗi giờ.

Vấn đề với quy trình hàng loạt hàng ngày là những thay đổi ở đầu vào chỉ được phản ánh ở đầu ra một ngày sau đó, điều này quá chậm đối với nhiều người dùng thiếu kiên nhẫn. Để giảm độ trễ, chúng ta có thể chạy quá trình xử lý thường xuyên hơn—chẳng hạn như xử lý dữ liệu trị giá một giây vào cuối mỗi giây—hoặc thậm chí liên tục, bỏ qua thời gian cố định cắt hoàn toàn và đơn giản xử lý mọi sự kiện khi nó xảy ra.  Đó là ý tưởng đằng sau việc *xử lý luồng*.

Nói chung, “luồng” đề cập đến dữ liệu được cung cấp dần dần theo thời gian. Khái niệm này xuất hiện ở nhiều nơi: trong `stdin` và `stdout` của Unix, ngôn ngữ lập trình (danh sách lười) \[2\], API hệ thống tệp (chẳng hạn như `FileInputStream` của Java), kết nối TCP, phân phối âm thanh và video qua internet, v.v.

Trong chương này, chúng ta sẽ xem *luồng sự kiện* như một cơ chế quản lý dữ liệu: đối tác không bị giới hạn, được xử lý tăng dần đối với dữ liệu hàng loạt mà chúng ta đã thấy trong chương trước. Trước tiên chúng ta sẽ thảo luận về cách các luồng được biểu diễn, lưu trữ và truyền qua mạng.  Trong “Cơ sở dữ liệu và luồng” ở trang 451, chúng tôi sẽ điều tra mối quan hệ giữa luồng và cơ sở dữ liệu. Và cuối cùng, trong “Luồng xử lý” ở trang 464, chúng ta sẽ khám phá các phương pháp và công cụ để xử lý liên tục các luồng đó cũng như những cách chúng có thể được sử dụng để xây dựng ứng dụng. **Truyền luồng sự kiện** Trong thế giới xử lý hàng loạt, đầu vào và đầu ra của một công việc là các tệp (có thể trên hệ thống tệp phân tán). Tương đương phát trực tuyến trông như thế nào?

Khi đầu vào là một tệp (một chuỗi byte), bước xử lý đầu tiên thường là phân tích nó thành một chuỗi các bản ghi. Trong ngữ cảnh xử lý luồng, một bản ghi thường được gọi là  *sự kiện*, nhưng về cơ bản nó giống nhau: một đối tượng nhỏ, khép kín, bất biến chứa các chi tiết về điều gì đó đã xảy ra tại một thời điểm nào đó. Một sự kiện thường chứa dấu thời gian cho biết thời điểm nó xảy ra theo đồng hồ thời gian trong ngày (xem “Đồng hồ đơn điệu so với đồng hồ thời gian trong ngày” trên trang 288).

Ví dụ: sự việc đã xảy ra có thể là hành động mà người dùng đã thực hiện, chẳng hạn như xem trang hoặc mua hàng. Nó cũng có thể bắt nguồn từ máy, chẳng hạn như phép đo định kỳ từ cảm biến nhiệt độ hoặc chỉ số sử dụng CPU. Trong ví dụ về “Xử lý hàng loạt bằng các công cụ Unix” ở trang 391, mỗi dòng của nhật ký máy chủ web là một sự kiện.

Một sự kiện có thể được mã hóa dưới dạng chuỗi văn bản hoặc JSON hoặc có thể ở dạng nhị phân nào đó, như đã thảo luận trong Chương 4. Mã hóa này cho phép bạn lưu trữ một sự kiện, ví dụ như bằng cách thêm nó vào một tệp, chèn nó vào một bảng quan hệ hoặc ghi nó vào cơ sở dữ liệu tài liệu.  Nó cũng cho phép bạn gửi sự kiện qua mạng đến một nút khác để xử lý nó.

Trong xử lý hàng loạt, một tệp được ghi một lần và sau đó có thể được đọc bởi nhiều công việc. Tương tự, trong thuật ngữ phát trực tuyến, một sự kiện được tạo một lần bởi  *nhà sản xuất* (còn được gọi là *nhà xuất bản* hoặc *người gửi*) và sau đó có khả năng được xử lý bởi nhiều *người tiêu* *dùng* (*người đăng ký* hoặc  *người nhận*) \[3\].  Trong một hệ thống tập tin, tên tập tin xác định một tập hợp các hồ sơ liên quan;  trong hệ thống phát trực tuyến, các sự kiện liên quan thường được nhóm lại với nhau thành một *chủ đề* hoặc *luồng*.

Về nguyên tắc, một tệp hoặc cơ sở dữ liệu là đủ để kết nối người sản xuất và người tiêu dùng: nhà sản xuất ghi mọi sự kiện mà nó tạo ra vào kho dữ liệu và mỗi người tiêu dùng sẽ thăm dò kho dữ liệu định kỳ để kiểm tra các sự kiện đã xuất hiện kể từ lần chạy cuối cùng. Đây thực chất là những gì một quy trình hàng loạt thực hiện khi nó xử lý lượng dữ liệu có giá trị trong một ngày vào cuối mỗi ngày.

Tuy nhiên, khi chuyển sang xử lý liên tục với độ trễ thấp, việc thăm dò sẽ trở nên tốn kém nếu kho dữ liệu không được thiết kế cho kiểu sử dụng này. Bạn thăm dò ý kiến càng thường xuyên thì tỷ lệ yêu cầu trả về sự kiện mới càng thấp và do đó chi phí chung càng cao.  Thay vào đó, sẽ tốt hơn nếu người tiêu dùng được thông báo khi có sự kiện mới xuất hiện.

Theo truyền thống, cơ sở dữ liệu không hỗ trợ tốt loại cơ chế thông báo này: cơ sở dữ liệu quan hệ thường có *các trình kích hoạt*, có thể phản ứng với một thay đổi (ví dụ: một hàng được chèn vào một bảng), nhưng chúng rất hạn chế về những gì chúng có thể làm và phần nào được cân nhắc kỹ trong thiết kế cơ sở dữ liệu \[4, 5\]. Thay vào đó, các công cụ chuyên dụng đã được phát triển nhằm mục đích đưa ra thông báo sự kiện.

### Hệ thống nhắn tin

Cách tiếp cận phổ biến để thông báo cho người tiêu dùng về các sự kiện mới là sử dụng *hệ thống nhắn tin*: nhà sản xuất gửi tin nhắn có chứa sự kiện, sau đó được gửi đến người tiêu dùng. Trước đây chúng ta đã đề cập đến các hệ thống này trong “Luồng dữ liệu truyền tin nhắn” ở trang 136, nhưng bây giờ chúng ta sẽ đi vào chi tiết hơn. Một kênh liên lạc trực tiếp như đường ống Unix hoặc kết nối TCP giữa nhà sản xuất và người tiêu dùng sẽ là một cách đơn giản để triển khai hệ thống nhắn tin. Tuy nhiên, hầu hết các hệ thống nhắn tin đều mở rộng mô hình cơ bản này.  Cụ thể, các đường dẫn Unix và TCP kết nối chính xác một người gửi với một người nhận, trong khi hệ thống nhắn tin cho phép nhiều nút nhà sản xuất gửi tin nhắn đến cùng một chủ đề và cho phép nhiều nút tiêu dùng nhận tin nhắn trong một chủ đề.

Trong mô hình  *xuất bản/đăng ký* này, các hệ thống khác nhau có nhiều cách tiếp cận khác nhau và không có câu trả lời đúng cho mọi mục đích.  Để phân biệt các hệ thống, điều đặc biệt hữu ích là đặt hai câu hỏi sau:

1. *Điều gì xảy ra nếu nhà sản xuất gửi tin nhắn nhanh hơn mức người tiêu dùng có* *thể xử lý chúng?* Nói rộng ra, có ba tùy chọn: hệ thống có thể loại bỏ tin nhắn, đệm tin nhắn vào hàng đợi hoặc áp dụng  *áp lực ngược* (còn được gọi là  *kiểm soát* *luồng*; tức là chặn nhà sản xuất gửi thêm tin nhắn).  Ví dụ: các ống Unix và TCP sử dụng áp suất ngược: chúng có bộ đệm có kích thước cố định nhỏ và nếu

**Transmitting Event Streams** **|** **441** nó đầy, người gửi bị chặn cho đến khi người nhận lấy dữ liệu ra khỏi bộ đệm (xem “Nghẽn mạng và xếp hàng” trên trang 282).

Nếu thư được lưu vào bộ đệm trong hàng đợi, điều quan trọng là phải hiểu điều gì sẽ xảy ra khi hàng đợi đó tăng lên. Hệ thống có gặp sự cố nếu hàng đợi không còn vừa trong bộ nhớ hay nó ghi thông báo vào đĩa? Nếu vậy, việc truy cập ổ đĩa ảnh hưởng như thế nào đến hiệu suất của hệ thống nhắn tin \[6\]?

2. *Điều gì xảy ra nếu các nút gặp sự cố hoặc tạm thời ngoại tuyến—có bất kỳ tin* *nhắn nào bị mất không?* Cũng như cơ sở dữ liệu, độ bền có thể yêu cầu một số sự kết hợp giữa ghi vào đĩa và/hoặc sao chép (xem thanh bên “Sao chép và độ bền” trên trang 227), tính năng này có tính phí. Nếu bạn có đủ khả năng để thỉnh thoảng bị mất tin nhắn, bạn có thể nhận được thông lượng cao hơn và độ trễ thấp hơn trên cùng một phần cứng. Việc mất tin nhắn có được chấp nhận hay không phụ thuộc rất nhiều vào ứng dụng. Ví dụ: với các chỉ số và số liệu cảm biến được truyền định kỳ, việc thỉnh thoảng bị thiếu điểm dữ liệu có lẽ không quan trọng vì dù sao thì giá trị cập nhật cũng sẽ được gửi sau đó một thời gian ngắn.  Tuy nhiên, hãy cẩn thận rằng nếu một số lượng lớn tin nhắn bị loại bỏ, có thể không rõ ràng ngay rằng số liệu không chính xác \[7\]. Nếu bạn đang đếm các sự kiện, điều quan trọng hơn là chúng được gửi đi một cách đáng tin cậy, vì mọi tin nhắn bị mất đều có nghĩa là bộ đếm không chính xác.

Một đặc tính hay của hệ thống xử lý hàng loạt mà chúng ta đã khám phá trong Chương 10 là chúng cung cấp sự đảm bảo độ tin cậy cao: các tác vụ thất bại được tự động thử lại và một phần đầu ra từ các tác vụ thất bại sẽ tự động bị loại bỏ. Điều này có nghĩa là đầu ra giống như khi không có lỗi nào xảy ra, giúp đơn giản hóa mô hình lập trình. Ở phần sau của chương này, chúng tôi sẽ xem xét cách chúng tôi có thể cung cấp những đảm bảo tương tự trong bối cảnh phát trực tuyến.

**Nhắn tin trực tiếp từ nhà sản xuất tới người tiêu dùng** Một số hệ thống nhắn tin sử dụng giao tiếp mạng trực tiếp giữa nhà sản xuất và người tiêu dùng mà không thông qua các nút trung gian:

- UDP multicast được sử dụng rộng rãi trong ngành tài chính cho các luồng như nguồn cấp dữ liệu thị trường chứng khoán, trong đó độ trễ thấp là quan trọng \[8\]. Mặc dù bản thân UDP không đáng tin cậy nhưng các giao thức cấp ứng dụng có thể khôi phục các gói bị mất (nhà sản xuất phải nhớ các gói đã gửi để có thể truyền lại chúng theo yêu cầu).
- Các thư viện nhắn tin không cần môi giới như ZeroMQ \[9\] và nanomsg có cách tiếp cận tương tự, triển khai nhắn tin xuất bản/đăng ký qua TCP hoặc IP multicast.
- StatsD \[10\] và Brubeck \[7\] sử dụng tin nhắn UDP không đáng tin cậy để thu thập số liệu từ tất cả các máy trên mạng và theo dõi chúng. (Trong giao thức StatsD, số liệu bộ đếm chỉ chính xác nếu nhận được tất cả tin nhắn; sử dụng UDP làm cho số liệu gần đúng nhất \[11\]. Xem thêm “TCP so với UDP” trên trang 283.)
- Nếu người tiêu dùng hiển thị một dịch vụ trên mạng, nhà sản xuất có thể thực hiện yêu cầu HTTP hoặc RPC trực tiếp (xem “Luồng dữ liệu thông qua dịch vụ: REST và RPC” trên trang 131) để đẩy thông báo đến người tiêu dùng. Đây là ý tưởng đằng sau webhooks \[12\], một mẫu trong đó URL gọi lại của một dịch vụ được đăng ký với dịch vụ khác và đưa ra yêu cầu tới URL đó bất cứ khi nào một sự kiện xảy ra. Mặc dù các hệ thống nhắn tin trực tiếp này hoạt động tốt trong các tình huống mà chúng được thiết kế nhưng nhìn chung chúng yêu cầu mã ứng dụng phải nhận biết được khả năng mất tin nhắn.  Những lỗi mà chúng có thể chịu đựng được khá hạn chế: ngay cả khi các giao thức phát hiện và truyền lại các gói bị mất trong mạng, chúng thường cho rằng nhà sản xuất và người tiêu dùng liên tục trực tuyến.

Nếu người tiêu dùng ngoại tuyến, họ có thể bỏ lỡ các tin nhắn đã được gửi trong khi không thể truy cập được. Một số giao thức cho phép nhà sản xuất thử lại việc gửi tin nhắn không thành công, nhưng phương pháp này có thể bị hỏng nếu nhà sản xuất gặp sự cố, làm mất bộ đệm của các tin nhắn mà lẽ ra phải thử lại.

**Người môi giới tin nhắn** Một giải pháp thay thế được sử dụng rộng rãi là gửi tin nhắn qua *nhà môi giới tin* *nhắn* (còn được gọi là  *hàng đợi tin nhắn*), về cơ bản là một loại cơ sở dữ liệu được tối ưu hóa để xử lý các luồng tin nhắn \[13\]. Nó chạy như một máy chủ, trong đó người sản xuất và người tiêu dùng kết nối với nó với tư cách là khách hàng. Nhà sản xuất viết tin nhắn cho nhà môi giới và người tiêu dùng nhận được chúng bằng cách đọc chúng từ nhà môi giới. Bằng cách tập trung dữ liệu vào nhà môi giới, các hệ thống này có thể dễ dàng chấp nhận các khách hàng đến và đi (kết nối, ngắt kết nối và gặp sự cố) và thay vào đó, câu hỏi về độ bền được chuyển sang nhà môi giới. Một số trình môi giới tin nhắn chỉ lưu giữ các tin nhắn trong bộ nhớ, trong khi một số khác (tùy thuộc vào cấu hình) ghi chúng vào đĩa để chúng không bị mất trong trường hợp trình môi giới gặp sự cố. Đối mặt với người tiêu dùng chậm, họ thường cho phép xếp hàng không giới hạn (ngược lại với việc loại bỏ tin nhắn hoặc áp lực ngược), mặc dù lựa chọn này cũng có thể phụ thuộc vào cấu hình. Hậu quả của việc xếp hàng cũng là người tiêu dùng thường *không đồng bộ*: khi nhà sản xuất gửi tin nhắn, thông thường họ chỉ đợi nhà môi giới xác nhận rằng họ đã lưu tin nhắn vào bộ nhớ đệm và không đợi người tiêu dùng xử lý tin nhắn. Việc giao hàng tới người tiêu dùng sẽ diễn ra tại một thời điểm không xác định trong tương lai—thường trong vòng một phần giây, nhưng đôi khi muộn hơn đáng kể nếu có tồn đọng hàng đợi.

### Môi giới tin nhắn so với cơ sở dữ liệu

Một số nhà môi giới tin nhắn thậm chí có thể tham gia vào các giao thức cam kết hai giai đoạn bằng cách sử dụng XA hoặc JTA (xem “Giao dịch phân tán trong thực tế” trên trang 360). Đặc điểm này làm cho

**Transmitting Event Streams** **|** **443** về bản chất chúng khá giống với cơ sở dữ liệu, mặc dù vẫn có những khác biệt thực tế quan trọng giữa nhà môi giới tin nhắn và cơ sở dữ liệu:

- Cơ sở dữ liệu thường lưu giữ dữ liệu cho đến khi nó bị xóa rõ ràng, trong khi hầu hết các nhà môi giới tin nhắn đều tự động xóa tin nhắn khi nó được gửi thành công đến người tiêu dùng. Những nhà môi giới tin nhắn như vậy không phù hợp để lưu trữ dữ liệu lâu dài.
- Vì họ nhanh chóng xóa tin nhắn nên hầu hết những người môi giới tin nhắn đều cho rằng nhóm làm việc của họ khá nhỏ—tức là hàng đợi ngắn. Nếu nhà môi giới cần đệm nhiều tin nhắn vì người tiêu dùng xử lý chậm (có thể làm đổ tin nhắn vào đĩa nếu chúng không còn vừa trong bộ nhớ), thì mỗi tin nhắn riêng lẻ sẽ mất nhiều thời gian hơn để xử lý và thông lượng tổng thể có thể giảm \[6\].
- Cơ sở dữ liệu thường hỗ trợ các chỉ mục phụ và nhiều cách tìm kiếm dữ liệu khác nhau, trong khi các nhà môi giới tin nhắn thường hỗ trợ một số cách đăng ký vào một tập hợp con các chủ đề phù hợp với một số mẫu. Các cơ chế này khác nhau, nhưng cả hai đều là những cách cơ bản để khách hàng chọn phần dữ liệu mà họ muốn biết.
- Khi truy vấn cơ sở dữ liệu, kết quả thường dựa trên ảnh chụp nhanh dữ liệu tại một thời điểm; nếu sau đó một ứng dụng khách khác ghi nội dung nào đó vào cơ sở dữ liệu làm thay đổi kết quả truy vấn thì ứng dụng khách đầu tiên sẽ không phát hiện ra rằng kết quả trước đó của nó hiện đã lỗi thời (trừ khi nó lặp lại truy vấn hoặc thăm dò các thay đổi).  Ngược lại, các nhà môi giới tin nhắn không hỗ trợ các truy vấn tùy ý nhưng họ thông báo cho khách hàng khi dữ liệu thay đổi (tức là khi có tin nhắn mới). Đây là quan điểm truyền thống của các nhà môi giới tin nhắn, được gói gọn trong các tiêu chuẩn như JMS \[14\] và AMQP \[15\] và được triển khai trong các phần mềm như RabbitMQ, ActiveMQ, HornetQ, Qpid, TIBCO Enterprise Message Service, IBM MQ, Azure Service Bus và Google Cloud Pub/Sub \[16\].

**Nhiều người tiêu dùng** Khi nhiều người tiêu dùng đọc tin nhắn trong cùng một chủ đề, hai mẫu tin nhắn chính sẽ được sử dụng, như minh họa trong Hình 11-1:

*Cân bằng tải* Mỗi tin nhắn được gửi đến *một* người tiêu dùng, vì vậy người tiêu dùng có thể chia sẻ công việc xử lý tin nhắn trong chủ đề.  Nhà môi giới có thể chỉ định tin nhắn cho người tiêu dùng một cách tùy ý.  Mẫu này hữu ích khi xử lý thư tốn kém và do đó bạn muốn có thể thêm người tiêu dùng để xử lý song song. (Trong AMQP, bạn có thể triển khai cân bằng tải bằng cách có nhiều khách hàng sử dụng từ cùng một hàng đợi và trong JMS, nó được gọi là  *đăng ký dùng chung*.)

*Tan ra* Mỗi tin nhắn được gửi đến  *tất cả* người tiêu dùng.  Fan-out cho phép một số người tiêu dùng độc lập "bắt sóng" cùng một chương trình phát sóng tin nhắn mà không ảnh hưởng lẫn nhau—tương đương với việc phát trực tuyến khi có một số tác vụ hàng loạt khác nhau đọc cùng một tệp đầu vào. (Tính năng này được cung cấp bởi đăng ký chủ đề trong JMS và liên kết trao đổi trong AMQP.)

![Hình](/img/p467-97.jpg)

*Hình 11-1. (a) Cân bằng tải: chia sẻ công việc sử dụng một chủ đề giữa những* *người tiêu dùng; (b) phân phát: gửi từng tin nhắn tới nhiều người tiêu dùng.*

Hai mẫu này có thể được kết hợp: ví dụ: hai nhóm người tiêu dùng riêng biệt có thể đăng ký một chủ đề, sao cho mỗi nhóm nhận được tất cả các tin nhắn, nhưng trong mỗi nhóm chỉ có một nút nhận được mỗi tin nhắn.

### Lời cảm ơn và gửi lại

Người tiêu dùng có thể gặp sự cố bất cứ lúc nào, vì vậy có thể xảy ra trường hợp nhà môi giới gửi tin nhắn đến người tiêu dùng nhưng người tiêu dùng không bao giờ xử lý nó hoặc chỉ xử lý một phần trước khi gặp sự cố. Để đảm bảo tin nhắn không bị mất, người môi giới tin nhắn sử dụng *xác nhận*: khách hàng phải thông báo rõ ràng cho người môi giới khi xử lý xong tin nhắn để người môi giới có thể xóa nó khỏi hàng đợi. Nếu kết nối với khách hàng bị đóng hoặc hết thời gian chờ mà người môi giới không nhận được xác nhận, thì nó sẽ cho rằng tin nhắn chưa được xử lý và do đó nó sẽ gửi lại tin nhắn cho người tiêu dùng khác. (Lưu ý rằng có thể xảy ra trường hợp tin nhắn thực sự  *đã được* xử lý hoàn toàn nhưng xác nhận đã bị mất trên mạng. Việc xử lý trường hợp này yêu cầu một giao thức cam kết nguyên tử, như đã thảo luận trong “Giao dịch phân tán trong thực tế” trên trang 360.)

**Transmitting Event Streams** **|** **445**

Khi kết hợp với cân bằng tải, hành vi phân phối lại này có tác động thú vị đến thứ tự của thư. Trong Hình 11-2, người tiêu dùng thường xử lý tin nhắn theo thứ tự được nhà sản xuất gửi.  Tuy nhiên, ứng dụng tiêu dùng 2 gặp sự cố khi xử lý tin nhắn *m3*, cùng lúc với ứng dụng tiêu dùng 1 đang xử lý tin nhắn *m4*.  Tin nhắn chưa được xác nhận  *m3* sau đó được gửi lại cho người tiêu dùng 1, kết quả là người tiêu dùng 1 xử lý các tin nhắn theo thứ tự *m4*, *m3*, *m5*. Như vậy,*m3* và *m4* được giao không đúng thứ tự như đơn hàng do nhà sản xuất 1 gửi.

![Hình](/img/p468-98.jpg)

*Hình 11-2. Người tiêu dùng 2 gặp sự cố khi xử lý m3 nên nó được phân phối lại cho* *người tiêu dùng 1 sau đó.*

Ngay cả khi nhà môi giới tin nhắn cố gắng duy trì thứ tự của tin nhắn (theo yêu cầu của cả tiêu chuẩn JMS và AMQP), sự kết hợp giữa cân bằng tải với phân phối lại chắc chắn sẽ dẫn đến việc tin nhắn bị sắp xếp lại. Để tránh sự cố này, bạn có thể sử dụng hàng đợi riêng cho mỗi người tiêu dùng (tức là không sử dụng tính năng cân bằng tải). Việc sắp xếp lại các thông điệp không phải là vấn đề nếu các thông điệp hoàn toàn độc lập với nhau, nhưng nó có thể quan trọng nếu có sự phụ thuộc nhân quả giữa các thông điệp, như chúng ta sẽ thấy ở phần sau của chương.

**Nhật ký được phân vùng** Gửi một gói qua mạng hoặc đưa ra yêu cầu tới dịch vụ mạng thường là một hoạt động nhất thời và không để lại dấu vết lâu dài. Mặc dù có thể ghi lại nó vĩnh viễn (sử dụng tính năng chụp và ghi nhật ký gói), nhưng chúng ta thường không nghĩ theo cách đó. Ngay cả những nhà môi giới tin nhắn ghi tin nhắn vào đĩa một cách lâu dài cũng nhanh chóng xóa chúng lại sau khi chúng được gửi đến người tiêu dùng, bởi vì chúng được xây dựng dựa trên tư duy nhắn tin nhất thời.

Cơ sở dữ liệu và hệ thống tệp có cách tiếp cận ngược lại: mọi thứ được ghi vào cơ sở dữ liệu hoặc tệp thường được mong đợi sẽ được ghi lại vĩnh viễn, ít nhất là cho đến khi ai đó chọn xóa lại một cách rõ ràng.

Sự khác biệt trong tư duy này có tác động lớn đến cách tạo ra dữ liệu phái sinh.  Một tính năng chính của quy trình xử lý hàng loạt, như đã thảo luận trong Chương 10, là bạn có thể chạy chúng nhiều lần, thử nghiệm các bước xử lý mà không có nguy cơ làm hỏng đầu vào (vì đầu vào ở dạng chỉ đọc). Đây không phải là trường hợp gửi tin nhắn kiểu AMQP/JMS: việc nhận một tin nhắn sẽ bị hủy nếu xác nhận khiến nó bị xóa khỏi nhà môi giới, vì vậy bạn không thể chạy lại cùng một người tiêu dùng và mong đợi nhận được kết quả tương tự.

Nếu bạn thêm người tiêu dùng mới vào hệ thống nhắn tin, hệ thống này thường chỉ bắt đầu nhận tin nhắn được gửi sau thời điểm đăng ký;  mọi tin nhắn trước đó đã biến mất và không thể khôi phục được. Ngược lại điều này với các tệp và cơ sở dữ liệu, nơi bạn có thể thêm một ứng dụng khách mới bất kỳ lúc nào và nó có thể đọc dữ liệu được ghi tùy ý trong quá khứ (miễn là nó chưa bị ứng dụng ghi đè hoặc xóa rõ ràng).

Tại sao chúng ta không thể có sự kết hợp, kết hợp phương pháp lưu trữ lâu bền của cơ sở dữ liệu với các tiện ích thông báo có độ trễ thấp của tin nhắn? Đây là ý tưởng đằng sau *trình môi giới tin nhắn dựa trên nhật ký*.

**Sử dụng nhật ký để lưu trữ tin nhắn** Nhật ký chỉ đơn giản là một chuỗi các bản ghi chỉ được thêm vào trên đĩa. Trước đây chúng ta đã thảo luận về nhật ký trong bối cảnh công cụ lưu trữ có cấu trúc nhật ký và nhật ký ghi trước ở Chương 3 và trong bối cảnh sao chép ở Chương 5.

Cấu trúc tương tự có thể được sử dụng để triển khai trình môi giới tin nhắn: nhà sản xuất gửi tin nhắn bằng cách thêm nó vào cuối nhật ký và người tiêu dùng nhận tin nhắn bằng cách đọc nhật ký một cách tuần tự. Nếu người tiêu dùng đến cuối nhật ký, nó sẽ đợi thông báo rằng có tin nhắn mới đã được thêm vào.  Công cụ Unix `tail -f`, theo dõi một tệp để tìm dữ liệu được thêm vào, về cơ bản hoạt động như thế này.

Để mở rộng quy mô tới thông lượng cao hơn mức mà một đĩa đơn có thể cung cấp, nhật ký có thể được *phân vùng* (theo nghĩa của Chương 6). Sau đó, các phân vùng khác nhau có thể được lưu trữ trên các máy khác nhau, làm cho mỗi phân vùng trở thành một nhật ký riêng biệt có thể được đọc và ghi độc lập với các phân vùng khác. Sau đó, một chủ đề có thể được định nghĩa là một nhóm các phân vùng mang các thông báo cùng loại.  Cách tiếp cận này được minh họa trong Hình 11-3.

Trong mỗi phân vùng, nhà môi giới chỉ định một số thứ tự tăng dần đều, hoặc *độ* *lệch*, cho mỗi tin nhắn (trong Hình 11-3, các số trong hộp là phần bù của tin nhắn). Số thứ tự như vậy có ý nghĩa vì một phân vùng chỉ có phần nối thêm, do đó các thông báo trong phân vùng được sắp xếp hoàn toàn. Không có đảm bảo đặt hàng trên các phân vùng khác nhau.

**Transmitting Event Streams** **|** **447**

![Hình](/img/p470-99.jpg)

*Hình 11-3. Nhà sản xuất gửi tin nhắn bằng cách thêm chúng vào tệp phân vùng chủ* *đề và người tiêu dùng đọc các tệp này một cách tuần tự.*

Apache Kafka \[17, 18\], Amazon Kinesis Streams \[19\] và DistributedLog của Twitter \[20, 21\] là các nhà môi giới tin nhắn dựa trên nhật ký hoạt động như thế này. Google Cloud Pub/Sub có kiến trúc tương tự nhưng hiển thị API kiểu JMS thay vì trừu tượng hóa nhật ký \[16\]. Mặc dù các nhà môi giới tin nhắn này ghi tất cả tin nhắn vào đĩa, nhưng họ vẫn có thể đạt được thông lượng hàng triệu tin nhắn mỗi giây bằng cách phân vùng trên nhiều máy và khả năng chịu lỗi bằng cách sao chép tin nhắn \[22, 23\].

### Nhật ký so với nhắn tin truyền thống

Cách tiếp cận dựa trên nhật ký hỗ trợ một cách đơn giản cho việc gửi tin nhắn phân tán, bởi vì một số người tiêu dùng có thể đọc nhật ký một cách độc lập mà không ảnh hưởng lẫn nhau—việc đọc tin nhắn sẽ không xóa tin nhắn đó khỏi nhật ký.  Để đạt được cân bằng tải trên một nhóm người tiêu dùng, thay vì chỉ định các tin nhắn riêng lẻ cho khách hàng tiêu dùng, nhà môi giới có thể chỉ định toàn bộ phân vùng cho các nút trong nhóm người tiêu dùng. Sau đó, mỗi máy khách sẽ sử dụng  *tất cả* các tin nhắn trong các phân vùng mà nó đã được chỉ định. Thông thường, khi người tiêu dùng đã được chỉ định một phân vùng nhật ký, nó sẽ đọc các thông báo trong phân vùng đó một cách tuần tự, theo cách đơn luồng. Phương pháp cân bằng tải chi tiết thô này có một số nhược điểm:

- Số lượng nút chia sẻ công việc tiêu thụ một chủ đề tối đa có thể bằng số lượng phân vùng nhật ký trong chủ đề đó, vì các tin nhắn trong cùng một phân vùng được gửi đến cùng một nút.i
- Nếu một tin nhắn được xử lý chậm, nó sẽ tạm dừng quá trình xử lý các tin nhắn tiếp theo trong phân vùng đó (một dạng chặn đầu dòng; xem “Mô tả Hiệu suất” trên trang 13).

Do đó, trong các tình huống mà việc xử lý tin nhắn có thể tốn kém và bạn muốn xử lý song song trên cơ sở từng tin nhắn và khi việc sắp xếp tin nhắn không quá quan trọng thì kiểu môi giới tin nhắn JMS/AMQP sẽ thích hợp hơn.  Mặt khác, trong các tình huống có thông lượng tin nhắn cao, trong đó mỗi tin nhắn được xử lý nhanh và thứ tự tin nhắn là quan trọng, cách tiếp cận dựa trên nhật ký hoạt động rất tốt.

### Consumer offsets

Việc sử dụng một phân vùng theo tuần tự giúp dễ dàng biết thông báo nào đã được xử lý: tất cả các thông báo có mức chênh lệch nhỏ hơn mức chênh lệch hiện tại của người tiêu dùng đã được xử lý và tất cả các thông báo có mức chênh lệch lớn hơn vẫn chưa được nhìn thấy. Do đó, nhà môi giới không cần theo dõi các xác nhận cho từng tin nhắn - nó chỉ cần ghi lại định kỳ các khoản bù đắp cho người tiêu dùng. Giảm chi phí ghi sổ kế toán và cơ hội phân đợt và phân phối theo phương pháp này giúp tăng thông lượng của các hệ thống dựa trên nhật ký.

Trên thực tế, phần bù này rất giống với *số thứ tự nhật ký* thường thấy trong sao chép cơ sở dữ liệu một đường dẫn đầu và chúng ta đã thảo luận trong phần “Thiết lập người theo dõi mới” trên trang 155. Trong sao chép cơ sở dữ liệu, số thứ tự nhật ký cho phép người theo dõi kết nối lại với người dẫn đầu sau khi nó bị ngắt kết nối và tiếp tục sao chép mà không bỏ qua bất kỳ thao tác ghi nào. Nguyên tắc tương tự được sử dụng ở đây: người môi giới tin nhắn hoạt động giống như cơ sở dữ liệu dẫn đầu và người tiêu dùng giống như người theo dõi. Nếu một nút người tiêu dùng bị lỗi, một nút khác trong nhóm người tiêu dùng sẽ được chỉ định các phân vùng của người tiêu dùng bị lỗi và nó bắt đầu tiêu thụ các tin nhắn ở phần bù được ghi cuối cùng. Nếu người tiêu dùng đã xử lý các tin nhắn tiếp theo nhưng chưa ghi lại phần chênh lệch của chúng thì những tin nhắn đó sẽ được xử lý lần thứ hai khi khởi động lại. Chúng ta sẽ thảo luận các cách giải quyết vấn đề này ở phần sau của chương.

i. It’s possible to create a load balancing scheme in which two consumers share the work of processing a par‐ tition by having both read the full set of messages, but one of them only considers messages with even- numbered offsets while the other deals with the odd-numbered offsets. Alternatively, you could spread message processing over a thread pool, but that approach complicates consumer offset management. In gen‐ eral, single-threaded processing of a partition is preferable, and parallelism can be increased by using more partitions.

**Transmitting Event Streams** **|** **449**

### Disk space usage

Nếu bạn chỉ thêm vào nhật ký, cuối cùng bạn sẽ hết dung lượng đĩa.  Để lấy lại dung lượng ổ đĩa, nhật ký thực sự được chia thành các phân đoạn và đôi khi các phân đoạn cũ sẽ bị xóa hoặc chuyển sang bộ lưu trữ lưu trữ. (Chúng ta sẽ thảo luận về một cách giải phóng không gian đĩa phức tạp hơn sau.)

Điều này có nghĩa là nếu người tiêu dùng chậm không thể theo kịp tốc độ tin nhắn và tụt hậu quá xa so với mức bù đắp của người tiêu dùng đối với một phân đoạn đã bị xóa, thì họ sẽ bỏ lỡ một số tin nhắn. Về mặt hiệu quả, nhật ký triển khai một bộ đệm có kích thước giới hạn để loại bỏ các tin nhắn cũ khi nó đầy, còn được gọi là  *bộ đệm* *tròn* hoặc  *bộ đệm vòng*. Tuy nhiên, vì bộ đệm đó nằm trên đĩa nên nó có thể khá lớn.

Chúng ta hãy thực hiện một phép tính mặt sau của phong bì.  Tại thời điểm viết bài, một ổ cứng lớn thông thường có dung lượng 6 TB và tốc độ ghi tuần tự là 150 MB/s. Nếu bạn viết tin nhắn với tốc độ nhanh nhất có thể thì sẽ mất khoảng 11 giờ để đầy ổ đĩa. Do đó, đĩa có thể đệm các tin nhắn trong 11 giờ, sau đó nó sẽ bắt đầu ghi đè các tin nhắn cũ.  Tỷ lệ này vẫn được giữ nguyên dù bạn sử dụng nhiều ổ cứng, máy. Trong thực tế, việc triển khai hiếm khi sử dụng toàn bộ băng thông ghi của đĩa, do đó, nhật ký thường có thể giữ một bộ đệm cho các tin nhắn có giá trị trong vài ngày hoặc thậm chí vài tuần.

Bất kể bạn lưu giữ tin nhắn trong bao lâu, thông lượng của nhật ký ít nhiều không đổi, vì dù sao thì mọi tin nhắn đều được ghi vào đĩa \[18\]. Hành vi này trái ngược với các hệ thống nhắn tin giữ tin nhắn trong bộ nhớ theo mặc định và chỉ ghi chúng vào đĩa nếu hàng đợi quá lớn: các hệ thống như vậy hoạt động nhanh khi hàng đợi ngắn và trở nên chậm hơn nhiều khi chúng bắt đầu ghi vào đĩa, do đó thông lượng phụ thuộc vào lượng lịch sử được giữ lại.

**Khi người tiêu dùng không thể theo kịp nhà sản xuất** Khi bắt đầu “Hệ thống nhắn tin” ở trang 441, chúng tôi đã thảo luận ba lựa chọn phải làm gì nếu người tiêu dùng không thể theo kịp tốc độ gửi tin nhắn của nhà sản xuất: bỏ tin nhắn, tạm dừng hoặc áp dụng áp lực ngược. Trong cách phân loại này, cách tiếp cận dựa trên nhật ký là một hình thức lưu vào bộ đệm với bộ đệm lớn nhưng có kích thước cố định (bị giới hạn bởi dung lượng ổ đĩa sẵn có).

Nếu người tiêu dùng tụt lại phía sau đến mức các tin nhắn mà họ yêu cầu cũ hơn những gì được lưu giữ trên đĩa, thì nó sẽ không thể đọc được những tin nhắn đó—do đó, nhà môi giới sẽ loại bỏ các tin nhắn cũ quay trở lại xa hơn kích thước của bộ đệm có thể chứa một cách hiệu quả. Bạn có thể theo dõi khoảng cách của người tiêu dùng ở phía sau phần đầu của nhật ký và đưa ra cảnh báo nếu nó bị tụt lại phía sau đáng kể. Vì bộ đệm lớn nên người vận hành có đủ thời gian để khắc phục phần tiêu thụ chậm và cho phép nó bắt kịp trước khi bắt đầu thiếu tin nhắn.

Ngay cả khi người tiêu dùng bị tụt lại quá xa và bắt đầu bỏ lỡ tin nhắn thì chỉ người tiêu dùng đó bị ảnh hưởng; nó không làm gián đoạn dịch vụ cho người tiêu dùng khác. Thực tế này là một lợi thế lớn về mặt vận hành: bạn có thể sử dụng thử nghiệm nhật ký sản xuất cho mục đích phát triển, thử nghiệm hoặc gỡ lỗi mà không phải lo lắng nhiều về việc làm gián đoạn các dịch vụ sản xuất.  Khi một người tiêu dùng ngừng hoạt động hoặc gặp sự cố, nó sẽ ngừng tiêu thụ tài nguyên - điều duy nhất còn lại là phần bù đắp cho người tiêu dùng. Hành vi này cũng trái ngược với các trình môi giới tin nhắn truyền thống, trong đó bạn cần phải cẩn thận xóa bất kỳ hàng đợi nào mà các ứng dụng tiêu thụ đã ngừng hoạt động—nếu không, chúng sẽ tiếp tục tích lũy tin nhắn một cách không cần thiết và lấy đi bộ nhớ của các ứng dụng tiêu thụ vẫn đang hoạt động.

### Phát lại tin nhắn cũ

Trước đây, chúng tôi đã lưu ý rằng với trình môi giới tin nhắn kiểu AMQP và JMS, việc xử lý và xác nhận tin nhắn là một hoạt động phá hoại vì nó khiến các tin nhắn bị xóa trên trình môi giới. Mặt khác, trong một nhà môi giới tin nhắn dựa trên nhật ký, việc sử dụng tin nhắn giống như đọc từ một tệp hơn: đó là thao tác chỉ đọc và không thay đổi nhật ký.

Tác dụng phụ duy nhất của quá trình xử lý, bên cạnh bất kỳ sản lượng nào của người tiêu dùng, là phần bù đắp của người tiêu dùng sẽ tiến lên phía trước. Nhưng phần bù nằm dưới sự kiểm soát của người tiêu dùng, vì vậy nó có thể dễ dàng bị thao túng nếu cần thiết: ví dụ: bạn có thể bắt đầu một bản sao của người tiêu dùng với phần bù của ngày hôm qua và ghi đầu ra vào một vị trí khác, để xử lý lại giá trị tin nhắn của ngày cuối cùng. Bạn có thể lặp lại điều này bao nhiêu lần, thay đổi mã xử lý.

Khía cạnh này làm cho việc nhắn tin dựa trên nhật ký giống các quy trình hàng loạt ở chương trước hơn, trong đó dữ liệu dẫn xuất được tách biệt rõ ràng khỏi dữ liệu đầu vào thông qua quy trình chuyển đổi có thể lặp lại.  Nó cho phép thử nghiệm nhiều hơn và phục hồi dễ dàng hơn sau các lỗi và sai sót, khiến nó trở thành một công cụ tốt để tích hợp các luồng dữ liệu trong một tổ chức \[24\].

## Cơ sở dữ liệu và luồng

Chúng tôi đã rút ra một số so sánh giữa các nhà môi giới tin nhắn và cơ sở dữ liệu. Mặc dù theo truyền thống, chúng được coi là các loại công cụ riêng biệt, nhưng chúng tôi thấy rằng các nhà môi giới tin nhắn dựa trên nhật ký đã thành công trong việc lấy ý tưởng từ cơ sở dữ liệu và áp dụng chúng vào nhắn tin. Chúng ta cũng có thể làm ngược lại: lấy ý tưởng từ tin nhắn và luồng rồi áp dụng chúng vào cơ sở dữ liệu. Trước đây chúng ta đã nói rằng sự kiện là bản ghi lại một điều gì đó đã xảy ra tại một thời điểm nào đó.  Sự việc xảy ra có thể là hành động của người dùng (ví dụ: nhập truy vấn tìm kiếm) hoặc đọc cảm biến nhưng cũng có thể là  *ghi vào cơ sở dữ liệu*. Việc một cái gì đó được ghi vào cơ sở dữ liệu là một sự kiện có thể được ghi lại, lưu trữ và hỗ trợ.

chấm dứt. Quan sát này cho thấy rằng kết nối giữa cơ sở dữ liệu và luồng chạy sâu hơn chỉ là việc lưu trữ vật lý các nhật ký trên đĩa—nó khá cơ bản.

Trên thực tế, nhật ký sao chép (xem “Triển khai nhật ký sao chép” trên trang 158) là một luồng các sự kiện ghi cơ sở dữ liệu, do người đứng đầu tạo ra khi xử lý các giao dịch. Những người theo dõi áp dụng luồng ghi đó vào bản sao cơ sở dữ liệu của riêng họ và do đó thu được một bản sao chính xác của cùng một dữ liệu.  Các sự kiện trong nhật ký sao chép mô tả những thay đổi dữ liệu đã xảy ra.

Chúng tôi cũng đã tìm hiểu nguyên tắc *sao chép máy trạng thái* trong “Phát sóng tổng đơn hàng” trên trang 348, trong đó nêu rõ: nếu mọi sự kiện thể hiện một lần ghi vào cơ sở dữ liệu và mọi bản sao đều xử lý các sự kiện giống nhau theo cùng một thứ tự thì tất cả các bản sao sẽ kết thúc ở trạng thái cuối cùng giống nhau. (Xử lý một sự kiện được coi là một hoạt động xác định.) Đó chỉ là một trường hợp khác của luồng sự kiện! Trong phần này, trước tiên chúng ta sẽ xem xét một vấn đề phát sinh trong các hệ thống dữ liệu không đồng nhất, sau đó khám phá cách chúng ta có thể giải quyết nó bằng cách đưa ý tưởng từ các luồng sự kiện vào cơ sở dữ liệu.

### Đảm bảo hệ thống luôn đồng bộ

Như chúng ta đã thấy trong suốt cuốn sách này, không có một hệ thống nào có thể đáp ứng tất cả các nhu cầu lưu trữ, truy vấn và xử lý dữ liệu.  Trong thực tế, hầu hết các ứng dụng không cần thiết đều cần kết hợp một số công nghệ khác nhau để đáp ứng yêu cầu của chúng: ví dụ: sử dụng cơ sở dữ liệu OLTP để phục vụ các yêu cầu của người dùng, bộ đệm để tăng tốc các yêu cầu phổ biến, chỉ mục toàn văn bản để xử lý các truy vấn tìm kiếm và kho dữ liệu để phân tích. Mỗi trong số này có bản sao dữ liệu riêng, được lưu trữ dưới dạng biểu diễn riêng được tối ưu hóa cho các mục đích riêng. Vì dữ liệu giống nhau hoặc có liên quan xuất hiện ở nhiều nơi khác nhau nên chúng cần được đồng bộ hóa với nhau: nếu một mục được cập nhật trong cơ sở dữ liệu, nó cũng cần được cập nhật trong bộ đệm, chỉ mục tìm kiếm và kho dữ liệu. Với kho dữ liệu, việc đồng bộ hóa này thường được thực hiện bởi các quy trình ETL (xem “Kho dữ liệu” trên trang 91), thường bằng cách lấy một bản sao đầy đủ của cơ sở dữ liệu, chuyển đổi nó và tải hàng loạt vào kho dữ liệu—nói cách khác, một quy trình hàng loạt.  Tương tự, chúng ta đã thấy trong “Đầu ra của quy trình công việc hàng loạt” trên trang 411 cách có thể tạo chỉ mục tìm kiếm, hệ thống đề xuất và các hệ thống dữ liệu phái sinh khác bằng cách sử dụng quy trình hàng loạt. Nếu việc kết xuất cơ sở dữ liệu đầy đủ định kỳ quá chậm thì một giải pháp thay thế đôi khi được sử dụng là *ghi kép*, trong đó mã ứng dụng ghi rõ ràng vào từng hệ thống khi dữ liệu thay đổi: ví dụ: trước tiên ghi vào cơ sở dữ liệu, sau đó cập nhật chỉ mục tìm kiếm, sau đó vô hiệu hóa các mục trong bộ đệm (hoặc thậm chí thực hiện các thao tác ghi đó đồng thời).

Tuy nhiên, ghi kép có một số vấn đề nghiêm trọng, một trong số đó là tình trạng chạy đua được minh họa trong Hình 11-4. Trong ví dụ này, hai khách hàng đồng thời muốn cập nhật một mục X: máy khách 1 muốn đặt giá trị thành A và máy khách 2 muốn đặt giá trị thành B. Trước tiên, cả hai máy khách đều ghi giá trị mới vào cơ sở dữ liệu, sau đó ghi nó vào chỉ mục tìm kiếm. Do không may mắn về thời gian, các yêu cầu bị xen kẽ: cơ sở dữ liệu trước tiên nhìn thấy ghi từ máy khách 1 đặt giá trị thành A, sau đó ghi từ máy khách 2 đặt giá trị thành B, do đó giá trị cuối cùng trong cơ sở dữ liệu là B. Chỉ mục tìm kiếm trước tiên nhìn thấy ghi từ máy khách 2, sau đó là máy khách 1, vì vậy giá trị cuối cùng trong chỉ mục tìm kiếm là A. Hai hệ thống hiện vĩnh viễn không nhất quán với nhau, mặc dù không có lỗi xảy ra.

![Hình](/img/p475-100.jpg)

*Hình 11-4. Trong cơ sở dữ liệu, X đầu tiên được đặt thành A và sau đó là B, trong* *khi ở chỉ mục tìm kiếm, việc ghi sẽ có thứ tự ngược lại.*

Trừ khi bạn có một số cơ chế phát hiện đồng thời bổ sung, chẳng hạn như các vectơ phiên bản mà chúng ta đã thảo luận trong “Phát hiện các bản ghi đồng thời” trên trang 184, bạn thậm chí sẽ không nhận thấy rằng việc ghi đồng thời đã xảy ra—một giá trị sẽ đơn giản ghi đè lên một giá trị khác một cách âm thầm.

Một vấn đề khác với việc ghi kép là một trong những lần ghi có thể thất bại trong khi lần ghi kia thành công. Đây là vấn đề về khả năng chịu lỗi hơn là vấn đề tương tranh, nhưng nó cũng có tác động khiến hai hệ thống trở nên không nhất quán với nhau. Đảm bảo rằng cả hai đều thành công hoặc cả hai đều thất bại là một trường hợp của vấn đề chuyển giao nguyên tử, rất tốn kém để giải quyết (xem “Giao kết nguyên tử và Giao kết hai pha (2PC)” trên trang 354).

Nếu bạn chỉ có một cơ sở dữ liệu được sao chép với một chỉ huy duy nhất thì chỉ huy đó sẽ xác định thứ tự ghi, do đó phương pháp sao chép máy trạng thái hoạt động giữa các bản sao của cơ sở dữ liệu. Tuy nhiên, trong Hình 11-4 không có một đường dẫn đầu nào: cơ sở dữ liệu có thể có một đường dẫn đầu và chỉ mục tìm kiếm có thể có một đường dẫn đầu, nhưng không đi theo đường dẫn nào và do đó xung đột có thể xảy ra (xem “Sao chép nhiều đường dẫn đầu” trên trang 168). Tình hình sẽ tốt hơn nếu thực sự chỉ có một người dẫn đầu—ví dụ: cơ sở dữ liệu—và nếu chúng ta có thể đặt chỉ mục tìm kiếm theo dõi cơ sở dữ liệu.  Nhưng điều này có thể thực hiện được trong thực tế không?

**Thay đổi việc thu thập dữ liệu** Vấn đề với hầu hết các nhật ký sao chép của cơ sở dữ liệu là chúng từ lâu đã được coi là chi tiết triển khai nội bộ của cơ sở dữ liệu chứ không phải là API công khai. Khách hàng phải truy vấn cơ sở dữ liệu thông qua mô hình dữ liệu và ngôn ngữ truy vấn, không phân tích cú pháp nhật ký sao chép và cố gắng trích xuất dữ liệu từ chúng.

Trong nhiều thập kỷ, nhiều cơ sở dữ liệu đơn giản là không có cách ghi lại nhật ký các thay đổi được ghi vào chúng. Vì lý do này, rất khó để thực hiện tất cả các thay đổi được thực hiện trong cơ sở dữ liệu và sao chép chúng sang công nghệ lưu trữ khác, chẳng hạn như chỉ mục tìm kiếm, bộ đệm hoặc kho dữ liệu.

Gần đây, mối quan tâm ngày càng tăng đối với việc *thu thập dữ liệu thay đổi* (CDC), tức là quá trình quan sát tất cả các thay đổi dữ liệu được ghi vào cơ sở dữ liệu và trích xuất chúng ở dạng mà chúng có thể được sao chép sang các hệ thống khác. CDC đặc biệt quan tâm nếu các thay đổi được cung cấp dưới dạng luồng, ngay khi chúng được viết. Ví dụ: bạn có thể nắm bắt các thay đổi trong cơ sở dữ liệu và liên tục áp dụng các thay đổi tương tự cho chỉ mục tìm kiếm. Nếu nhật ký thay đổi được áp dụng theo cùng một thứ tự, bạn có thể mong đợi dữ liệu trong chỉ mục tìm kiếm khớp với dữ liệu trong cơ sở dữ liệu. Chỉ mục tìm kiếm và bất kỳ hệ thống dữ liệu phái sinh nào khác chỉ là những người sử dụng dòng thay đổi, như được minh họa trong Hình 11-5.

![Hình](/img/p476-101.jpg)

*Hình 11-5. Lấy dữ liệu theo thứ tự được ghi vào một cơ sở dữ liệu và áp dụng các* *thay đổi cho các hệ thống khác theo cùng thứ tự.*

**Thực hiện thu thập dữ liệu thay đổi** Chúng ta có thể gọi người sử dụng nhật ký là *hệ thống dữ liệu phái sinh*, như đã thảo luận trong phần giới thiệu Phần III: dữ liệu được lưu trữ trong chỉ mục tìm kiếm và kho dữ liệu chỉ là một cách xem khác về dữ liệu trong hệ thống bản ghi. Thu thập dữ liệu thay đổi là một cơ chế để đảm bảo rằng tất cả các thay đổi được thực hiện đối với hệ thống hồ sơ cũng được phản ánh trong hệ thống dữ liệu dẫn xuất để hệ thống dẫn xuất có bản sao dữ liệu chính xác.

Về cơ bản, việc thu thập dữ liệu thay đổi làm cho một cơ sở dữ liệu trở thành người dẫn đầu (cơ sở dữ liệu mà các thay đổi được ghi lại) và biến những cơ sở dữ liệu khác thành người theo dõi. Trình môi giới thông báo dựa trên nhật ký rất phù hợp để vận chuyển các sự kiện thay đổi từ cơ sở dữ liệu nguồn, vì nó duy trì thứ tự của các thông báo (tránh vấn đề sắp xếp lại trong Hình 11-2).

Trình kích hoạt cơ sở dữ liệu có thể được sử dụng để triển khai thu thập dữ liệu thay đổi (xem “Sao chép dựa trên trình kích hoạt” trên trang 161) bằng cách đăng ký trình kích hoạt quan sát tất cả các thay đổi đối với bảng dữ liệu và thêm các mục tương ứng vào bảng nhật ký thay đổi. Tuy nhiên, chúng có xu hướng mỏng manh và có chi phí hoạt động đáng kể. Phân tích cú pháp nhật ký sao chép có thể là một cách tiếp cận mạnh mẽ hơn, mặc dù nó cũng đi kèm với những thách thức, chẳng hạn như xử lý các thay đổi lược đồ. Databus của LinkedIn \[25\], Wormhole của Facebook \[26\] và Sherpa của Yahoo! \[27\] sử dụng ý tưởng này ở quy mô lớn. Nước đóng chai triển khai CDC cho PostgreSQL bằng cách sử dụng API giải mã nhật ký ghi trước \[28\], Maxwell và Debezium thực hiện điều gì đó tương tự cho MySQL bằng cách phân tích cú pháp binlog \[29, 30, 31\], Mongoriver đọc oplog MongoDB \[32, 33\] và GoldenGate cung cấp các tiện ích tương tự cho Oracle \[34, 35\]. Giống như các nhà môi giới tin nhắn, việc thu thập dữ liệu thay đổi thường không đồng bộ: hệ thống cơ sở dữ liệu hồ sơ không đợi thay đổi được áp dụng cho người tiêu dùng trước khi cam kết.  Thiết kế này có ưu điểm về mặt vận hành là việc thêm một người tiêu dùng chậm không ảnh hưởng quá nhiều đến hệ thống bản ghi, nhưng nó có nhược điểm là áp dụng tất cả các vấn đề về độ trễ sao chép (xem “Các vấn đề về độ trễ sao chép” trên trang 161). **Initial snapshot** Nếu bạn có nhật ký của tất cả các thay đổi đã từng được thực hiện đối với cơ sở dữ liệu, bạn có thể xây dựng lại toàn bộ trạng thái của cơ sở dữ liệu bằng cách phát lại nhật ký. Tuy nhiên, trong nhiều trường hợp, việc giữ tất cả các thay đổi mãi mãi sẽ cần quá nhiều dung lượng ổ đĩa và việc phát lại sẽ mất quá nhiều thời gian, vì vậy nhật ký cần phải được cắt bớt. Ví dụ: việc xây dựng một chỉ mục toàn văn bản mới yêu cầu một bản sao đầy đủ của toàn bộ cơ sở dữ liệu — chỉ áp dụng nhật ký các thay đổi gần đây là chưa đủ vì sẽ thiếu các mục chưa được cập nhật gần đây. Do đó, nếu bạn không có toàn bộ lịch sử nhật ký, bạn cần bắt đầu bằng một ảnh chụp nhanh nhất quán, như đã thảo luận trước đây trong “Thiết lập người theo dõi mới” trên trang 155.

Ảnh chụp nhanh của cơ sở dữ liệu phải tương ứng với một vị trí hoặc khoảng trống đã biết trong nhật ký thay đổi để bạn biết điểm nào bắt đầu áp dụng các thay đổi sau khi ảnh chụp nhanh đã được xử lý. Một số công cụ của CDC tích hợp tiện ích chụp nhanh này, trong khi những công cụ khác để nó ở dạng thao tác thủ công.

### Nén nhật ký

Nếu bạn chỉ có thể giữ một lượng lịch sử nhật ký giới hạn, bạn cần phải thực hiện quy trình chụp nhanh mỗi khi muốn thêm hệ thống dữ liệu phái sinh mới.  Tuy nhiên, *nén nhật ký* cung cấp một giải pháp thay thế tốt.

Chúng ta đã thảo luận về việc nén nhật ký trước đây trong “Chỉ mục băm” ở trang 72, trong bối cảnh các công cụ lưu trữ có cấu trúc nhật ký (xem Hình 3-2 để biết ví dụ). Nguyên tắc rất đơn giản: công cụ lưu trữ định kỳ tìm kiếm các bản ghi nhật ký có cùng khóa, loại bỏ mọi bản sao và chỉ giữ lại bản cập nhật gần đây nhất cho mỗi khóa. Quá trình nén và hợp nhất này chạy ở chế độ nền.

Trong công cụ lưu trữ có cấu trúc nhật ký, một bản cập nhật có giá trị null đặc biệt (*bia mộ*) cho biết rằng một khóa đã bị xóa và khiến khóa đó bị xóa trong quá trình nén nhật ký. Nhưng miễn là khóa không bị ghi đè hoặc xóa thì khóa đó sẽ tồn tại vĩnh viễn trong nhật ký. Dung lượng ổ đĩa cần thiết cho nhật ký nén như vậy chỉ phụ thuộc vào nội dung hiện tại của cơ sở dữ liệu chứ không phụ thuộc vào số lần ghi đã từng xảy ra trong cơ sở dữ liệu.  Nếu cùng một khóa thường xuyên bị ghi đè, các giá trị trước đó cuối cùng sẽ bị thu gom rác và chỉ giá trị mới nhất sẽ được giữ lại.

Ý tưởng tương tự cũng hoạt động trong bối cảnh các nhà môi giới tin nhắn dựa trên nhật ký và thu thập dữ liệu thay đổi. Nếu hệ thống CDC được thiết lập sao cho mọi thay đổi đều có khóa chính và mọi cập nhật cho một khóa sẽ thay thế giá trị trước đó cho khóa đó thì chỉ cần giữ lại lần ghi gần đây nhất cho một khóa cụ thể là đủ.

Giờ đây, bất cứ khi nào bạn muốn xây dựng lại hệ thống dữ liệu phái sinh, chẳng hạn như chỉ mục tìm kiếm, bạn có thể bắt đầu một ứng dụng tiêu dùng mới từ offset 0 của chủ đề được thu gọn trong nhật ký và quét tuần tự tất cả các thư trong nhật ký.  Nhật ký được đảm bảo chứa giá trị gần đây nhất cho mọi khóa trong cơ sở dữ liệu (và có thể một số giá trị cũ hơn)—nói cách khác, bạn có thể sử dụng nhật ký đó để lấy bản sao đầy đủ nội dung cơ sở dữ liệu mà không cần phải chụp nhanh cơ sở dữ liệu nguồn CDC khác. Tính năng nén nhật ký này được Apache Kafka hỗ trợ.  Như chúng ta sẽ thấy ở phần sau của chương này, nó cho phép sử dụng trình trung chuyển tin nhắn để lưu trữ lâu bền chứ không chỉ để nhắn tin nhất thời.

### Hỗ trợ API cho luồng thay đổi

Càng ngày, cơ sở dữ liệu càng bắt đầu hỗ trợ các luồng thay đổi như một giao diện hạng nhất, thay vì các nỗ lực CDC được trang bị thêm và thiết kế ngược điển hình. Ví dụ: RethinkDB cho phép các truy vấn đăng ký nhận thông báo khi kết quả của truy vấn thay đổi \[36\], Firebase \[37\] và CouchDB \[38\] cung cấp đồng bộ hóa dữ liệu dựa trên nguồn cấp dữ liệu thay đổi cũng được cung cấp cho các ứng dụng và Meteor sử dụng oplog MongoDB để đăng ký các thay đổi dữ liệu và cập nhật giao diện người dùng \[39\]. VoltDB cho phép các giao dịch liên tục xuất dữ liệu từ cơ sở dữ liệu dưới dạng luồng \[40\].  Cơ sở dữ liệu đại diện cho một luồng đầu ra trong dữ liệu quan hệ mô hình như một bảng trong đó các giao dịch có thể chèn các bộ dữ liệu nhưng không thể truy vấn được.  Sau đó, luồng bao gồm nhật ký các bộ dữ liệu mà các giao dịch đã cam kết đã ghi vào bảng đặc biệt này, theo thứ tự chúng đã được cam kết.  Người tiêu dùng bên ngoài có thể sử dụng nhật ký này một cách không đồng bộ và sử dụng nó để cập nhật hệ thống dữ liệu phái sinh. Kafka Connect \[41\] là nỗ lực tích hợp các công cụ thu thập dữ liệu thay đổi cho nhiều hệ thống cơ sở dữ liệu với Kafka. Khi luồng sự kiện thay đổi có trong Kafka, nó có thể được sử dụng để cập nhật các hệ thống dữ liệu dẫn xuất như chỉ mục tìm kiếm, đồng thời đưa vào các hệ thống xử lý luồng như được thảo luận ở phần sau của chương này. **Event Sourcing** Có một số điểm tương đồng giữa các ý tưởng mà chúng ta đã thảo luận ở đây và *tìm* *nguồn cung ứng sự kiện*, một kỹ thuật được phát triển trong cộng đồng thiết kế hướng miền (DDD) \[42, 43, 44\].  Chúng ta sẽ thảo luận ngắn gọn về việc tìm nguồn cung ứng sự kiện vì nó kết hợp một số ý tưởng hữu ích và phù hợp cho các hệ thống phát trực tuyến. Tương tự như việc thu thập dữ liệu thay đổi, tìm nguồn cung ứng sự kiện liên quan đến việc lưu trữ tất cả các thay đổi về trạng thái ứng dụng dưới dạng nhật ký các sự kiện thay đổi. Sự khác biệt lớn nhất là việc tìm nguồn cung ứng sự kiện áp dụng ý tưởng ở một mức độ trừu tượng khác:

- Khi thu thập dữ liệu thay đổi, ứng dụng sử dụng cơ sở dữ liệu theo cách có thể thay đổi, cập nhật và xóa các bản ghi theo ý muốn.  Nhật ký thay đổi được trích xuất từ cơ sở dữ liệu ở mức độ thấp (ví dụ: bằng cách phân tích cú pháp nhật ký sao chép), đảm bảo rằng thứ tự ghi được trích xuất từ cơ sở dữ liệu khớp với thứ tự mà chúng thực sự được viết, tránh tình trạng dồn đuổi trong Hình 11-4. Ứng dụng ghi vào cơ sở dữ liệu không cần phải biết rằng CDC đang diễn ra.
- Trong tìm nguồn cung ứng sự kiện, logic ứng dụng được xây dựng rõ ràng trên cơ sở các sự kiện bất biến được ghi vào nhật ký sự kiện. Trong trường hợp này, cửa hàng sự kiện chỉ có tính năng bổ sung và việc cập nhật hoặc xóa không được khuyến khích hoặc bị cấm. Các sự kiện được thiết kế để phản ánh những điều đã xảy ra ở cấp ứng dụng chứ không phải là những thay đổi trạng thái ở cấp độ thấp.

Tìm nguồn sự kiện là một kỹ thuật mạnh mẽ để lập mô hình dữ liệu: từ quan điểm ứng dụng, việc ghi lại hành động của người dùng dưới dạng sự kiện bất biến sẽ có ý nghĩa hơn thay vì ghi lại tác động của những hành động đó trên cơ sở dữ liệu có thể thay đổi.  Tìm nguồn cung ứng sự kiện giúp phát triển ứng dụng theo thời gian dễ dàng hơn, giúp gỡ lỗi bằng cách làm cho nó dễ hiểu hơn sau khi thực tế xảy ra sự cố và bảo vệ khỏi lỗi ứng dụng (xem “Ưu điểm của các sự kiện bất biến” trên trang 460). Ví dụ: lưu trữ sự kiện “sinh viên đã hủy đăng ký khóa học của họ” thể hiện rõ ràng mục đích của một hành động theo kiểu trung lập, trong khi tác dụng phụ “một mục nhập đã bị xóa khỏi bảng đăng ký và một lý do hủy đã được thêm vào bảng phản hồi của sinh viên” nhúng rất nhiều giả định về cách thức dữ liệu sau này sẽ được sử dụng. Nếu một tính năng ứng dụng mới được giới thiệu—ví dụ: “địa điểm được cung cấp cho người tiếp theo trong danh sách chờ”—cách tiếp cận tìm nguồn cung ứng sự kiện cho phép tác dụng phụ mới đó dễ dàng được loại bỏ khỏi sự kiện hiện có. Tìm nguồn sự kiện tương tự như mô hình dữ liệu biên niên sử \[45\] và cũng có những điểm tương đồng giữa nhật ký sự kiện và bảng dữ kiện mà bạn tìm thấy trong lược đồ sao (xem “Sao và bông tuyết: Lược đồ cho phân tích” trên trang 93).

Cơ sở dữ liệu chuyên biệt như Cửa hàng sự kiện \[46\] đã được phát triển để hỗ trợ các ứng dụng sử dụng nguồn sự kiện, nhưng nói chung cách tiếp cận này độc lập với bất kỳ công cụ cụ thể nào. Cơ sở dữ liệu thông thường hoặc trình trung chuyển tin nhắn dựa trên nhật ký cũng có thể được sử dụng để xây dựng các ứng dụng theo phong cách này.

**Lấy trạng thái hiện tại từ nhật ký sự kiện** Bản thân nhật ký sự kiện không hữu ích lắm vì người dùng thường muốn xem trạng thái hiện tại của hệ thống chứ không phải lịch sử sửa đổi. Ví dụ: trên một trang web mua sắm, người dùng mong đợi có thể xem nội dung hiện tại trong giỏ hàng của họ chứ không phải danh sách chỉ bổ sung về tất cả những thay đổi họ đã từng thực hiện đối với giỏ hàng của mình. Do đó, các ứng dụng sử dụng nguồn sự kiện cần lấy nhật ký các sự kiện (thể hiện dữ liệu *được ghi* vào hệ thống) và chuyển đổi nó sang trạng thái ứng dụng phù hợp để hiển thị cho người dùng (cách  *đọc* dữ liệu từ hệ thống \[47\]).  Việc chuyển đổi này có thể sử dụng logic tùy ý, nhưng nó phải mang tính xác định để bạn có thể chạy lại và lấy trạng thái ứng dụng tương tự từ nhật ký sự kiện.

Giống như việc thu thập dữ liệu thay đổi, việc phát lại nhật ký sự kiện cho phép bạn xây dựng lại trạng thái hiện tại của hệ thống. Tuy nhiên, việc nén nhật ký cần được xử lý khác nhau:

- Sự kiện CDC để cập nhật bản ghi thường chứa toàn bộ phiên bản mới của bản ghi, do đó, giá trị hiện tại cho khóa chính hoàn toàn được xác định bởi sự kiện gần đây nhất cho khóa chính đó và việc nén nhật ký có thể loại bỏ các sự kiện trước đó cho cùng một khóa.
- Mặt khác, với nguồn sự kiện, các sự kiện được mô hình hóa ở cấp độ cao hơn: một sự kiện thường thể hiện mục đích của hành động của người dùng chứ không phải cơ chế cập nhật trạng thái xảy ra do hành động đó. Trong trường hợp này, các sự kiện sau này thường không ghi đè các sự kiện trước đó và do đó bạn cần toàn bộ lịch sử của các sự kiện để xây dựng lại trạng thái cuối cùng. Việc nén nhật ký không thể thực hiện được theo cách tương tự.

Các ứng dụng sử dụng nguồn sự kiện thường có một số cơ chế lưu trữ ảnh chụp nhanh về trạng thái hiện tại được lấy từ nhật ký sự kiện, do đó, chúng không cần phải xử lý lại toàn bộ nhật ký nhiều lần. Tuy nhiên, đây chỉ là sự tối ưu hóa hiệu suất để tăng tốc độ đọc và phục hồi sau các sự cố; Mục đích là hệ thống có thể lưu trữ vĩnh viễn tất cả các sự kiện thô và xử lý lại nhật ký sự kiện đầy đủ bất cứ khi nào được yêu cầu. Chúng tôi thảo luận về giả định này trong “Hạn chế của tính bất biến” ở trang 463.

### Lệnh và sự kiện

Triết lý tìm nguồn sự kiện cẩn thận phân biệt giữa  *sự kiện* và  *lệnh* \[48\]. Khi một yêu cầu từ người dùng lần đầu tiên đến, ban đầu nó là một lệnh: tại thời điểm này nó vẫn có thể thất bại, chẳng hạn vì một số điều kiện toàn vẹn bị vi phạm. Trước tiên, ứng dụng phải xác nhận rằng nó có thể thực thi lệnh.  Nếu xác thực thành công và lệnh được chấp nhận, nó sẽ trở thành một sự kiện lâu dài và không thể thay đổi.

Ví dụ: nếu người dùng cố gắng đăng ký một tên người dùng cụ thể hoặc đặt chỗ trên máy bay hoặc trong rạp hát thì ứng dụng cần kiểm tra xem tên người dùng hoặc chỗ ngồi đó chưa có người sử dụng. (Trước đây chúng tôi đã thảo luận về ví dụ này trong “Đồng thuận về khả năng chịu lỗi” ở trang 364.) Khi quá trình kiểm tra đó thành công, ứng dụng có thể tạo ra một sự kiện để cho biết rằng một tên người dùng cụ thể đã được đăng ký bởi một ID người dùng cụ thể hoặc một chỗ cụ thể đã được dành riêng cho một khách hàng cụ thể. Tại thời điểm sự kiện được tạo ra, nó sẽ trở thành *sự kiện*. Ngay cả khi sau đó khách hàng quyết định thay đổi hoặc hủy đặt chỗ, thực tế vẫn đúng là trước đây họ đã đặt chỗ cho một ghế cụ thể và việc thay đổi hoặc hủy là một sự kiện riêng biệt được thêm vào sau đó.

Người tiêu dùng của luồng sự kiện không được phép từ chối một sự kiện: vào thời điểm người tiêu dùng nhìn thấy sự kiện, nó đã là một phần không thể thay đổi của nhật ký và nó có thể đã được những người tiêu dùng khác nhìn thấy. Do đó, bất kỳ xác nhận hợp lệ nào của một lệnh cần phải diễn ra đồng bộ, trước khi nó trở thành một sự kiện—ví dụ: bằng cách sử dụng một giao dịch có thể tuần tự hóa để xác thực lệnh một cách nguyên tử và xuất bản sự kiện. Ngoài ra, yêu cầu đặt chỗ của người dùng có thể được chia thành hai sự kiện: đầu tiên là đặt chỗ dự kiến và sau đó là sự kiện xác nhận riêng sau khi yêu cầu đặt chỗ đã được xác thực (như đã thảo luận trong “Triển khai lưu trữ tuyến tính hóa bằng cách sử dụng phát sóng tổng đơn hàng” trên trang 350). Sự phân chia này cho phép việc xác thực diễn ra trong một quy trình không đồng bộ.

### Trạng thái, luồng và tính bất biến

Chúng ta đã thấy trong Chương 10 rằng việc xử lý hàng loạt được hưởng lợi từ tính bất biến của các tệp đầu vào của nó, do đó bạn có thể chạy các công việc xử lý thử nghiệm trên các tệp đầu vào hiện có mà không sợ làm hỏng chúng.  Nguyên tắc bất biến này cũng là điều làm cho việc tìm nguồn cung ứng sự kiện và thu thập dữ liệu thay đổi trở nên mạnh mẽ. Chúng ta thường coi cơ sở dữ liệu là nơi lưu trữ trạng thái hiện tại của ứng dụng—cách trình bày này được tối ưu hóa cho việc đọc và thường thuận tiện nhất cho việc cung cấp các truy vấn. Bản chất của trạng thái là nó thay đổi nên cơ sở dữ liệu hỗ trợ việc cập nhật, xóa dữ liệu cũng như chèn dữ liệu. Làm thế nào điều này phù hợp với tính bất biến?

Bất cứ khi nào bạn có trạng thái thay đổi, trạng thái đó là kết quả của các sự kiện đã biến đổi nó theo thời gian. Ví dụ: danh sách chỗ ngồi hiện có của bạn là kết quả của việc đặt chỗ mà bạn đã xử lý, số dư tài khoản hiện tại là kết quả của các khoản tín dụng và ghi nợ trên tài khoản và biểu đồ thời gian phản hồi cho máy chủ web của bạn là tổng hợp thời gian phản hồi riêng lẻ của tất cả các yêu cầu web đã xảy ra.

Cho dù trạng thái có thay đổi thế nào đi nữa thì luôn luôn có một chuỗi các sự kiện gây ra những thay đổi đó. Ngay cả khi mọi việc đã được thực hiện và hoàn tác, sự thật vẫn là những sự kiện đó đã xảy ra. Ý tưởng chính là trạng thái có thể thay đổi và nhật ký các sự kiện bất biến chỉ bổ sung không mâu thuẫn với nhau: chúng là hai mặt của cùng một đồng xu. Nhật ký của tất cả các thay đổi, *changelog*, thể hiện sự phát triển của trạng thái theo thời gian. Nếu bạn thiên về toán học, bạn có thể nói rằng trạng thái ứng dụng là những gì bạn nhận được khi tích hợp một luồng sự kiện theo thời gian và một luồng thay đổi là những gì bạn nhận được khi phân biệt trạng thái theo thời gian, như được hiển thị trong Hình 11-6 \[49, 50, 51\]. Sự tương tự có những hạn chế (ví dụ: đạo hàm bậc hai của trạng thái dường như không có ý nghĩa), nhưng đó là điểm khởi đầu hữu ích để suy nghĩ về dữ liệu.

![Hình](/img/p482-102.jpg)

*Hình 11-6. Mối quan hệ giữa trạng thái ứng dụng hiện tại và luồng sự kiện.*

Nếu bạn lưu trữ nhật ký thay đổi một cách lâu dài, điều đó chỉ có tác dụng làm cho trạng thái có thể tái tạo được. Nếu bạn coi nhật ký sự kiện là hệ thống hồ sơ của mình và bất kỳ trạng thái có thể thay đổi nào đều được bắt nguồn từ nó thì việc suy luận về luồng dữ liệu qua hệ thống sẽ trở nên dễ dàng hơn. Như Pat Helland đã nói \[52\]:

Nhật ký giao dịch ghi lại tất cả các thay đổi được thực hiện đối với cơ sở dữ liệu. Phần bổ sung tốc độ cao là cách duy nhất để thay đổi nhật ký.  Từ quan điểm này, nội dung của cơ sở dữ liệu chứa một bộ nhớ đệm các giá trị bản ghi mới nhất trong nhật ký. Sự thật là nhật ký. Cơ sở dữ liệu là bộ đệm của một tập hợp con của nhật ký. Tập hợp con được lưu trong bộ nhớ cache đó là giá trị mới nhất của từng giá trị bản ghi và chỉ mục từ nhật ký. Nén nhật ký, như đã thảo luận trong phần “Nén nhật ký” trên trang 456, là một cách thu hẹp sự khác biệt giữa trạng thái nhật ký và cơ sở dữ liệu: nó chỉ giữ lại phiên bản mới nhất của mỗi bản ghi và loại bỏ các phiên bản bị ghi đè.

### Ưu điểm của sự kiện bất biến

Tính bất biến trong cơ sở dữ liệu là một ý tưởng cũ. Ví dụ, các kế toán viên đã sử dụng tính bất biến trong nhiều thế kỷ trong việc ghi sổ tài chính. Khi một giao dịch xảy ra, nó được ghi vào một  *sổ cái* chỉ có phần phụ, về cơ bản là nhật ký các sự kiện mô tả tiền, hàng hóa hoặc dịch vụ đã được trao tay. Các tài khoản, chẳng hạn như lãi lỗ hoặc bảng cân đối kế toán, được lấy từ các giao dịch trong sổ cái bằng cách cộng chúng lại \[53\].

Nếu xảy ra sai sót, kế toán viên sẽ không xóa hoặc thay đổi giao dịch không chính xác trong sổ cái—thay vào đó, họ sẽ thêm một giao dịch khác để bù đắp cho sai sót đó, chẳng hạn như hoàn trả một khoản phí không chính xác. Giao dịch không chính xác vẫn còn trong sổ cái mãi mãi vì nó có thể quan trọng vì lý do kiểm toán.  Nếu số liệu không chính xác bắt nguồn từ sổ cái không chính xác đã được công bố thì số liệu cho kỳ kế toán tiếp theo sẽ bao gồm phần điều chỉnh. Quá trình này là hoàn toàn bình thường trong kế toán \[54\].

Mặc dù khả năng kiểm toán như vậy đặc biệt quan trọng trong các hệ thống tài chính nhưng nó cũng có lợi cho nhiều hệ thống khác không phải tuân theo quy định nghiêm ngặt như vậy.  Như đã thảo luận trong “Triết lý về kết quả đầu ra của quy trình hàng loạt” ở trang 413, nếu bạn vô tình triển khai mã lỗi ghi dữ liệu xấu vào cơ sở dữ liệu thì việc khôi phục sẽ khó hơn nhiều nếu mã đó có thể ghi đè dữ liệu một cách triệt để. Với nhật ký chỉ ghi thêm các sự kiện bất biến, việc chẩn đoán điều gì đã xảy ra và khắc phục sự cố sẽ dễ dàng hơn nhiều. Các sự kiện bất biến cũng thu thập được nhiều thông tin hơn là chỉ trạng thái hiện tại. Ví dụ: trên trang web mua sắm, khách hàng có thể thêm một mặt hàng vào giỏ hàng của họ và sau đó xóa lại mặt hàng đó. Mặc dù sự kiện thứ hai hủy bỏ sự kiện đầu tiên xét theo quan điểm thực hiện đơn hàng, nhưng có thể hữu ích nếu biết vì mục đích phân tích rằng khách hàng đang xem xét một mặt hàng cụ thể nhưng sau đó lại quyết định chống lại nó. Có lẽ họ sẽ chọn mua nó trong tương lai, hoặc có thể họ đã tìm được sản phẩm thay thế. Thông tin này được ghi lại trong nhật ký sự kiện nhưng sẽ bị mất trong cơ sở dữ liệu sẽ xóa các mặt hàng khi chúng được lấy ra khỏi giỏ hàng \[42\].

**Lấy được nhiều lượt xem từ cùng một nhật ký sự kiện** Hơn nữa, bằng cách tách trạng thái có thể thay đổi khỏi nhật ký sự kiện bất biến, bạn có thể rút ra một số cách biểu diễn hướng đọc khác nhau từ cùng một nhật ký sự kiện. Điều này hoạt động giống như có nhiều người tiêu dùng một luồng (Hình 11-5): ví dụ: cơ sở dữ liệu phân tích Druid nhập trực tiếp từ Kafka bằng cách sử dụng phương pháp này \[55\], Pista-chio là một kho lưu trữ khóa-giá trị phân tán sử dụng Kafka làm nhật ký cam kết \[56\] và Kafka Connect sink có thể xuất dữ liệu từ Kafka sang nhiều cơ sở dữ liệu và chỉ mục khác nhau \[41\].  Sẽ rất hợp lý nếu nhiều hệ thống lưu trữ và lập chỉ mục khác, chẳng hạn như máy chủ tìm kiếm, lấy dữ liệu đầu vào từ nhật ký phân tán (xem “Giữ hệ thống đồng bộ hóa” trên trang 452).

Việc có một bước dịch rõ ràng từ nhật ký sự kiện sang cơ sở dữ liệu giúp phát triển ứng dụng của bạn theo thời gian dễ dàng hơn: nếu bạn muốn giới thiệu một tính năng mới trình bày dữ liệu hiện có của mình theo một cách mới nào đó, bạn có thể sử dụng nhật ký sự kiện để xây dựng một chế độ xem riêng biệt được tối ưu hóa cho việc đọc cho tính năng mới và chạy nó cùng với chế độ xem hiện có hệ thống mà không cần phải sửa đổi chúng. Việc chạy các hệ thống cũ và mới cạnh nhau thường dễ dàng hơn việc thực hiện di chuyển lược đồ phức tạp trong hệ thống hiện có. Khi hệ thống cũ không còn cần thiết nữa, bạn có thể chỉ cần tắt nó đi và lấy lại tài nguyên của nó \[47, 57\].

Việc lưu trữ dữ liệu thường khá đơn giản nếu bạn không phải lo lắng về cách truy vấn và truy cập dữ liệu đó;  nhiều sự phức tạp của thiết kế lược đồ, lập chỉ mục và công cụ lưu trữ là kết quả của việc muốn hỗ trợ các mẫu truy vấn và truy cập nhất định (xem Chương 3). Vì lý do này, bạn có được sự linh hoạt cao hơn bằng cách tách biệt hình thức ghi dữ liệu với hình thức đọc và bằng cách cho phép một số chế độ xem đọc khác nhau.  Ý tưởng này đôi khi được gọi là  *phân chia trách nhiệm truy* *vấn lệnh* (CQRS) \[42, 58, 59\].

Cách tiếp cận truyền thống đối với thiết kế cơ sở dữ liệu và lược đồ dựa trên sai lầm rằng dữ liệu phải được ghi ở dạng giống như khi nó được truy vấn. Các cuộc tranh luận về chuẩn hóa và không chuẩn hóa (xem “Mối quan hệ nhiều-một và nhiều-nhiều” ở trang 33) trở nên không liên quan nếu bạn có thể dịch dữ liệu từ nhật ký sự kiện được tối ưu hóa ghi sang trạng thái ứng dụng được tối ưu hóa đọc: việc không chuẩn hóa dữ liệu trong các chế độ xem được tối ưu hóa đọc là hoàn toàn hợp lý, vì quá trình dịch thuật cung cấp cho bạn cơ chế để giữ cho nó nhất quán với nhật ký sự kiện. Trong “Mô tả tải” ở trang 11, chúng ta đã thảo luận về các dòng thời gian trên trang chủ của Twitter, một bộ đệm chứa các tweet được viết gần đây bởi những người mà một người dùng cụ thể đang theo dõi (chẳng hạn như hộp thư). Đây là một ví dụ khác về trạng thái được tối ưu hóa cho việc đọc: các dòng thời gian ở nhà bị phi chuẩn hóa cao, vì các dòng tweet của bạn bị trùng lặp trong tất cả các dòng thời gian của những người theo dõi bạn.  Tuy nhiên, dịch vụ phân xuất sẽ giữ trạng thái trùng lặp này đồng bộ với các tweet mới và các mối quan hệ theo dõi mới, giúp quản lý việc sao chép.

**Kiểm soát đồng thời** Nhược điểm lớn nhất của việc tìm nguồn sự kiện và thu thập dữ liệu thay đổi là người sử dụng nhật ký sự kiện thường không đồng bộ, do đó có khả năng người dùng có thể ghi vào nhật ký, sau đó đọc từ chế độ xem bắt nguồn từ nhật ký và nhận thấy rằng nội dung ghi của họ vẫn chưa được phản ánh trong chế độ xem đọc. Trước đây chúng ta đã thảo luận vấn đề này và các giải pháp tiềm năng trong phần “Đọc bài viết của chính bạn” ở trang 162. Một giải pháp là thực hiện cập nhật chế độ xem đọc một cách đồng bộ với việc thêm sự kiện vào nhật ký. Điều này yêu cầu một giao dịch kết hợp việc ghi thành một đơn vị nguyên tử, do đó, bạn cần giữ nhật ký sự kiện và chế độ xem đã đọc trong cùng một hệ thống lưu trữ hoặc bạn cần một giao dịch được phân phối trên các hệ thống khác nhau. Ngoài ra, bạn có thể sử dụng phương pháp được thảo luận trong “Triển khai lưu trữ tuyến tính hóa bằng cách sử dụng tổng số đơn hàng” trên trang 350.

Mặt khác, việc lấy trạng thái hiện tại từ nhật ký sự kiện cũng đơn giản hóa một số khía cạnh của kiểm soát đồng thời. Phần lớn nhu cầu về các giao dịch đa đối tượng (xem “Thao tác một đối tượng và đa đối tượng” trên trang 228) xuất phát từ một người dùng hành động yêu cầu thay đổi dữ liệu ở một số nơi khác nhau. Với nguồn cung ứng sự kiện, bạn có thể thiết kế một sự kiện sao cho nó là một mô tả độc lập về hành động của người dùng. Khi đó, hành động của người dùng chỉ yêu cầu một lần ghi duy nhất ở một nơi—cụ thể là thêm các sự kiện vào nhật ký—điều này rất dễ tạo thành nguyên tử. Nếu nhật ký sự kiện và trạng thái ứng dụng được phân vùng theo cùng một cách (ví dụ: xử lý một sự kiện cho khách hàng trong phân vùng 3 chỉ yêu cầu cập nhật phân vùng 3 của trạng thái ứng dụng), thì người dùng nhật ký đơn luồng đơn giản không cần kiểm soát đồng thời để ghi—theo cấu trúc, nó chỉ xử lý một sự kiện duy nhất tại một thời điểm (xem thêm “Thực thi nối tiếp thực tế” trên trang 252). Nhật ký loại bỏ tính không xác định của tính đồng thời bằng cách xác định thứ tự nối tiếp các sự kiện trong một phân vùng \[24\]. Nếu một sự kiện chạm vào nhiều phân vùng trạng thái thì cần phải thực hiện thêm một chút công việc, điều này chúng ta sẽ thảo luận trong Chương 12.

### Hạn chế của tính bất biến

Tuy nhiên, nhiều hệ thống không sử dụng mô hình có nguồn gốc sự kiện dựa vào tính bất biến: nhiều cơ sở dữ liệu khác nhau sử dụng nội bộ các cấu trúc dữ liệu bất biến hoặc dữ liệu nhiều phiên bản để hỗ trợ ảnh chụp nhanh theo thời điểm (xem “Cách ly chỉ mục và ảnh chụp nhanh” trên trang 241). Các hệ thống kiểm soát phiên bản như Git, Mercurial và Fossil cũng dựa vào dữ liệu bất biến để lưu giữ lịch sử phiên bản của tệp. Ở mức độ nào có thể giữ được lịch sử bất biến của mọi thay đổi mãi mãi? Câu trả lời phụ thuộc vào số lượng người rời bỏ trong tập dữ liệu. Một số khối lượng công việc chủ yếu thêm dữ liệu và hiếm khi cập nhật hoặc xóa; chúng rất dễ trở thành bất biến. Các khối lượng công việc khác có tỷ lệ cập nhật và xóa cao trên một tập dữ liệu tương đối nhỏ;  trong những trường hợp này, lịch sử bất biến có thể phát triển quá lớn, sự phân mảnh có thể trở thành một vấn đề và hiệu suất nén và thu gom rác trở nên quan trọng đối với hoạt động mạnh mẽ \[60, 61\].

Bên cạnh các lý do về hiệu suất, cũng có thể có những trường hợp bạn cần xóa dữ liệu vì lý do quản trị, bất chấp mọi tính chất bất biến. Ví dụ: các quy định về quyền riêng tư có thể yêu cầu xóa thông tin cá nhân của người dùng sau khi họ đóng tài khoản, luật bảo vệ dữ liệu có thể yêu cầu xóa thông tin sai hoặc có thể cần phải ngăn chặn sự rò rỉ thông tin nhạy cảm do vô tình.

Trong những trường hợp này, việc chỉ thêm một sự kiện khác vào nhật ký để cho biết rằng dữ liệu trước đó cần được coi là đã xóa là chưa đủ—bạn thực sự muốn viết lại lịch sử và giả vờ rằng dữ liệu đó chưa bao giờ được ghi ngay từ đầu.  Ví dụ: Datomic gọi tính năng này là *cắt bỏ* \[62\] và hệ thống kiểm soát phiên bản Fossil có một khái niệm tương tự được gọi là *lẩn tránh* \[63\].

Thực sự việc xóa dữ liệu khó đến mức đáng ngạc nhiên \[64\], vì các bản sao có thể tồn tại ở nhiều nơi: ví dụ: công cụ lưu trữ, hệ thống tệp và SSD thường ghi vào một vị trí mới thay vì ghi đè tại chỗ \[52\] và các bản sao lưu thường không thể thay đổi được một cách có chủ ý để ngăn chặn việc vô tình xóa hoặc bị hỏng. Việc xóa là vấn đề “làm cho nó khó hơn để truy xuất dữ liệu” hơn là thực sự “làm cho không thể truy xuất dữ liệu”. Tuy nhiên, đôi khi bạn cũng phải cố gắng, như chúng ta sẽ thấy trong phần “Pháp luật và tự điều chỉnh” ở trang 542.

## Đang xử lý luồng

Cho đến nay trong chương này, chúng ta đã nói về nguồn gốc của các luồng (sự kiện hoạt động của người dùng, cảm biến và ghi vào cơ sở dữ liệu) và chúng ta đã nói về cách các luồng được vận chuyển (thông qua nhắn tin trực tiếp, qua trình trung chuyển tin nhắn và trong nhật ký sự kiện). Việc còn lại là thảo luận xem bạn có thể làm gì với luồng khi đã có nó— cụ thể là bạn có thể xử lý luồng đó. Nói chung, có ba lựa chọn:

1. Bạn có thể lấy dữ liệu trong các sự kiện và ghi dữ liệu đó vào cơ sở dữ liệu, bộ đệm, chỉ mục tìm kiếm hoặc hệ thống lưu trữ tương tự, từ đó các máy khách khác có thể truy vấn dữ liệu đó. Như được hiển thị trong Hình 11-5, đây là một cách tốt để giữ cơ sở dữ liệu đồng bộ với những thay đổi xảy ra trong các phần khác của hệ thống—đặc biệt nếu người tiêu dùng luồng là khách hàng duy nhất ghi vào cơ sở dữ liệu. Việc ghi vào hệ thống lưu trữ là hoạt động phát trực tuyến tương đương với những gì chúng ta đã thảo luận trong “Đầu ra của quy trình làm việc theo lô” trên trang 411.
2. Bạn có thể đẩy các sự kiện tới người dùng theo một cách nào đó, chẳng hạn như bằng cách gửi thông báo qua email hoặc thông báo đẩy hoặc bằng cách truyền trực tuyến các sự kiện đến trang tổng quan thời gian thực nơi chúng được hiển thị. Trong trường hợp này, con người là người tiêu dùng cuối cùng của luồng.
3. Bạn có thể xử lý một hoặc nhiều luồng đầu vào để tạo ra một hoặc nhiều luồng đầu ra. Các luồng có thể đi qua một đường ống bao gồm một số giai đoạn xử lý như vậy trước khi chúng kết thúc ở đầu ra (tùy chọn 1 hoặc 2).

Trong phần còn lại của chương này, chúng ta sẽ thảo luận về tùy chọn 3: xử lý các luồng để tạo ra các luồng dẫn xuất khác. Một đoạn mã xử lý các luồng như thế này được gọi là toán tử hoặc *công việc*. Nó liên quan chặt chẽ đến các quy trình Unix và công việc MapReduce mà chúng ta đã thảo luận trong Chương 10 và mô hình luồng dữ liệu cũng tương tự: bộ xử lý luồng tiêu thụ các luồng đầu vào theo kiểu chỉ đọc và ghi đầu ra của nó vào một vị trí khác theo kiểu chỉ nối thêm.

Các mẫu phân vùng và song song hóa trong bộ xử lý luồng cũng rất giống với các mẫu trong MapReduce và các công cụ luồng dữ liệu mà chúng ta đã thấy trong Chương 10, vì vậy chúng ta sẽ không lặp lại những chủ đề đó ở đây.  Các hoạt động ánh xạ cơ bản như chuyển đổi và lọc bản ghi cũng hoạt động tương tự.

Một điểm khác biệt quan trọng đối với công việc hàng loạt là luồng không bao giờ kết thúc. Sự khác biệt này có nhiều hàm ý: như đã thảo luận ở đầu chương này, việc sắp xếp không có ý nghĩa với một tập dữ liệu không bị ràng buộc và do đó không thể sử dụng các phép nối hợp nhất sắp xếp (xem “Giảm các phép nối bên và nhóm” trên trang 403). Cơ chế chịu lỗi cũng phải thay đổi: với một công việc hàng loạt đã chạy được vài phút, một tác vụ thất bại có thể được khởi động lại từ đầu, nhưng với một công việc phát trực tuyến đã chạy được vài năm, việc khởi động lại từ đầu sau sự cố có thể không phải là một lựa chọn khả thi.

### Công dụng của Xử lý luồng

Xử lý luồng từ lâu đã được sử dụng cho mục đích giám sát, trong đó tổ chức muốn được cảnh báo nếu có điều gì đó xảy ra. Ví dụ:

- Hệ thống phát hiện gian lận cần xác định xem cách sử dụng thẻ tín dụng có thay đổi bất ngờ hay không và chặn thẻ nếu có khả năng bị đánh cắp.
- Hệ thống giao dịch cần kiểm tra sự thay đổi giá trên thị trường tài chính và thực hiện giao dịch theo các quy tắc cụ thể.
- Hệ thống sản xuất cần theo dõi tình trạng máy móc trong nhà máy và nhanh chóng xác định sự cố nếu có trục trặc.
- Các hệ thống quân sự và tình báo cần theo dõi hoạt động của kẻ xâm lược tiềm năng và đưa ra cảnh báo nếu có dấu hiệu tấn công.

Những loại ứng dụng này yêu cầu sự kết hợp và tương quan mẫu khá phức tạp. Tuy nhiên, các ứng dụng khác của xử lý luồng cũng đã xuất hiện theo thời gian. Trong phần này chúng ta sẽ so sánh ngắn gọn và đối chiếu một số ứng dụng này.

### Xử lý sự kiện phức tạp

*Xử lý sự kiện phức tạp* (CEP) là một cách tiếp cận được phát triển vào những năm 1990 để phân tích các luồng sự kiện, đặc biệt hướng tới loại ứng dụng yêu cầu tìm kiếm các mẫu sự kiện nhất định \[65, 66\]. Tương tự như cách biểu thức chính quy cho phép bạn tìm kiếm các mẫu ký tự nhất định trong một chuỗi, CEP cho phép bạn chỉ định các quy tắc để tìm kiếm các mẫu sự kiện nhất định trong luồng.

Các hệ thống CEP thường sử dụng ngôn ngữ truy vấn khai báo cấp cao như SQL hoặc giao diện người dùng đồ họa để mô tả các mẫu sự kiện cần được phát hiện.  Các truy vấn này được gửi tới một công cụ xử lý sử dụng các luồng đầu vào và duy trì nội bộ một máy trạng thái thực hiện việc so khớp được yêu cầu.  Khi tìm thấy kết quả khớp, công cụ sẽ phát ra một *sự kiện phức tạp* (do đó có tên) với các chi tiết về mẫu sự kiện đã được phát hiện \[67\].

Trong các hệ thống này, mối quan hệ giữa truy vấn và dữ liệu bị đảo ngược so với cơ sở dữ liệu thông thường.  Thông thường, cơ sở dữ liệu lưu trữ dữ liệu liên tục và xử lý các truy vấn dưới dạng nhất thời: khi có truy vấn xuất hiện, cơ sở dữ liệu sẽ tìm kiếm dữ liệu khớp với truy vấn và sau đó quên truy vấn khi truy vấn kết thúc.  Công cụ CEP đảo ngược các vai trò này: các truy vấn được lưu trữ lâu dài và các sự kiện từ luồng đầu vào liên tục chảy qua chúng để tìm kiếm truy vấn phù hợp với mẫu sự kiện \[68\].

Việc triển khai CEP bao gồm Esper \[69\], IBM InfoSphere Streams \[70\], Apama, TIBCO StreamBase và SQLstream.  Các bộ xử lý luồng phân tán như Samza cũng đang nhận được sự hỗ trợ SQL cho các truy vấn khai báo trên luồng \[71\].

### Phân tích luồng

Một lĩnh vực khác trong đó xử lý luồng được sử dụng là  *phân tích* trên luồng.  Ranh giới giữa CEP và phân tích luồng không rõ ràng, nhưng theo nguyên tắc chung, phân tích có xu hướng ít quan tâm đến việc tìm kiếm các chuỗi sự kiện cụ thể và thiên về tổng hợp và số liệu thống kê trên một số lượng lớn sự kiện—ví dụ:

- Đo tốc độ của một số loại sự kiện (tần suất xảy ra trong mỗi khoảng thời gian)
- Tính giá trị trung bình cán của một giá trị trong một khoảng thời gian
- So sánh số liệu thống kê hiện tại với các khoảng thời gian trước đó (ví dụ: để phát hiện xu hướng hoặc cảnh báo về các số liệu cao hoặc thấp bất thường so với cùng thời điểm tuần trước)

Những số liệu thống kê như vậy thường được tính toán theo các khoảng thời gian cố định—ví dụ: bạn có thể muốn biết số lượng truy vấn trung bình mỗi giây đối với một dịch vụ trong 5 phút vừa qua và thời gian phản hồi ở phân vị thứ 99 trong khoảng thời gian đó. Tính trung bình trong vài phút sẽ làm dịu đi những biến động không liên quan từ giây này sang giây khác, trong khi vẫn cung cấp cho bạn bức tranh kịp thời về bất kỳ thay đổi nào trong mô hình lưu lượng truy cập.  Khoảng thời gian mà bạn tổng hợp được gọi là *cửa sổ* và chúng ta sẽ xem xét cửa sổ chi tiết hơn trong phần “Lý luận về thời gian” trên trang 468. Hệ thống phân tích luồng đôi khi sử dụng các thuật toán xác suất, chẳng hạn như bộ lọc Bloom (mà chúng tôi đã gặp trong “Tối ưu hóa hiệu suất” trên trang 79) cho thành viên nhóm, HyperLogLog \[72\] để ước tính số lượng và các thuật toán ước tính phần trăm khác nhau (xem “Phần trăm trong thực tế” trên trang 16).  Thuật toán xác suất tạo ra kết quả gần đúng nhưng có ưu điểm là yêu cầu bộ nhớ trong bộ xử lý luồng ít hơn đáng kể so với thuật toán chính xác. Việc sử dụng các thuật toán gần đúng này đôi khi khiến mọi người tin rằng các hệ thống xử lý luồng luôn bị mất mát và không chính xác, nhưng điều đó sai: không có gì gần đúng về xử lý luồng và các thuật toán xác suất chỉ đơn thuần là một sự tối ưu hóa \[73\].

Nhiều khung xử lý luồng phân tán nguồn mở được thiết kế dành cho phân tích: ví dụ: Apache Storm, Spark Streaming, Flink, Concord, Samza và Kafka Streams \[74\]. Các dịch vụ được lưu trữ bao gồm Google Cloud Dataflow và Azure Stream Analytics.

### Duy trì quan điểm cụ thể hóa

Chúng ta đã thấy trong “Cơ sở dữ liệu và Luồng” ở trang 451 rằng một luồng thay đổi đối với cơ sở dữ liệu có thể được sử dụng để cập nhật các hệ thống dữ liệu dẫn xuất, chẳng hạn như bộ nhớ đệm, chỉ mục tìm kiếm và kho dữ liệu, với cơ sở dữ liệu nguồn. Chúng tôi có thể coi những ví dụ này là trường hợp cụ thể của việc duy trì *chế độ xem cụ thể hóa* (xem “Tổng hợp: Khối dữ liệu và Chế độ xem cụ thể hóa” trên trang 101): tạo ra chế độ xem thay thế cho một số tập dữ liệu để bạn có thể truy vấn nó một cách hiệu quả và cập nhật chế độ xem đó bất cứ khi nào dữ liệu cơ bản thay đổi \[50\]. Tương tự, trong tìm nguồn cung ứng sự kiện, trạng thái ứng dụng được duy trì bằng cách áp dụng nhật ký sự kiện;  ở đây trạng thái ứng dụng cũng là một loại chế độ xem cụ thể hóa.  Không giống như các kịch bản phân tích luồng, việc chỉ xem xét các sự kiện trong một khoảng thời gian nào đó thường là không đủ: việc xây dựng chế độ xem cụ thể hóa có thể yêu cầu  *tất cả* sự kiện trong một khoảng thời gian tùy ý, ngoại trừ mọi sự kiện lỗi thời có thể bị loại bỏ bằng cách nén nhật ký (xem “Nén nhật ký” trên trang 456). Trên thực tế, bạn cần một cửa sổ trải dài từ đầu thời gian.

Về nguyên tắc, bất kỳ bộ xử lý luồng nào cũng có thể được sử dụng để bảo trì chế độ xem cụ thể hóa, mặc dù nhu cầu duy trì các sự kiện mãi mãi đi ngược lại với giả định của một số khung định hướng phân tích chủ yếu hoạt động trên các cửa sổ trong một khoảng thời gian giới hạn. Luồng Samza và Kafka hỗ trợ kiểu sử dụng này, dựa trên sự hỗ trợ của Kafka cho việc nén nhật ký \[75\].

**Tìm kiếm trên luồng** Ngoài CEP, cho phép tìm kiếm các mẫu bao gồm nhiều sự kiện, đôi khi cũng cần tìm kiếm các sự kiện riêng lẻ dựa trên các tiêu chí phức tạp, chẳng hạn như truy vấn tìm kiếm toàn văn.

Ví dụ: dịch vụ giám sát phương tiện truyền thông đăng ký nguồn cấp dữ liệu của các bài báo và chương trình phát sóng từ các phương tiện truyền thông, đồng thời tìm kiếm bất kỳ tin tức nào đề cập đến các công ty, sản phẩm hoặc chủ đề quan tâm. Điều này được thực hiện bằng cách xây dựng trước một truy vấn tìm kiếm và sau đó liên tục khớp luồng các mục tin tức với truy vấn này.  Các tính năng tương tự tồn tại trên một số trang web: ví dụ: người dùng trang web bất động sản có thể yêu cầu được thông báo khi có bất động sản mới phù hợp với tiêu chí tìm kiếm của họ xuất hiện trên thị trường. Tính năng bộ lọc của Elaticsearch \[76\] là một tùy chọn để triển khai loại tìm kiếm luồng này. Các công cụ tìm kiếm thông thường trước tiên lập chỉ mục các tài liệu và sau đó chạy các truy vấn trên chỉ mục.  Ngược lại, việc tìm kiếm một luồng sẽ xử lý ngược lại: các truy vấn được lưu trữ và các tài liệu chạy qua các truy vấn, như trong CEP. Trong trường hợp đơn giản nhất, bạn có thể kiểm tra mọi tài liệu đối với mọi truy vấn, mặc dù việc này có thể bị chậm nếu bạn có số lượng truy vấn lớn.  Để tối ưu hóa quy trình, có thể lập chỉ mục các truy vấn cũng như các tài liệu và do đó thu hẹp tập hợp các truy vấn có thể khớp \[77\].

### Truyền tin nhắn và RPC

Trong “Luồng dữ liệu truyền tin nhắn” ở trang 136, chúng tôi đã thảo luận về các hệ thống truyền tin nhắn như một giải pháp thay thế cho RPC—tức là, như một cơ chế để các dịch vụ giao tiếp, chẳng hạn như được sử dụng trong mô hình tác nhân. Mặc dù các hệ thống này cũng dựa trên các thông báo và sự kiện, chúng tôi thường không coi chúng là bộ xử lý luồng:

- Các khung diễn viên chủ yếu là một cơ chế để quản lý việc thực thi đồng thời và phân tán của các mô-đun giao tiếp, trong khi xử lý luồng chủ yếu là một kỹ thuật quản lý dữ liệu.
- Giao tiếp giữa các tác nhân thường ngắn ngủi và một-một, trong khi nhật ký sự kiện thì lâu dài và có nhiều người đăng ký.
- Các tác nhân có thể giao tiếp theo những cách tùy ý (bao gồm các mẫu yêu cầu/phản hồi theo chu kỳ), nhưng bộ xử lý luồng thường được thiết lập trong các đường ống không tuần hoàn trong đó mỗi luồng là đầu ra của một công việc cụ thể và xuất phát từ một tập hợp các luồng đầu vào được xác định rõ ràng.

Điều đó nói lên rằng, có một số khu vực giao nhau giữa các hệ thống giống RPC và xử lý luồng.  Ví dụ: Apache Storm có một tính năng được gọi là  *RPC phân tán*, cho phép các truy vấn của người dùng được chuyển sang một tập hợp các nút cũng xử lý các luồng sự kiện; các truy vấn này sau đó được xen kẽ với các sự kiện từ luồng đầu vào và kết quả có thể được tổng hợp và gửi lại cho người dùng \[78\]. (Xem thêm “Xử lý dữ liệu nhiều phân vùng” trên trang 514.)

Cũng có thể xử lý các luồng bằng cách sử dụng khung diễn viên.  Tuy nhiên, nhiều khung như vậy không đảm bảo gửi tin nhắn trong trường hợp gặp sự cố, do đó quá trình xử lý không có khả năng chịu lỗi trừ khi bạn triển khai logic thử lại bổ sung.

## Lý luận về thời gian

Bộ xử lý luồng thường cần xử lý thời gian, đặc biệt khi được sử dụng cho mục đích phân tích, thường sử dụng các khoảng thời gian chẳng hạn như “trung bình trong năm phút qua”. Có vẻ như ý nghĩa của “năm phút cuối cùng” phải rõ ràng và rõ ràng, nhưng thật không may, khái niệm này lại phức tạp một cách đáng ngạc nhiên.

Trong quy trình xử lý hàng loạt, các tác vụ xử lý sẽ nhanh chóng xử lý một tập hợp lớn các sự kiện lịch sử. Nếu cần xảy ra một số loại phân tích theo thời gian thì quy trình xử lý hàng loạt cần xem xét dấu thời gian được nhúng trong mỗi sự kiện. Không có ích gì khi nhìn vào đồng hồ hệ thống của máy đang chạy quy trình hàng loạt, bởi vì thời gian mà quy trình được chạy không liên quan gì đến thời gian các sự kiện thực sự xảy ra.

Một quy trình hàng loạt có thể đọc các sự kiện lịch sử có giá trị trong một năm trong vòng vài phút; trong hầu hết các trường hợp, mốc thời gian quan tâm là năm lịch sử chứ không phải vài phút xử lý.  Hơn nữa, việc sử dụng dấu thời gian trong các sự kiện cho phép quá trình xử lý được thực hiện mang tính quyết định: chạy lại cùng một quy trình trên cùng một đầu vào sẽ mang lại kết quả tương tự (xem “Dung sai lỗi” trên trang 422).

Mặt khác, nhiều khung xử lý luồng sử dụng đồng hồ hệ thống cục bộ trên máy xử lý (*thời gian xử lý*) để xác định cửa sổ \[79\]. Cách tiếp cận này có ưu điểm là đơn giản và sẽ hợp lý nếu độ trễ giữa việc tạo sự kiện và xử lý sự kiện ngắn không đáng kể.  Tuy nhiên, nó sẽ bị hỏng nếu có bất kỳ độ trễ xử lý đáng kể nào—tức là nếu quá trình xử lý có thể diễn ra muộn hơn đáng kể so với thời điểm sự kiện thực sự xảy ra.

**Thời gian sự kiện so với thời gian xử lý** Có nhiều lý do khiến quá trình xử lý có thể bị trì hoãn: xếp hàng, lỗi mạng (xem “Mạng không đáng tin cậy” trên trang 277), vấn đề về hiệu suất dẫn đến xung đột trong trình xử lý hoặc trình môi giới tin nhắn, khởi động lại trình tiêu thụ luồng hoặc xử lý lại các sự kiện trong quá khứ (xem “Phát lại tin nhắn cũ” trên trang 451) trong khi khôi phục sau một lỗi hoặc sau khi sửa một lỗi trong mã.

Hơn nữa, sự chậm trễ của tin nhắn cũng có thể dẫn đến thứ tự tin nhắn không thể đoán trước.  Ví dụ: giả sử trước tiên người dùng thực hiện một yêu cầu web (được xử lý bởi máy chủ web A) và sau đó là yêu cầu thứ hai (được xử lý bởi máy chủ B).  A và B phát ra các sự kiện mô tả các yêu cầu mà họ đã xử lý, nhưng sự kiện của B đến được nhà môi giới tin nhắn trước sự kiện của A. Bây giờ, bộ xử lý luồng trước tiên sẽ nhìn thấy sự kiện B và sau đó là sự kiện A, mặc dù chúng thực sự xảy ra theo thứ tự ngược lại. Nếu có sự tương tự, hãy xem xét các bộ phim *Chiến tranh giữa các vì sao*: Tập IV được phát hành năm 1977, Tập V năm 1980 và Tập VI năm 1983, tiếp theo là Tập I, II và III lần lượt vào các năm 1999, 2002 và 2005 và Tập VII năm 2015 \[80\].ii Nếu bạn xem phim theo thứ tự ra mắt, thứ tự bạn xử lý phim không nhất quán với thứ tự tường thuật của chúng. (Số tập giống như dấu thời gian của sự kiện và ngày bạn xem phim là thời gian xử lý.) Là con người, chúng ta có thể giải quyết những sự gián đoạn như vậy, nhưng các thuật toán xử lý luồng cần phải được viết cụ thể để đáp ứng các vấn đề về thời gian và thứ tự như vậy.

Sự nhầm lẫn về thời gian sự kiện và thời gian xử lý dẫn đến dữ liệu xấu.  Ví dụ: giả sử bạn có bộ xử lý luồng đo tốc độ yêu cầu (đếm số lượng yêu cầu mỗi giây). Nếu bạn triển khai lại bộ xử lý luồng, bộ xử lý luồng có thể bị tắt trong một phút và xử lý các sự kiện tồn đọng khi nó hoạt động trở lại. Nếu bạn đo tốc độ dựa trên thời gian xử lý, nó sẽ trông như thể có sự gia tăng đột ngột bất thường về số lượng yêu cầu trong khi xử lý hồ sơ tồn đọng, trong khi trên thực tế, tốc độ yêu cầu thực sự ổn định (Hình 11-7).

ii. Thank you to Kostas Kloudas from the Flink community for coming up with this analogy.

![Hình](/img/p492-103.jpg)

*Hình 11-7. Cửa sổ theo thời gian xử lý sẽ đưa ra các tạo phẩm do sự thay đổi về* *tốc độ xử lý.*

### Biết khi nào bạn sẵn sàng

Một vấn đề khó khăn khi xác định các khoảng thời gian theo thời gian sự kiện là bạn không bao giờ có thể chắc chắn khi nào bạn đã nhận được tất cả các sự kiện cho một khoảng thời gian cụ thể hoặc liệu còn một số sự kiện sắp diễn ra hay không.

Ví dụ: giả sử bạn đang nhóm các sự kiện thành các khoảng thời gian một phút để bạn có thể đếm số lượng yêu cầu mỗi phút. Bạn đã đếm một số sự kiện có dấu thời gian rơi vào phút thứ 37 của giờ và thời gian đã trôi qua; bây giờ hầu hết các sự kiện sắp diễn ra đều rơi vào phút thứ 38 và 39 của giờ. Khi nào bạn tuyên bố rằng bạn đã hoàn thành cửa sổ ở phút thứ 37 và xuất ra giá trị bộ đếm của nó?

Bạn có thể hết thời gian chờ và khai báo cửa sổ sẵn sàng sau khi bạn không thấy bất kỳ sự kiện mới nào trong một thời gian, nhưng vẫn có thể xảy ra trường hợp một số sự kiện được lưu vào bộ đệm trên một máy khác ở đâu đó, bị trì hoãn do gián đoạn mạng. Bạn cần có khả năng xử lý các sự kiện  *gây chậm trễ* như vậy xảy ra sau khi cửa sổ đã được khai báo hoàn tất. Nói chung, bạn có hai lựa chọn \[1\]:

1. Bỏ qua các sự kiện rải rác, vì chúng có thể chỉ là một tỷ lệ nhỏ các sự kiện trong hoàn cảnh bình thường. Bạn có thể theo dõi số lượng sự kiện bị loại bỏ dưới dạng số liệu và cảnh báo nếu bạn bắt đầu loại bỏ một lượng dữ liệu đáng kể.
2. Xuất bản một *sửa đổi*, một giá trị được cập nhật cho cửa sổ có bao gồm các giá trị phân tách. Bạn cũng có thể cần phải rút lại đầu ra trước đó.

Trong một số trường hợp, có thể sử dụng một thông báo đặc biệt để cho biết, “Từ giờ trở đi sẽ không còn tin nhắn nào có dấu thời gian sớm hơn *t*,” mà người tiêu dùng có thể sử dụng để kích hoạt windows \[81\]. Tuy nhiên, nếu một số nhà sản xuất trên các máy khác nhau đang tạo ra các sự kiện, mỗi sự kiện có ngưỡng dấu thời gian tối thiểu riêng, thì người tiêu dùng cần phải theo dõi riêng từng nhà sản xuất. Việc thêm và loại bỏ các nhà sản xuất sẽ phức tạp hơn trong trường hợp này.

### Bạn đang sử dụng đồng hồ của ai?

Việc gán dấu thời gian cho các sự kiện thậm chí còn khó khăn hơn khi các sự kiện có thể được lưu vào bộ đệm tại một số điểm trong hệ thống. Ví dụ: hãy xem xét một ứng dụng di động báo cáo các sự kiện về số liệu sử dụng cho máy chủ.  Ứng dụng có thể được sử dụng khi thiết bị ngoại tuyến, trong trường hợp đó, ứng dụng sẽ đệm các sự kiện cục bộ trên thiết bị và gửi chúng đến máy chủ khi có kết nối Internet vào lần tiếp theo (có thể là vài giờ hoặc thậm chí vài ngày sau). Đối với bất kỳ người tiêu dùng nào của luồng này, các sự kiện sẽ xuất hiện dưới dạng những sự kiện bị trì hoãn cực kỳ chậm trễ.

Trong bối cảnh này, dấu thời gian trên các sự kiện thực sự phải là thời điểm xảy ra tương tác của người dùng, theo đồng hồ cục bộ của thiết bị di động. Tuy nhiên, đồng hồ trên thiết bị do người dùng điều khiển thường không thể tin cậy được vì nó có thể bị vô tình hoặc cố ý đặt sai thời gian (xem “Đồng bộ hóa và độ chính xác của đồng hồ” trên trang 289). Thời gian mà máy chủ nhận được sự kiện (theo đồng hồ của máy chủ) có nhiều khả năng chính xác hơn vì máy chủ nằm dưới sự kiểm soát của bạn nhưng ít có ý nghĩa hơn về mặt mô tả tương tác của người dùng.

Để điều chỉnh đồng hồ thiết bị không chính xác, một cách tiếp cận là ghi lại ba dấu thời gian \[82\]:

- Thời điểm xảy ra sự kiện, theo đồng hồ của thiết bị
- Thời điểm sự kiện được gửi đến máy chủ, theo đồng hồ của thiết bị
- Thời điểm máy chủ nhận được sự kiện, theo đồng hồ máy chủ

Bằng cách trừ dấu thời gian thứ hai khỏi dấu thời gian thứ ba, bạn có thể ước tính độ lệch giữa đồng hồ thiết bị và đồng hồ máy chủ (giả sử độ trễ mạng không đáng kể so với độ chính xác của dấu thời gian được yêu cầu). Sau đó, bạn có thể áp dụng độ lệch đó cho dấu thời gian của sự kiện và từ đó ước tính thời gian thực sự mà sự kiện thực sự xảy ra (giả sử độ lệch đồng hồ của thiết bị không thay đổi giữa thời gian xảy ra sự kiện và thời gian nó được gửi đến máy chủ).

Vấn đề này không phải là vấn đề duy nhất đối với việc xử lý luồng—xử lý hàng loạt cũng gặp phải các vấn đề tương tự về lý luận về thời gian. Nó chỉ đáng chú ý hơn trong bối cảnh phát trực tuyến, nơi chúng ta nhận thức rõ hơn về thời gian trôi qua.

### Các loại cửa sổ

Khi bạn biết cách xác định dấu thời gian của một sự kiện, bước tiếp theo là quyết định cách xác định khoảng thời gian theo khoảng thời gian. Sau đó, cửa sổ có thể được sử dụng để tổng hợp, chẳng hạn như để đếm các sự kiện hoặc để tính giá trị trung bình của các giá trị trong cửa sổ. Một số loại cửa sổ được sử dụng phổ biến \[79, 83\]: *Cửa sổ lật* Cửa sổ lộn xộn có độ dài cố định và mọi sự kiện đều thuộc về chính xác một cửa sổ.  Ví dụ: nếu bạn có cửa sổ quay vòng kéo dài 1 phút, tất cả các sự kiện có dấu thời gian từ 10:03:00 đến 10:03:59 sẽ được nhóm vào một cửa sổ, các sự kiện từ 10:04:00 đến 10:04:59 sẽ được nhóm vào cửa sổ tiếp theo, v.v.  Bạn có thể triển khai cửa sổ giảm dần trong 1 phút bằng cách lấy từng dấu thời gian của sự kiện và làm tròn xuống phút gần nhất để xác định cửa sổ chứa nó.

*Cửa sổ nhảy* Cửa sổ nhảy cũng có độ dài cố định nhưng cho phép các cửa sổ chồng lên nhau để mang lại sự mượt mà. Ví dụ: cửa sổ 5 phút với kích thước bước nhảy là 1 phút sẽ chứa các sự kiện từ 10:03:00 đến 10:07:59, sau đó cửa sổ tiếp theo sẽ bao gồm các sự kiện từ 10:04:00 đến 10:08:59, v.v. Bạn có thể triển khai cửa sổ nhảy này bằng cách trước tiên tính toán các cửa sổ giảm dần trong 1 phút, sau đó tổng hợp trên một số cửa sổ liền kề.

*Cửa sổ trượt* Một cửa sổ trượt chứa tất cả các sự kiện xảy ra trong một khoảng thời gian nào đó của nhau.  Ví dụ: cửa sổ trượt 5 phút sẽ bao gồm các sự kiện lúc 10:03:39 và 10:08:12 vì chúng cách nhau chưa đến 5 phút (lưu ý rằng cửa sổ trượt 5 phút sẽ không đặt hai sự kiện này vào cùng một cửa sổ vì chúng sử dụng ranh giới cố định). Cửa sổ trượt có thể được triển khai bằng cách giữ bộ đệm các sự kiện được sắp xếp theo thời gian và xóa các sự kiện cũ khi chúng hết hạn khỏi cửa sổ.

*Thời lượng phiên* Không giống như các loại cửa sổ khác, cửa sổ phiên không có thời lượng cố định. Thay vào đó, nó được xác định bằng cách nhóm tất cả các sự kiện cho cùng một người dùng xảy ra gần nhau theo thời gian và khoảng thời gian kết thúc khi người dùng không hoạt động trong một thời gian (ví dụ: nếu không có sự kiện nào trong 30 phút). Phiên hoạt động là một yêu cầu phổ biến đối với phân tích trang web (xem “NHÓM THEO” trên trang 406).

### Tham gia luồng

Trong Chương 10, chúng ta đã thảo luận về cách các công việc hàng loạt có thể nối các tập dữ liệu theo khóa và cách các phép nối đó tạo thành một phần quan trọng của đường ống dữ liệu.  Vì việc xử lý luồng khái quát hóa các đường ống dữ liệu đến quá trình xử lý gia tăng các tập dữ liệu không giới hạn, thì nhu cầu kết nối trên các luồng cũng hoàn toàn giống nhau.

Tuy nhiên, thực tế là các sự kiện mới có thể xuất hiện bất cứ lúc nào trên luồng khiến việc tham gia vào luồng trở nên khó khăn hơn so với các công việc hàng loạt. Để hiểu rõ hơn về tình huống này, hãy phân biệt ba loại phép nối khác nhau: phép nối *stream-stream*, phép nối *bảng luồng* và phép nối  *bảng bảng* \[84\]. Trong các phần sau chúng tôi sẽ minh họa từng ví dụ.

**Tham gia luồng luồng (nối cửa sổ)**

Giả sử bạn có tính năng tìm kiếm trên trang web của mình và bạn muốn phát hiện các xu hướng gần đây trong các URL được tìm kiếm.  Mỗi khi ai đó nhập truy vấn tìm kiếm, bạn sẽ ghi lại một sự kiện chứa truy vấn đó và kết quả được trả về. Mỗi khi ai đó nhấp vào một trong các kết quả tìm kiếm, bạn sẽ ghi lại một sự kiện khác ghi lại lần nhấp đó.  Để tính tỷ lệ nhấp cho từng URL trong kết quả tìm kiếm, bạn cần tập hợp các sự kiện cho hành động tìm kiếm và hành động nhấp chuột, được kết nối bằng cùng một ID phiên. Những phân tích tương tự cũng cần thiết trong các hệ thống quảng cáo \[85\]. Nhấp chuột có thể không bao giờ xuất hiện nếu người dùng từ bỏ tìm kiếm của họ và ngay cả khi nó xuất hiện, thời gian giữa tìm kiếm và nhấp chuột có thể rất khác nhau: trong nhiều trường hợp có thể là vài giây nhưng có thể kéo dài hàng ngày hoặc vài tuần (nếu người dùng thực hiện tìm kiếm, quên tab trình duyệt đó và sau đó quay lại tab đó và nhấp vào kết quả sau đó một thời gian). Do độ trễ mạng thay đổi, sự kiện nhấp chuột thậm chí có thể đến trước sự kiện tìm kiếm. Bạn có thể chọn một cửa sổ phù hợp để tham gia—ví dụ: bạn có thể chọn tham gia một lần nhấp chuột với một tìm kiếm nếu chúng xảy ra cách nhau tối đa một giờ. Lưu ý rằng việc nhúng chi tiết tìm kiếm vào sự kiện nhấp chuột không tương đương với việc tham gia các sự kiện: làm như vậy sẽ chỉ cho bạn biết về các trường hợp người dùng đã nhấp vào kết quả tìm kiếm chứ không phải về các tìm kiếm mà người dùng không nhấp vào bất kỳ kết quả nào. Để đo lường chất lượng tìm kiếm, bạn cần có tỷ lệ nhấp chính xác, vì vậy bạn cần cả sự kiện tìm kiếm và sự kiện nhấp chuột.

Để triển khai kiểu kết nối này, bộ xử lý luồng cần duy trì *trạng thái*: ví dụ: tất cả các sự kiện xảy ra trong giờ qua, được lập chỉ mục theo ID phiên. Bất cứ khi nào một sự kiện tìm kiếm hoặc sự kiện nhấp chuột xảy ra, nó sẽ được thêm vào chỉ mục thích hợp và bộ xử lý luồng cũng kiểm tra chỉ mục khác để xem liệu một sự kiện khác cho cùng một ID phiên đã đến chưa.  Nếu có một sự kiện phù hợp, bạn sẽ phát ra một sự kiện cho biết kết quả tìm kiếm nào đã được nhấp vào.  Nếu sự kiện tìm kiếm hết hạn mà bạn không thấy sự kiện nhấp chuột phù hợp, thì bạn sẽ phát ra sự kiện cho biết kết quả tìm kiếm nào chưa được nhấp vào.

**Tham gia bảng luồng (làm phong phú luồng)**

Trong “Ví dụ: phân tích các sự kiện hoạt động của người dùng” trên trang 404 (Hình 10-2), chúng tôi đã thấy một ví dụ về công việc hàng loạt kết hợp hai tập dữ liệu: một tập hợp các sự kiện hoạt động của người dùng và cơ sở dữ liệu về hồ sơ người dùng. Điều tự nhiên là coi các sự kiện hoạt động của người dùng như một luồng và thực hiện cùng một phép nối liên tục trong bộ xử lý luồng: đầu vào là một luồng sự kiện hoạt động chứa ID người dùng và đầu ra là luồng sự kiện hoạt động trong đó ID người dùng đã được tăng cường với thông tin hồ sơ về người dùng. Quá trình này đôi khi được gọi là *làm phong phú* các sự kiện hoạt động bằng thông tin từ cơ sở dữ liệu.

Để thực hiện việc kết nối này, quy trình truyền phát cần xem xét từng sự kiện hoạt động, tra cứu ID người dùng của sự kiện trong cơ sở dữ liệu và thêm thông tin hồ sơ vào sự kiện hoạt động.  Việc tra cứu cơ sở dữ liệu có thể được thực hiện bằng cách truy vấn cơ sở dữ liệu từ xa; tuy nhiên, như đã thảo luận trong “Ví dụ: phân tích các sự kiện hoạt động của người dùng” trên trang 404, các truy vấn từ xa như vậy có thể bị chậm và có nguy cơ làm quá tải cơ sở dữ liệu \[75\]. Một cách tiếp cận khác là tải một bản sao của cơ sở dữ liệu vào bộ xử lý luồng để có thể truy vấn cục bộ mà không cần truy vấn qua mạng. Kỹ thuật này rất giống với các phép nối băm mà chúng ta đã thảo luận trong “Kết nối phía bản đồ” trên trang 408: bản sao cục bộ của cơ sở dữ liệu có thể là bảng băm trong bộ nhớ nếu nó đủ nhỏ hoặc một chỉ mục trên đĩa cục bộ.

Sự khác biệt so với tác vụ hàng loạt là tác vụ hàng loạt sử dụng ảnh chụp nhanh tại một thời điểm của cơ sở dữ liệu làm đầu vào, trong khi bộ xử lý luồng chạy trong thời gian dài và nội dung của cơ sở dữ liệu có thể thay đổi theo thời gian, do đó, bản sao cơ sở dữ liệu cục bộ của bộ xử lý luồng cần phải được cập nhật. Vấn đề này có thể được giải quyết bằng cách thu thập dữ liệu thay đổi: bộ xử lý luồng có thể đăng ký nhật ký thay đổi của cơ sở dữ liệu hồ sơ người dùng cũng như luồng sự kiện hoạt động.  Khi một cấu hình được tạo hoặc sửa đổi, bộ xử lý luồng sẽ cập nhật bản sao cục bộ của nó.  Do đó, chúng tôi có được sự kết hợp giữa hai luồng: sự kiện hoạt động và cập nhật hồ sơ. Phép nối bảng luồng thực sự rất giống với phép nối luồng-luồng; sự khác biệt lớn nhất là đối với luồng nhật ký thay đổi của bảng, phép nối sử dụng một cửa sổ quay lại “thời điểm bắt đầu” (một cửa sổ vô hạn về mặt khái niệm), với các phiên bản mới hơn của bản ghi ghi đè lên các bản ghi cũ hơn. Đối với đầu vào luồng, liên kết có thể không duy trì một cửa sổ nào cả.

### Nối bảng-bảng (bảo trì chế độ xem cụ thể hóa)

Hãy xem xét ví dụ về dòng thời gian Twitter mà chúng ta đã thảo luận trong “Mô tả tải” trên trang 11. Chúng tôi đã nói rằng khi người dùng muốn xem dòng thời gian tại nhà của họ, việc lặp lại tất cả những người mà người dùng đang theo dõi sẽ quá tốn kém, tìm các tweet gần đây của họ và hợp nhất chúng.

Thay vào đó, chúng tôi muốn có bộ đệm dòng thời gian: một loại “hộp thư đến” cho mỗi người dùng mà các tweet được viết khi chúng được gửi, do đó việc đọc dòng thời gian chỉ là một lần tra cứu. Việc cụ thể hóa và duy trì bộ đệm này yêu cầu xử lý sự kiện sau:

- Khi người dùng *u* gửi một tweet mới, nó sẽ được thêm vào dòng thời gian của mọi người dùng đang theo dõi *u*.
- Khi người dùng xóa một tweet, nó sẽ bị xóa khỏi dòng thời gian của tất cả người dùng.
- Khi người dùng  *u*1 bắt đầu theo dõi người dùng  *u*2, các tweet gần đây của  *u*2 sẽ được thêm vào dòng thời gian của  *u*1.
- Khi người dùng *u*1 hủy theo dõi người dùng *u*2, các tweet của *u*2 sẽ bị xóa khỏi dòng thời gian của *u*1.

Để triển khai việc bảo trì bộ đệm này trong bộ xử lý luồng, bạn cần có luồng sự kiện cho các tweet (gửi và xóa) cũng như cho các mối quan hệ theo dõi (theo dõi và hủy theo dõi). Quá trình truyền phát cần duy trì một cơ sở dữ liệu chứa tập hợp những người theo dõi cho mỗi người dùng để nó biết dòng thời gian nào cần được cập nhật khi có tweet mới \[86\].

Một cách khác để xem xét quy trình truyền phát này là nó duy trì chế độ xem cụ thể hóa cho một truy vấn nối hai bảng (tweet và theo dõi), đại loại như sau:

```
SELECT follows.follower_id AS timeline_id,
  array_agg(tweets.* ORDER BY tweets.timestamp DESC)
FROM tweets
JOIN follows ON follows.followee_id = tweets.sender_id
GROUP BY follows.follower_id
```

Việc nối các luồng tương ứng trực tiếp với việc nối các bảng trong truy vấn đó. Các mốc thời gian thực sự là một bộ nhớ đệm chứa kết quả của truy vấn này, được cập nhật mỗi khi các bảng cơ bản thay đổi.iii

### Time-dependence of joins

Ba loại kết nối được mô tả ở đây (luồng luồng, bảng luồng và bảng bảng) có nhiều điểm chung: tất cả chúng đều yêu cầu bộ xử lý luồng duy trì một số trạng thái (sự kiện tìm kiếm và nhấp chuột, hồ sơ người dùng hoặc danh sách người theo dõi) dựa trên một đầu vào kết nối và truy vấn trạng thái đó trên các thông báo từ đầu vào kết nối khác. Thứ tự của các sự kiện duy trì trạng thái rất quan trọng (điều quan trọng là bạn theo dõi trước rồi hủy theo dõi hay ngược lại).  Trong nhật ký được phân vùng, thứ tự của các sự kiện trong một phân vùng được giữ nguyên nhưng thường không có sự đảm bảo về thứ tự trên các luồng hoặc phân vùng khác nhau.

Điều này đặt ra một câu hỏi: nếu các sự kiện trên các luồng khác nhau xảy ra vào khoảng thời gian giống nhau thì chúng được xử lý theo thứ tự nào?  Trong ví dụ về kết nối bảng luồng, nếu người dùng cập nhật hồ sơ của họ thì sự kiện hoạt động nào được kết hợp với hồ sơ cũ (được xử lý trước khi cập nhật hồ sơ) và sự kiện hoạt động nào được kết hợp với hồ sơ mới (được xử lý sau

iii. If you regard a stream as the derivative of a table, as in Figure 11-6, and regard a join as a product of two tables *u·v*, something interesting happens: the stream of changes to the materialized join follows the product rule (*u·v*)′ = *u*′*v* + *uv*′. In words: any change of tweets is joined with the current followers, and any change of followers is joined with the current tweets \[49, 50\].

cập nhật hồ sơ)? Nói cách khác: nếu trạng thái thay đổi theo thời gian và bạn tham gia với một trạng thái nào đó, bạn sử dụng thời điểm nào để tham gia \[45\]?

Sự phụ thuộc thời gian như vậy có thể xảy ra ở nhiều nơi. Ví dụ: nếu bạn bán đồ, bạn cần áp dụng thuế suất phù hợp cho hóa đơn, tùy thuộc vào quốc gia hoặc tiểu bang, loại sản phẩm và ngày bán (vì thuế suất thay đổi theo thời gian). Khi kết hợp doanh số bán hàng với bảng thuế suất, bạn có thể muốn kết hợp với thuế suất tại thời điểm bán hàng, có thể khác với thuế suất hiện tại nếu bạn đang xử lý lại dữ liệu lịch sử.

Nếu thứ tự của các sự kiện trên các luồng không được xác định, thì phép nối sẽ trở thành không xác định \[87\], có nghĩa là bạn không thể chạy lại cùng một công việc trên cùng một đầu vào và nhất thiết phải nhận được cùng một kết quả: các sự kiện trên các luồng đầu vào có thể được xen kẽ theo một cách khác khi bạn chạy lại công việc. Trong kho dữ liệu, vấn đề này được gọi là *thứ nguyên thay đổi chậm* (SCD) và thường được giải quyết bằng cách sử dụng mã định danh duy nhất cho một phiên bản cụ thể của bản ghi đã kết hợp: ví dụ: mỗi khi thuế suất thay đổi, nó sẽ được cấp một mã định danh mới và hóa đơn bao gồm mã định danh cho thuế suất tại thời điểm bán hàng \[88, 89\].  Sự thay đổi này làm cho phép kết nối mang tính quyết định, nhưng dẫn đến hậu quả là không thể nén nhật ký vì tất cả các phiên bản của bản ghi trong bảng cần được giữ lại.

### Khả năng chịu lỗi

Trong phần cuối cùng của chương này, chúng ta hãy xem xét cách bộ xử lý luồng có thể chịu được lỗi.  Chúng ta đã thấy trong Chương 10 rằng các khung xử lý hàng loạt có thể chịu lỗi khá dễ dàng: nếu một tác vụ trong công việc MapReduce không thành công, nó có thể được khởi động lại trên một máy khác và đầu ra của tác vụ bị lỗi sẽ bị loại bỏ. Việc thử lại trong suốt này có thể thực hiện được vì các tệp đầu vào không thể thay đổi, mỗi tác vụ ghi đầu ra của nó vào một tệp riêng biệt trên HDFS và đầu ra chỉ hiển thị khi một tác vụ hoàn thành thành công. Đặc biệt, cách tiếp cận hàng loạt đối với khả năng chịu lỗi đảm bảo rằng đầu ra của công việc hàng loạt giống như không có gì sai sót, ngay cả khi trên thực tế một số tác vụ đã thất bại. Có vẻ như mọi bản ghi đầu vào đều được xử lý chính xác một lần—không có bản ghi nào bị bỏ qua và không có bản ghi nào được xử lý hai lần. Mặc dù việc khởi động lại các tác vụ có nghĩa là trên thực tế, các bản ghi có thể được xử lý nhiều lần nhưng hiệu ứng hiển thị ở đầu ra là như thể chúng chỉ được xử lý một lần.  Nguyên tắc này được gọi là *ngữ nghĩa chính xác một lần*, mặc dù *có hiệu quả một lần* sẽ là một thuật ngữ mô tả nhiều hơn \[90\]. Vấn đề tương tự về khả năng chịu lỗi phát sinh trong quá trình xử lý luồng, nhưng xử lý ít đơn giản hơn: đợi cho đến khi một tác vụ hoàn thành trước khi hiển thị đầu ra của nó không phải là một tùy chọn, vì luồng là vô hạn và do đó bạn không bao giờ có thể xử lý xong nó.

### Kiểm tra vi mô và kiểm tra

Một giải pháp là chia luồng thành các khối nhỏ và xử lý mỗi khối giống như một quy trình xử lý hàng loạt thu nhỏ.  Cách tiếp cận này được gọi là  *microbatching* và được sử dụng trong Spark Streaming \[91\]. Kích thước lô thường khoảng một giây, là kết quả của sự thỏa hiệp về hiệu suất: các lô nhỏ hơn phải chịu chi phí điều phối và lập kế hoạch lớn hơn, trong khi các lô lớn hơn có nghĩa là độ trễ lâu hơn trước khi hiển thị kết quả của bộ xử lý luồng.

Microbatching cũng ngầm cung cấp một cửa sổ giảm dần bằng với kích thước lô (được cửa sổ theo thời gian xử lý, không phải dấu thời gian sự kiện);  bất kỳ công việc nào yêu cầu cửa sổ lớn hơn cần phải chuyển trạng thái rõ ràng từ vi mô này sang vi mô tiếp theo. Một cách tiếp cận biến thể, được sử dụng trong Apache Flink, là tạo định kỳ các điểm kiểm tra trạng thái luân phiên và ghi chúng vào bộ lưu trữ lâu dài \[92, 93\].  Nếu nhà điều hành luồng gặp sự cố, nó có thể khởi động lại từ điểm kiểm tra gần đây nhất và loại bỏ mọi đầu ra được tạo giữa điểm kiểm tra cuối cùng và sự cố. Các điểm kiểm tra được kích hoạt bởi các rào cản trong luồng tin nhắn, tương tự như ranh giới giữa các vi lô, nhưng không buộc phải có kích thước cửa sổ cụ thể.

Trong giới hạn của khung xử lý luồng, các phương pháp tiếp cận vi mô và điểm kiểm tra cung cấp ngữ nghĩa chính xác một lần giống như xử lý hàng loạt. Tuy nhiên, ngay khi đầu ra rời khỏi bộ xử lý luồng (ví dụ: bằng cách ghi vào cơ sở dữ liệu, gửi tin nhắn đến nhà môi giới tin nhắn bên ngoài hoặc gửi email), khung không thể loại bỏ đầu ra của một lô bị lỗi nữa. Trong trường hợp này, việc khởi động lại một tác vụ thất bại sẽ khiến tác dụng phụ bên ngoài xảy ra hai lần và chỉ riêng việc xử lý vi mô hoặc điểm kiểm tra là không đủ để ngăn chặn sự cố này.

**Cam kết nguyên tử được xem xét lại** Để mang lại vẻ ngoài của quá trình xử lý chính xác một lần khi có lỗi, chúng tôi cần đảm bảo rằng tất cả các kết quả đầu ra và tác dụng phụ của quá trình xử lý một sự kiện sẽ có hiệu lực *nếu và chỉ khi* quá trình xử lý thành công.  Những tác động đó bao gồm bất kỳ tin nhắn nào được gửi đến các nhà điều hành hạ nguồn hoặc hệ thống nhắn tin bên ngoài (bao gồm email hoặc thông báo đẩy), mọi thao tác ghi cơ sở dữ liệu, mọi thay đổi đối với trạng thái của nhà điều hành và bất kỳ xác nhận nào về tin nhắn đầu vào (bao gồm cả việc chuyển phần bù của người tiêu dùng về phía trước trong trình môi giới tin nhắn dựa trên nhật ký). Tất cả những điều đó đều cần phải xảy ra một cách nguyên tử, hoặc không có điều nào trong số đó nhất thiết phải xảy ra, nhưng chúng không được không đồng bộ với nhau. Nếu cách tiếp cận này nghe có vẻ quen thuộc thì đó là vì chúng ta đã thảo luận về nó trong phần “Xử lý tin nhắn chính xác một lần” ở trang 360 trong bối cảnh các giao dịch phân tán và cam kết hai pha. Trong Chương 9, chúng ta đã thảo luận các vấn đề trong cách triển khai truyền thống các giao dịch phân tán, chẳng hạn như XA.  Tuy nhiên, trong những môi trường hạn chế hơn, có thể triển khai cơ sở cam kết nguyên tử như vậy một cách hiệu quả.  Cách tiếp cận này là được sử dụng trong Google Cloud Dataflow \[81, 92\] và VoltDB \[94\], đồng thời có kế hoạch bổ sung các tính năng tương tự vào Apache Kafka \[95, 96\]. Không giống như XA, những triển khai này không cố gắng cung cấp các giao dịch trên các công nghệ không đồng nhất mà thay vào đó giữ chúng ở nội bộ bằng cách quản lý cả thay đổi trạng thái và nhắn tin trong khung xử lý luồng.  Chi phí hoạt động của giao thức giao dịch có thể được khấu hao bằng cách xử lý một số thông báo đầu vào trong một giao dịch. **Sự bất lực** Mục tiêu của chúng tôi là loại bỏ kết quả một phần của bất kỳ tác vụ thất bại nào để chúng có thể được thử lại một cách an toàn mà không bị ảnh hưởng hai lần. Giao dịch phân tán là một cách để đạt được mục tiêu đó, nhưng một cách khác là dựa vào *sự bình thường* \[97\]. Thao tác bình thường là thao tác mà bạn có thể thực hiện nhiều lần và nó có tác dụng tương tự như khi bạn chỉ thực hiện nó một lần. Ví dụ: đặt khóa trong kho lưu trữ khóa-giá trị thành một giá trị cố định nào đó là bình thường (viết lại giá trị chỉ đơn giản là ghi đè giá trị bằng một giá trị giống hệt nhau), trong khi việc tăng bộ đếm không phải là bình thường (thực hiện lại lần tăng có nghĩa là giá trị được tăng hai lần). Ngay cả khi một thao tác không phải là bình thường một cách tự nhiên thì nó thường có thể trở nên bình thường với một chút siêu dữ liệu bổ sung.  Ví dụ: khi tiêu thụ tin nhắn từ Kafka, mọi tin nhắn đều có độ lệch tăng dần, liên tục. Khi ghi một giá trị vào cơ sở dữ liệu bên ngoài, bạn có thể bao gồm giá trị bù trừ của thông báo đã kích hoạt lần ghi cuối cùng.  Do đó, bạn có thể biết liệu bản cập nhật đã được áp dụng hay chưa và tránh thực hiện lại cùng một bản cập nhật.

Việc xử lý trạng thái trong Storm’s Trident cũng dựa trên ý tưởng tương tự \[78\].  Dựa vào tính bình thường ngụ ý một số giả định: khởi động lại một tác vụ thất bại phải phát lại cùng một thông báo theo cùng một thứ tự (một nhà môi giới thông báo dựa trên nhật ký thực hiện việc này), quá trình xử lý phải mang tính xác định và không nút nào khác có thể đồng thời cập nhật cùng một giá trị \[98, 99\].

Khi chuyển lỗi từ nút xử lý này sang nút xử lý khác, có thể cần phải có hàng rào (xem “Dây dẫn đầu và khóa” trên trang 301) để ngăn chặn sự can thiệp từ một nút được cho là đã chết nhưng thực ra vẫn còn sống. Bất chấp tất cả những cảnh báo đó, các phép toán bình thường có thể là một cách hiệu quả để đạt được ngữ nghĩa chính xác một lần chỉ với một chi phí nhỏ.

### Xây dựng lại trạng thái sau lỗi

Bất kỳ quy trình truyền phát nào yêu cầu trạng thái—ví dụ: mọi tập hợp cửa sổ (chẳng hạn như bộ đếm, giá trị trung bình và biểu đồ) cũng như bất kỳ bảng và chỉ mục nào được sử dụng để nối—phải đảm bảo rằng trạng thái này có thể được phục hồi sau khi xảy ra lỗi. Một tùy chọn là giữ trạng thái trong kho dữ liệu từ xa và sao chép nó, mặc dù việc phải truy vấn cơ sở dữ liệu từ xa cho từng tin nhắn riêng lẻ có thể bị chậm, như đã thảo luận trong

“Tham gia bảng luồng (làm giàu luồng)” trên trang 473. Một cách khác là giữ trạng thái cục bộ cho bộ xử lý luồng và sao chép nó theo định kỳ.  Sau đó, khi bộ xử lý luồng đang khôi phục sau lỗi, tác vụ mới có thể đọc trạng thái được sao chép và tiếp tục xử lý mà không mất dữ liệu.

Ví dụ: Flink chụp ảnh nhanh trạng thái của nhà điều hành theo định kỳ và ghi chúng vào bộ lưu trữ lâu bền như HDFS \[92, 93\];  Luồng Samza và Kafka sao chép các thay đổi trạng thái bằng cách gửi chúng đến một chủ đề Kafka chuyên dụng với tính năng nén nhật ký, tương tự như thu thập dữ liệu thay đổi \[84, 100\].  VoltDB sao chép trạng thái bằng cách xử lý dự phòng từng thông báo đầu vào trên một số nút (xem “Thực thi nối tiếp thực tế” trên trang 252). Trong một số trường hợp, thậm chí có thể không cần thiết phải sao chép trạng thái vì nó có thể được xây dựng lại từ các luồng đầu vào. Ví dụ: nếu trạng thái bao gồm các tập hợp trên một cửa sổ khá ngắn, thì có thể đủ nhanh để phát lại các sự kiện đầu vào tương ứng với cửa sổ đó. Nếu trạng thái là bản sao cục bộ của cơ sở dữ liệu, được duy trì bằng cách thu thập dữ liệu thay đổi, thì cơ sở dữ liệu cũng có thể được xây dựng lại từ luồng thay đổi được nén bằng nhật ký (xem “Nén nhật ký” trên trang 456). Tuy nhiên, tất cả những sự đánh đổi này đều phụ thuộc vào đặc điểm hiệu suất của cơ sở hạ tầng cơ bản: trong một số hệ thống, độ trễ mạng có thể thấp hơn độ trễ truy cập ổ đĩa và băng thông mạng có thể tương đương với băng thông ổ đĩa. Không có sự đánh đổi lý tưởng chung cho mọi tình huống và giá trị của trạng thái cục bộ so với trạng thái từ xa cũng có thể thay đổi khi công nghệ lưu trữ và kết nối mạng phát triển.

## Tóm tắt

Trong chương này, chúng ta đã thảo luận về các luồng sự kiện, chúng phục vụ mục đích gì và cách xử lý chúng.  Theo một số cách, xử lý luồng rất giống xử lý hàng loạt mà chúng ta đã thảo luận trong Chương 10, nhưng được thực hiện liên tục trên các luồng không giới hạn (không bao giờ kết thúc) thay vì trên đầu vào có kích thước cố định.  Từ quan điểm này, trình môi giới tin nhắn và nhật ký sự kiện đóng vai trò tương đương với việc phát trực tuyến của hệ thống tệp. Chúng tôi đã dành thời gian so sánh hai loại nhà môi giới tin nhắn:

*Nhà môi giới tin nhắn kiểu AMQP/JMS* Nhà môi giới chỉ định các tin nhắn riêng lẻ cho người tiêu dùng và người tiêu dùng xác nhận các tin nhắn riêng lẻ khi chúng được xử lý thành công. Tin nhắn sẽ bị xóa khỏi nhà môi giới sau khi chúng được xác nhận. Cách tiếp cận này phù hợp như một dạng RPC không đồng bộ (xem thêm “Luồng dữ liệu truyền tin nhắn” trên trang 136), ví dụ như trong hàng đợi tác vụ, trong đó thứ tự xử lý tin nhắn chính xác không quan trọng và không cần phải quay lại và đọc lại các tin nhắn cũ sau khi chúng được xử lý.

*Nhà môi giới tin nhắn dựa trên nhật ký* Nhà môi giới chỉ định tất cả các tin nhắn trong một phân vùng cho cùng một nút tiêu dùng và luôn gửi các tin nhắn theo cùng một thứ tự. Tính song song đạt được thông qua phân vùng và người tiêu dùng theo dõi tiến trình của họ bằng cách kiểm tra điểm bù của tin nhắn cuối cùng mà họ đã xử lý.  Nhà môi giới lưu giữ các tin nhắn trên đĩa, vì vậy có thể quay lại và đọc lại các tin nhắn cũ nếu cần.

Cách tiếp cận dựa trên nhật ký có những điểm tương đồng với nhật ký sao chép được tìm thấy trong cơ sở dữ liệu (xem Chương 5) và các công cụ lưu trữ có cấu trúc nhật ký (xem Chương 3). Chúng tôi thấy rằng cách tiếp cận này đặc biệt thích hợp cho các hệ thống xử lý luồng sử dụng luồng đầu vào và tạo ra trạng thái dẫn xuất hoặc luồng đầu ra dẫn xuất. Về nguồn gốc của các luồng, chúng tôi đã thảo luận một số khả năng: sự kiện hoạt động của người dùng, cảm biến cung cấp số liệu đọc định kỳ và nguồn cấp dữ liệu (ví dụ: dữ liệu thị trường trong tài chính) được biểu diễn một cách tự nhiên dưới dạng luồng.  Chúng tôi thấy rằng cũng có thể hữu ích khi coi việc ghi vào cơ sở dữ liệu dưới dạng một luồng: chúng tôi có thể nắm bắt nhật ký thay đổi—tức là lịch sử của tất cả các thay đổi được thực hiện đối với cơ sở dữ liệu—một cách ngầm định thông qua việc thu thập dữ liệu thay đổi hoặc một cách rõ ràng thông qua tìm nguồn cung ứng sự kiện. Việc nén nhật ký cho phép luồng giữ lại bản sao đầy đủ nội dung của cơ sở dữ liệu.

Việc biểu diễn cơ sở dữ liệu dưới dạng luồng mở ra những cơ hội mạnh mẽ cho việc tích hợp hệ thống. Bạn có thể cập nhật liên tục các hệ thống dữ liệu dẫn xuất như chỉ mục tìm kiếm, bộ nhớ đệm và hệ thống phân tích bằng cách sử dụng nhật ký thay đổi và áp dụng chúng vào hệ thống dẫn xuất.  Bạn thậm chí có thể xây dựng các chế độ xem mới trên dữ liệu hiện có bằng cách bắt đầu lại từ đầu và sử dụng nhật ký thay đổi từ đầu cho đến hiện tại.

Các phương tiện để duy trì trạng thái dưới dạng luồng và phát lại tin nhắn cũng là cơ sở cho các kỹ thuật cho phép nối luồng và khả năng chịu lỗi trong các khung xử lý luồng khác nhau. Chúng tôi đã thảo luận về một số mục đích của việc xử lý luồng, bao gồm tìm kiếm các mẫu sự kiện (xử lý sự kiện phức tạp), tính toán các tập hợp cửa sổ (phân tích luồng) và luôn cập nhật các hệ thống dữ liệu phái sinh (các chế độ xem cụ thể hóa).

Sau đó, chúng tôi đã thảo luận về những khó khăn khi suy luận về thời gian trong bộ xử lý luồng, bao gồm sự khác biệt giữa thời gian xử lý và dấu thời gian của sự kiện cũng như vấn đề xử lý các sự kiện chậm xảy ra sau khi bạn cho rằng cửa sổ của mình đã hoàn tất.

Chúng tôi phân biệt ba loại kết nối có thể xuất hiện trong quy trình truyền phát:

*Tham gia luồng phát* Cả hai luồng đầu vào đều bao gồm các sự kiện hoạt động và toán tử kết hợp tìm kiếm các sự kiện liên quan xảy ra trong một khoảng thời gian nào đó.  Ví dụ: nó có thể khớp hai hành động được thực hiện bởi cùng một người dùng trong vòng 30 phút với nhau. các trên thực tế, hai đầu vào kết hợp có thể là cùng một luồng ( *tự tham gia*) nếu bạn muốn tìm các sự kiện liên quan trong một luồng đó.

*Tham gia bảng luồng* Một luồng đầu vào bao gồm các sự kiện hoạt động, trong khi luồng kia là nhật ký thay đổi cơ sở dữ liệu. Nhật ký thay đổi sẽ cập nhật bản sao cục bộ của cơ sở dữ liệu. Đối với mỗi sự kiện hoạt động, toán tử tham gia truy vấn cơ sở dữ liệu và đưa ra một sự kiện hoạt động phong phú.

*Nối bảng bảng* Cả hai luồng đầu vào đều là nhật ký thay đổi cơ sở dữ liệu.  Trong trường hợp này, mọi thay đổi ở một bên đều được kết hợp với trạng thái mới nhất của bên kia.  Kết quả là một luồng thay đổi đối với chế độ xem cụ thể hóa của mối liên kết giữa hai bảng. Cuối cùng, chúng tôi đã thảo luận về các kỹ thuật để đạt được khả năng chịu lỗi và ngữ nghĩa chính xác một lần trong bộ xử lý luồng.  Giống như xử lý hàng loạt, chúng ta cần loại bỏ một phần đầu ra của bất kỳ tác vụ thất bại nào.  Tuy nhiên, vì quá trình truyền phát diễn ra trong thời gian dài và tạo ra kết quả đầu ra liên tục nên chúng ta không thể loại bỏ tất cả đầu ra.  Thay vào đó, một cơ chế phục hồi chi tiết hơn có thể được sử dụng, dựa trên microbatching, điểm kiểm tra, giao dịch hoặc ghi bình thường.

### References

\[1\] Tyler Akidau, Robert Bradshaw, Craig Chambers, và những người khác: “Mô hình luồng dữ liệu: Một cách tiếp cận thực tế để cân bằng tính chính xác, độ trễ và chi phí trong xử lý dữ liệu quy mô lớn, không giới hạn, không theo thứ tự,”  *Kỷ yếu* *của VLDB Endowment*, tập 8, số 12, trang 1792–1803, tháng 8 năm 2015. doi:10.14778/2824032.2824076 \[2\] Harold Abelson, Gerald Jay Sussman và Julie Sussman: *Cấu trúc và diễn giải các* *chương trình máy tính*, ấn bản thứ 2.  Nhà xuất bản MIT, 1996. ISBN: 978-0-262-51087-5, có sẵn trực tuyến tại *mitpress.mit.edu* \[3\] Patrick Th.  Eugster, Pascal A. Felber, Rachid Guerraoui, và Anne-Marie Ker-marrec: “The Many Faces of Publish/Subscribe,”  *ACM Computing Surveys*, tập 35, số 2, trang 114–131, tháng 6 năm 2003. doi:10.1145/857076.857078 \[4\] Joseph M. Hellerstein và Michael Stonebraker:  *Bài đọc trong hệ thống cơ sở dữ* *liệu*, tái bản lần thứ 4.  Nhà xuất bản MIT, 2005. ISBN: 978-0-262-69314-1, có sẵn trực tuyến tại  *red-book.cs.berkeley.edu* \[5\] Don Carney, Uğur Çetintemel, Mitch Cherniack, và những người khác: “Các luồng giám sát – Một loại ứng dụng quản lý dữ liệu mới,” tại  *Hội nghị quốc tế lần* *thứ 28 về cơ sở dữ liệu rất lớn* (VLDB), tháng 8 năm 2002.

\[6\] Matthew Sackman: “Đẩy lùi,” *lshift.net*, ngày 5 tháng 5 năm 2016.

\[7\] Vicent Martí: “Brubeck, Công cụ tổng hợp số liệu tương thích với statsd,” *githubengin-eering.com*, ngày 15 tháng 6 năm 2015.

\[8\] Seth Lowenberger: “Đặc tả giao thức MoldUDP64 V 1.00,”  *nasdaq-trader.com*, tháng 7 năm 2009.

\[9\] Pieter Hintjens:  *ZeroMQ – Hướng dẫn*.  O'Reilly Media, 2013. ISBN: 978-1-449-33404-8 \[10\] Ian Malpass: “Đo lường mọi thứ, Đo lường mọi thứ,” *codeascraft.com*, ngày 15 tháng 2 năm 2011.

\[11\] Dieter Plaetinck: “25 Graphite, Grafana và statsd Gotchas,”  *blog.raintank.io*, ngày 3 tháng 3 năm 2016.

\[12\] Jeff Lindsay: “Web Hooks để cách mạng hóa Web,”  *progrium.com*, ngày 3 tháng 5 năm 2007.

\[13\] Jim N. Gray: “Hàng đợi là cơ sở dữ liệu,” Báo cáo kỹ thuật nghiên cứu của Microsoft MSR-TR-95-56, tháng 12 năm 1995.

\[14\] Mark Hapner, Rich Burridge, Rahul Sharma, và những người khác: “Đặc tả dịch vụ tin nhắn Java (JMS) 2.0 của JSR-343,” *jms-spec.java.net*, tháng 3 năm 2013.

\[15\] Sanjay Aiyagari, Matthew Arrott, Mark Atwell, và những người khác: “AMQP: Đặc tả giao thức xếp hàng tin nhắn nâng cao,” Phiên bản 0-9-1, tháng 11 năm 2008.

\[16\] “Google Cloud Pub/Sub: Dịch vụ nhắn tin quy mô Google,”  *cloud.google.com*, 2016.

\[17\] “Tài liệu về Apache Kafka 0.9,” *kafka.apache.org*, tháng 11 năm 2015.

\[18\] Jay Kreps, Neha Narkhede và Jun Rao: “Kafka: Hệ thống nhắn tin phân tán để xử lý nhật ký,” tại *Hội thảo quốc tế lần thứ 6 về kết nối mạng với cơ sở dữ liệu* (NetDB), tháng 6 năm 2011.

\[19\] “Hướng dẫn dành cho nhà phát triển Amazon Kinesis Streams,” *docs.aws.amazon.com*, tháng 4 năm 2016.

\[20\] Leigh Stewart và Sijie Guo: “Xây dựng nhật ký phân phối: Dịch vụ nhật ký sao chép hiệu suất cao của Twitter,” *blog.twitter.com*, ngày 16 tháng 9 năm 2015.

\[21\] “Tài liệu về DistributedLog,” Twitter, Inc., *distributedlog.io*, tháng 5 năm 2016.

\[22\] Jay Kreps: “Đánh giá Apache Kafka: 2 triệu lượt viết mỗi giây (Trên ba máy giá rẻ),” *engineering.linkedin.com*, ngày 27 tháng 4 năm 2014.

\[23\] Kartik Paramasivam: “Cách chúng tôi cải thiện và phát triển Kafka tại LinkedIn,” *engineering.linkedin.com*, ngày 2 tháng 9 năm 2015.

\[24\] Jay Kreps: “Nhật ký: Mọi kỹ sư phần mềm nên biết gì về tính trừu tượng thống nhất của dữ liệu thời gian thực,” *engineering.linkedin.com*, ngày 16 tháng 12 năm 2013.

\[25\] Shirshanka Das, Chavdar Botev, Kapil Surlaker, và những người khác: “Tất cả trên xe buýt dữ liệu!” tại *Hội nghị chuyên đề ACM lần thứ 3 về Điện toán đám mây* (SoCC), tháng 10 năm 2012. \[26\] Yogeshwer Sharma, Philippe Ajoux, Petchean Ang, và những người khác: “Wormhole: Pub-Sub đáng tin cậy để hỗ trợ các dịch vụ Internet được nhân rộng theo địa lý,” tại  *Hội nghị* *chuyên đề USENIX lần thứ 12 về thiết kế và triển khai hệ thống nối mạng* (NSDI), tháng 5 năm 2015. \[27\] P. P. S. Narayan: “Cập nhật Sherpa,” *developer.yahoo.com*, ngày 8 tháng 6, .

\[28\] Martin Kleppmann: “Nước đóng chai: Tích hợp thời gian thực của PostgreSQL và Kafka,” *martin.kleppmann.com*, ngày 23 tháng 4 năm 2015.

\[29\] Ben Osheroff: “Giới thiệu Maxwell, Bộ xử lý Binlog mysql-to-kafka,” *developer.zendesk.com*, ngày 20 tháng 8 năm 2015.

\[30\] Randall Hauch: “Debezium 0.2.1 đã được phát hành,” *debezium.io*, ngày 10 tháng 6 năm 2016.

\[31\] Prem Santosh Udaya Shankar: “Truyền các bảng MySQL trong thời gian thực tới Kafka,” *engineeringblog.yelp.com*, ngày 1 tháng 8 năm 2016.

\[32\] “Mongoriver,” Stripe, Inc., *github.com*, tháng 9 năm 201 4.

\[33\] Dan Harvey: “Thay đổi tính năng thu thập dữ liệu bằng Mongo + Kafka,” tại *Nhóm người dùng Hadoop Vương quốc Anh*, tháng 8 năm 2015.

\[34\] “Oracle GoldenGate 12c: Truy cập thời gian thực vào thông tin thời gian thực,” Sách trắng của Oracle, tháng 3 năm 2015.

\[35\] “Các nguyên tắc cơ bản của Oracle GoldenGate: Cách thức hoạt động của Oracle GoldenGate,” Tập đoàn Oracle, *youtube.com*, tháng 11 năm 2012.

\[36\] Slava Akhmechet: “Nâng cao Web thời gian thực,”  *rethinkdb.com*, ngày 27 tháng 1 năm 2015.

\[37\] “Tài liệu về cơ sở dữ liệu thời gian thực của Firebase,” Google, Inc., *firebase.google.com*, tháng 5 năm 2016.

\[38\] “Tài liệu về Apache CouchDB 1.6,” *docs.couchdb.org*, 2014.

\[39\] Matt DeBergalis: “Meteor 0.7.0: Truy vấn cơ sở dữ liệu có thể mở rộng bằng cách sử dụng MongoDB Oplog thay vì Poll-and-Diff,” *info.meteor.com*, ngày 17 tháng 12 năm 2013. \[40\] “Chương 15. Nhập và xuất dữ liệu trực tiếp,” Hướng dẫn sử dụng VoltDB 6.4, *docs.voltdb.com*, tháng 6 năm 2016.

\[41\] Neha Narkhede: “Công bố Kafka Connect: Xây dựng đường ống dữ liệu có độ trễ thấp quy mô lớn,” *confluent.io*, ngày 18 tháng 2 năm 2016.

\[42\] Greg Young: “CQRS và Tìm nguồn cung ứng sự kiện,” tại *Code on the Beach*, tháng 8 năm 2014. \[43\] Martin Fowler: “Tìm nguồn cung ứng sự kiện,” *martinfowler.com*, ngày 12 tháng 12 năm 2005.

\[44\] Vaughn Vernon: *Triển khai thiết kế theo hướng tên miền*. Addison-Wesley Professional, 2013. ISBN: 978-0-321-83457-7 \[45\] H. V. Jagadish, Inderpal Singh Mumick, và Abraham Silberschatz: “Xem các vấn đề bảo trì cho mô hình dữ liệu Chronicle,” tại *Hội nghị chuyên đề ACM* *SIGACT-SIGMOD-SIGART lần thứ 14 về Nguyên tắc của Hệ thống Cơ sở dữ liệu* (PODS), tháng 5 năm 1995. doi: 10.1145/212433.220201 \[46\] “Tài liệu về Cửa hàng sự kiện 3.5.0,” Cửa hàng sự kiện LLP, *docs.geteventstore.com*, tháng 2 năm 2016.

\[47\] Martin Kleppmann: *Tạo ý thức về xử lý luồng*. Báo cáo, O'Reilly Media, tháng 5 năm 2016.

\[48\] Sander Mak: “Kiến trúc có nguồn gốc sự kiện với Akka,” tại *JavaOne*, tháng 9 năm 2014.

\[49\] Julian Hyde: thông tin cá nhân, tháng 6 năm 2016.

\[50\] Ashish Gupta và Inderpal Singh Mumick:  *Quan điểm cụ thể hóa: Kỹ thuật, triển* *khai và ứng dụng*. Nhà xuất bản MIT, 1999. ISBN: 978-0-262-57122-7 \[51\] Timothy Griffin và Leonid Libkin: “Duy trì dần dần các chế độ xem có bản sao,” tại  *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 5 năm 1995. doi:10.1145/223784.223849 \[52\] Pat Helland: “Tính bất biến thay đổi mọi thứ,” tại *Hội nghị hai năm một lần lần* *thứ 7 về Nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2015.

\[53\] Martin Kleppmann: “Kế toán dành cho các nhà khoa học máy tính,” *martin.klepp-mann.com*, ngày 7 tháng 3 năm 2011.

\[54\] Pat Helland: “Kế toán không dùng tẩy,” *blogs.msdn.com*, ngày 14 tháng 6 năm 2007.

\[55\] Fangjin Yang: “Dogfooding với Druid, Samza và Kafka: Metametrics tại Metamarkets,” *metamarkets.com*, ngày 3 tháng 6 năm 2015.

\[56\] Gavin Li, Jianqiu Lv và Hang Qi: “Pistachio: Cùng định vị dữ liệu và điện toán để điện toán đám mây nhanh nhất,” *yahoohadoop.tumblr.com*, ngày 13 tháng 4 năm 2015. \[57\] Kartik Paramasivam: “Các vấn đề khó khăn khi xử lý luồng – Phần 1: Tiêu diệt Lambda,” *engineering.linkedin.com*, ngày 27 tháng 6 năm 2016.

\[58\] Martin Fowler: “CQRS,” *martinfowler.com*, ngày 14 tháng 7 năm 2011.

\[59\] Greg Young: “Tài liệu CQRS,” *cqrs.files.wordpress.com*, tháng 11 năm 2010.

\[60\] Nam tước Schwartz: “Tính bất biến, MVCC và Bộ sưu tập rác,”  *xaprb.com*, ngày 28 tháng 12 năm 2013.

\[61\] Daniel Eloff, Slava Akhmechet, Jay Kreps, và những người khác: “Re: Biến cơ sở dữ liệu từ trong ra ngoài với Apache Samza,” Cuộc thảo luận về Hacker News, *news.ycombinator.com*, ngày 4 tháng 3 năm 2015.

\[62\] “Tài nguyên phát triển cơ sở dữ liệu: Cắt bỏ,” Cognitect, Inc., *docs.datomic.com*.

\[63\] “Tài liệu hóa thạch: Xóa nội dung khỏi hóa thạch,” *fossil-scm.org*, 2016.

\[64\] Jay Kreps: “Điều trớ trêu của hệ thống phân tán là việc mất dữ liệu thực sự dễ dàng nhưng việc xóa dữ liệu lại khó đến mức đáng ngạc nhiên,” *twitter.com*, ngày 30 tháng 3 năm 2015. \[65\] David C. Luckham: “Sự khác biệt giữa ESP và CEP là gì?” *complexevents.com*, ngày 1 tháng 8 năm 2006.

\[66\] Srinath Perera: “Xử lý luồng và Xử lý sự kiện phức tạp (CEP) khác nhau như thế nào?,” *quora.com*, ngày 3 tháng 12 năm 2015.

\[67\] Arvind Arasu, Shivnath Babu và Jennifer Widom: “Ngôn ngữ truy vấn liên tục CQL: Cơ sở ngữ nghĩa và thực thi truy vấn,”  *Tạp chí VLDB*, tập 15, số 2, trang 121–142, tháng 6 năm 2006. doi:10.1007/s00778-004-0147-z \[68\] Julian Hyde: “Dữ liệu trong chuyến bay: Công nghệ SQL truyền trực tuyến có thể giúp giải quyết cuộc khủng hoảng dữ liệu Web 2.0 như thế nào,” *Hàng đợi ACM*, tập 7, số 11, tháng 12 năm 2009. doi: 10.1145/1661785.1667562

\[69\] “Tham khảo Esper, Phiên bản 5.4.0,” EsperTech, Inc., *espertech.com*, tháng 4 năm 2016.

\[70\] Zubair Nabi, Eric Bouillet, Andrew Bainbridge và Chris Thomas: “Về dòng chảy và bão,” báo cáo kỹ thuật của IBM, *developer.ibm.com*, tháng 4 năm 2014.

\[71\] Milinda Pathirage, Julian Hyde, Yi Pan và Beth Plale: “SamzaSQL: Quản lý dữ liệu nhanh có thể mở rộng bằng SQL truyền trực tuyến,” tại  *Hội thảo quốc tế của* *IEEE về điện toán dữ liệu lớn hiệu suất cao* (HPBDC), tháng 5 năm 2016. doi:10.1109/IPDPSW. 2016.141 \[72\] Philippe Flajolet, Éric Fusy, Olivier Gandouet và Frédéric Meunier: “Nhật ký HyperLog: Phân tích thuật toán ước lượng số lượng gần tối ưu,” tại *Hội thảo về phân* *tích thuật toán* (AofA), tháng 6 năm 2007.

\[73\] Jay Kreps: “Đặt câu hỏi về Kiến trúc Lambda,” *oreilly.com*, ngày 2 tháng 7 năm 2014.

\[74\] Ian Hellström: “Tổng quan về Công nghệ phát trực tuyến Apache,”  *cơ sở dữ* *liệu- line.wordpress.com*, ngày 12 tháng 3 năm 2016.

\[75\] Jay Kreps: “Tại sao trạng thái địa phương là nguyên thủy cơ bản trong xử lý luồng,” *oreilly.com*, ngày 31 tháng 7 năm 2014.

\[76\] Shay Banon: “Percolator,” *elastic.co*, ngày 8 tháng 2 năm 2011.

\[77\] Alan Woodward và Martin Kleppmann: “Tìm kiếm toàn văn bản theo thời gian thực với Luwak và Samza,” *martin.kleppmann.com*, ngày 13 tháng 4 năm 2015.

\[78\] “Tài liệu về Apache Storm 1.0.1,” *storm.apache.org*, tháng 5 năm 2016.

\[79\] Tyler Akidau: “The World Beyond Batch: Streaming 102,”  *oreilly.com*, ngày 20 tháng 1 năm 2016.

\[80\] Stephan Ewen: “Phân tích phát trực tuyến với Apache Flink,” tại *Hội nghị* *thượng đỉnh Kafka*, tháng 4 năm 2016.

\[81\] Tyler Akidau, Alex Balikov, Kaya Bekiroğlu, và những người khác: “MillWheel: Xử lý luồng có khả năng chịu lỗi ở quy mô Internet,” tại *Hội nghị quốc* *tế lần thứ 39 về cơ sở dữ liệu rất lớn* (VLDB), tháng 8 năm 2013.

\[82\] Alex Dean: “Nâng cao hiểu biết về thời gian của Snowplow,” *snowplowanalytics.com*, ngày 15 tháng 9 năm 2015.

\[83\] “Cửa sổ (Azure Stream Analytics),” Tài liệu tham khảo Microsoft Azure, *msdn.microsoft.com*, tháng 4 năm 2016.

\[84\] “Quản lý nhà nước,” Tài liệu Apache Samza 0.10,  *samza.apache.org*, tháng 12 năm 2015.

\[85\] Rajagopal Ananthanarayanan, Venkatesh Basker, Sumit Das, và cộng sự: “Photon: Khả năng chịu lỗi và khả năng kết nối các luồng dữ liệu liên tục có khả năng mở rộng,” tại *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2013. doi: 10.1145/2463676.2465272

\[86\] Martin Kleppmann: “Bản trình diễn nguồn cấp tin tức Samza,” *github.com*, tháng 9 năm 2014.

\[87\] Ben Kirwin: “Thực hiện điều không thể: Kiểu nhắn tin chính xác một lần ở Kafka,” *ben.kirw.in*, ngày 28 tháng 11 năm 2014.

\[88\] Pat Helland: “Dữ liệu bên ngoài so với dữ liệu bên trong,” tại *Hội nghị hai năm* *một lần lần thứ 2 về Nghiên cứu hệ thống dữ liệu đổi mới* (CIDR), tháng 1 năm 2005.

\[89\] Ralph Kimball và Margy Ross:  *Bộ công cụ kho dữ liệu: Hướng dẫn dứt khoát* *về mô hình hóa thứ nguyên*, ấn bản thứ 3.  John Wiley & Sons, 2013. ISBN: 978-1-118-53080-1 \[90\] Viktor Klang: “Tôi đang đặt ra cụm từ ‘hiệu quả một lần’ để xử lý tin nhắn với + hoạt động bình thường ít nhất một lần,” *twitter.com*, ngày 20 tháng 10 năm 2016.

\[91\] Matei Zaharia, Tathagata Das, Haoyuan Li, và cộng sự: “Dòng rời rạc: Một mô hình hiệu quả và có khả năng chịu lỗi để xử lý luồng trên các cụm lớn,” tại  *Hội nghị* *USENIX lần thứ 4 về các chủ đề nóng trong điện toán đám mây* (HotCloud), tháng 6 năm 2012. \[92\] Kostas Tzoumas, Stephan Ewen và Robert Metzger: “Xử lý luồng thông lượng cao, độ trễ thấp và chính xác một lần với Apache Flink,” *data-artisans.com*, ngày 5 tháng 8 năm 2015.

\[93\] Paris Carbone, Gyula Fóra, Stephan Ewen, và những người khác: “Ảnh chụp nhanh không đồng bộ hạng nhẹ cho luồng dữ liệu phân tán,” arXiv:1506.08603 \[cs.DC\], ngày 29 tháng 6 năm 2015. \[94\] Ryan Betts và John Hugg:  *Dữ liệu nhanh: Thông minh và ở quy mô*.  Báo cáo, O'Reilly Media, tháng 10 năm 2015.

\[95\] Flavio Junqueira: “Tìm hiểu ngữ nghĩa chính xác một lần,” tại *Strata+Hadoop* *World London*, tháng 6 năm 2016.

\[96\] Jason Gustafson, Flavio Junqueira, Apurva Mehta, Sriram Subramanian và Guozhang Wang: “KIP-98 – Giao hàng chính xác một lần và nhắn tin giao dịch,” *cwiki.apache.org*, tháng 11 năm 2016.

\[97\] Pat Helland: “Idempotence Is Not a Medical Condition,” *Communications of the* *ACM*, tập 55, số 5, trang 56, tháng 5 năm 2012. doi:10.1145/2160718.2160734 \[98\] Jay Kreps: “Re: Cố gắng đạt được hành vi xác định khi khôi phục/tua lại,” gửi email tới danh sách gửi thư của *samza-dev*, ngày 9 tháng 9 năm 2014.

\[99\] E. N. (Mootaz) Elnozahy, Lorenzo Alvisi, Yi-Min Wang, và David B. Johnson: “Khảo sát về các giao thức khôi phục ngược trong hệ thống truyền tin nhắn,” *Khảo* *sát máy tính ACM*, tập 34, số 3, trang 375–408, tháng 9 năm 2002. doi: 10.1145/568522.568525 \[100\] Adam Warski: “Luồng Kafka - Nó phù hợp như thế nào với bối cảnh xử lý luồng?,” *softwaremill.com*, ngày 1 tháng 6 năm 2016.

![Hình](/img/p510-104.jpg)

