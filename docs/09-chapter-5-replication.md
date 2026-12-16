---
title: "CHAPTER 5 Replication"
---

# CHAPTER 5 Replication

*Sự khác biệt chính giữa một điều có thể sai và một điều không thể sai là khi một điều* *không thể sai lại xảy ra sai sót thì nó thường trở thành không thể khắc phục hoặc sửa* *chữa được.*

—Douglas Adams, *Hầu hết là vô hại* (1992)

*Sao chép* có nghĩa là giữ một bản sao của cùng một dữ liệu trên nhiều máy được kết nối qua mạng. Như đã thảo luận trong phần giới thiệu Phần II, có một số lý do khiến bạn muốn sao chép dữ liệu:

- Để giữ dữ liệu gần gũi về mặt địa lý với người dùng của bạn (và do đó giảm độ trễ)
- Để cho phép hệ thống tiếp tục hoạt động ngay cả khi một số bộ phận của nó bị lỗi (và do đó tăng tính khả dụng)
- Để mở rộng số lượng máy có thể phục vụ truy vấn đọc (và do đó tăng thông lượng đọc)

Trong chương này, chúng tôi sẽ giả định rằng tập dữ liệu của bạn nhỏ đến mức mỗi máy có thể chứa một bản sao của toàn bộ tập dữ liệu. Trong Chương 6, chúng ta sẽ nới lỏng giả định đó và thảo luận về việc *phân vùng* (*phân mảnh*) của các tập dữ liệu quá lớn đối với một máy. Trong các chương sau, chúng ta sẽ thảo luận về các loại lỗi khác nhau có thể xảy ra trong hệ thống dữ liệu được sao chép và cách xử lý chúng.

Nếu dữ liệu bạn đang sao chép không thay đổi theo thời gian thì việc sao chép rất dễ dàng: bạn chỉ cần sao chép dữ liệu đến mọi nút một lần là xong. Tất cả khó khăn trong việc sao chép nằm ở việc xử lý  *những thay đổi* đối với dữ liệu được sao chép, và đó chính là nội dung của chương này.  Chúng ta sẽ thảo luận về ba thuật toán phổ biến để sao chép các thay đổi giữa các nút: sao chép *đơn lãnh đạo*, *đa lãnh đạo* và *không có lãnh đạo*. Hầu hết tất cả các cơ sở dữ liệu phân tán đều sử dụng một trong ba cách tiếp cận này. Tất cả chúng đều có những ưu và nhược điểm khác nhau, chúng tôi sẽ xem xét chi tiết.

Có nhiều sự đánh đổi cần cân nhắc khi sao chép: ví dụ: nên sử dụng sao chép đồng bộ hay không đồng bộ và cách xử lý các bản sao bị lỗi.  Đó thường là các tùy chọn cấu hình trong cơ sở dữ liệu và mặc dù chi tiết khác nhau tùy theo cơ sở dữ liệu nhưng các nguyên tắc chung đều giống nhau trên nhiều cách triển khai khác nhau.  Chúng ta sẽ thảo luận về hậu quả của những lựa chọn đó trong chương này.

Sao chép cơ sở dữ liệu là một chủ đề cũ—các nguyên tắc không thay đổi nhiều kể từ khi chúng được nghiên cứu vào những năm 1970 \[1\], bởi vì các ràng buộc cơ bản của mạng vẫn giữ nguyên.  Tuy nhiên, ngoài nghiên cứu, nhiều nhà phát triển vẫn tiếp tục giả định trong một thời gian dài rằng cơ sở dữ liệu chỉ bao gồm một nút. Việc sử dụng cơ sở dữ liệu phân tán phổ biến gần đây hơn. Vì nhiều nhà phát triển ứng dụng mới tham gia vào lĩnh vực này nên đã có rất nhiều hiểu lầm xung quanh các vấn đề như  *tính nhất quán cuối cùng*. Trong “Các vấn đề về độ trễ sao chép” ở trang 161, chúng ta sẽ hiểu chính xác hơn về tính nhất quán cuối cùng và thảo luận về những thứ như đảm bảo  *đọc-bạn-ghi* và  *đọc đơn điệu*.

### Người dẫn đầu và người theo sau

Mỗi nút lưu trữ một bản sao của cơ sở dữ liệu được gọi là *bản sao*. Với nhiều bản sao, một câu hỏi chắc chắn sẽ nảy sinh: làm cách nào để đảm bảo rằng tất cả dữ liệu đều có trên tất cả các bản sao?

Mỗi lần ghi vào cơ sở dữ liệu cần phải được xử lý bởi mọi bản sao; nếu không, các bản sao sẽ không còn chứa dữ liệu giống nhau nữa. Giải pháp phổ biến nhất cho vấn đề này được gọi là *sao chép dựa trên đơn vị dẫn đầu* (còn được gọi là *chủ động/thụ* *động* hoặc *sao chép chủ-nô lệ*) và được minh họa trong Hình 5-1. Nó hoạt động như sau:

1. Một trong các bản sao được chỉ định là  *dẫn đầu* (còn được gọi là  *chính* hoặc *chính*). Khi khách hàng muốn ghi vào cơ sở dữ liệu, họ phải gửi yêu cầu của mình đến người đứng đầu, người đứng đầu sẽ ghi dữ liệu mới vào bộ nhớ cục bộ của nó trước tiên.
2. Các bản sao khác được gọi là *người theo dõi* (*bản sao đọc*, *nô lệ*, *thứ cấp* hoặc *bản dự phòng nóng*).i Bất cứ khi nào người lãnh đạo ghi dữ liệu mới vào bộ nhớ cục bộ của mình, nó cũng gửi thay đổi dữ liệu tới tất cả những người theo dõi dưới dạng một phần của *nhật ký sao chép* hoặc *thay đổi luồng*. Mỗi người theo dõi lấy nhật ký từ người dẫn đầu và cập nhật bản sao cơ sở dữ liệu cục bộ của mình cho phù hợp, bằng cách áp dụng tất cả các thao tác ghi theo cùng thứ tự như chúng được xử lý trên người dẫn đầu.

i. Different people have different definitions for *hot*, *warm*, and *cold* standby servers. In PostgreSQL, for example, *hot standby* is used to refer to a replica that accepts reads from clients, whereas a *warm standby* processes changes from the leader but doesn’t process any queries from clients. For purposes of this book, the difference isn’t important.

3. Khi khách hàng muốn đọc từ cơ sở dữ liệu, nó có thể truy vấn người dẫn đầu hoặc bất kỳ người theo dõi nào. Tuy nhiên, việc ghi chỉ được chấp nhận trên phần dẫn đầu (các phần sau chỉ được đọc theo quan điểm của khách hàng).

![Hình](/img/p175-40.jpg)

*Hình 5-1. Sao chép dựa trên người lãnh đạo (chủ-nô lệ).*

Chế độ sao chép này là tính năng tích hợp sẵn của nhiều cơ sở dữ liệu quan hệ, chẳng hạn như PostgreSQL (kể từ phiên bản 9.0), MySQL, Oracle Data Guard \[2\] và Nhóm sẵn sàng luôn bật của SQL Server \[3\].  Nó cũng được sử dụng trong một số cơ sở dữ liệu phi quan hệ, bao gồm MongoDB, RethinkDB và Espresso \[4\]. Cuối cùng, sao chép dựa trên chỉ huy không chỉ giới hạn ở cơ sở dữ liệu: các nhà môi giới tin nhắn phân tán như Kafka \[5\] và hàng đợi có tính sẵn sàng cao RabbitMQ \[6\] cũng sử dụng nó.  Một số hệ thống tệp mạng và thiết bị khối được sao chép như DRBD tương tự nhau. **Sao chép đồng bộ và không đồng bộ** Một chi tiết quan trọng của hệ thống được sao chép là liệu việc sao chép diễn ra *đồng bộ* hay  *không đồng bộ*.  (Trong cơ sở dữ liệu quan hệ, đây thường là một tùy chọn có thể định cấu hình; các hệ thống khác thường được mã hóa cứng thành cái này hoặc cái kia.) Hãy suy nghĩ về những gì xảy ra trong Hình 5-1, trong đó người dùng trang web cập nhật hình ảnh hồ sơ của họ. Tại một thời điểm nào đó, khách hàng gửi yêu cầu cập nhật cho người lãnh đạo; ngay sau đó, nó được lãnh đạo tiếp nhận. Tại một thời điểm nào đó, người lãnh đạo sẽ chuyển tiếp sự thay đổi dữ liệu cho những người theo dõi. Cuối cùng, người lãnh đạo sẽ thông báo cho khách hàng rằng quá trình cập nhật đã thành công. Hình 5-2 cho thấy sự giao tiếp giữa các thành phần khác nhau của hệ thống: khách hàng của người dùng, người lãnh đạo và hai người theo dõi. Thời gian trôi từ trái qua phải. Thông báo yêu cầu hoặc phản hồi được hiển thị dưới dạng mũi tên dày.

**Leaders and Followers** **|** **153**

![Hình](/img/p176-41.jpg)

*Hình 5-2. Sao chép dựa trên người dẫn đầu với một người theo dõi đồng bộ và một* *người theo dõi không đồng bộ.*

Trong ví dụ của Hình 5-2, quá trình sao chép sang người theo dõi 1 là *đồng bộ*: người lãnh đạo đợi cho đến khi người theo dõi 1 xác nhận rằng nó đã nhận được bản ghi trước khi báo cáo thành công cho người dùng và trước khi hiển thị bản ghi cho các máy khách khác.  Quá trình sao chép sang người theo dõi 2 là  *không đồng bộ*: người lãnh đạo gửi tin nhắn nhưng không đợi phản hồi từ người theo dõi.

Sơ đồ cho thấy có một độ trễ đáng kể trước khi người theo dõi 2 xử lý tin nhắn. Thông thường, quá trình sao chép diễn ra khá nhanh: hầu hết các hệ thống cơ sở dữ liệu áp dụng các thay đổi cho người theo dõi trong vòng chưa đầy một giây. Tuy nhiên, không có gì đảm bảo có thể mất bao lâu. Có những trường hợp những người theo sau có thể tụt lại phía sau người dẫn đầu vài phút hoặc hơn; ví dụ: nếu người theo dõi đang khôi phục sau lỗi, nếu hệ thống đang hoạt động gần công suất tối đa hoặc nếu có sự cố mạng giữa các nút.

Ưu điểm của sao chép đồng bộ là người theo dõi được đảm bảo có bản sao dữ liệu cập nhật nhất quán với người dẫn đầu.  Nếu người dẫn đầu đột ngột thất bại, chúng ta có thể chắc chắn rằng dữ liệu về người theo sau vẫn còn. Nhược điểm là nếu bộ theo dõi đồng bộ không phản hồi (vì nó bị hỏng hoặc có lỗi mạng hoặc vì bất kỳ lý do nào khác), việc ghi không thể được xử lý. Người lãnh đạo phải chặn tất cả việc ghi và đợi cho đến khi có lại bản sao đồng bộ.

Vì lý do đó, việc tất cả những người theo dõi phải đồng bộ là không thực tế: bất kỳ sự cố ngừng hoạt động nào của một nút sẽ khiến toàn bộ hệ thống ngừng hoạt động. Trong thực tế, nếu bạn kích hoạt sao chép đồng bộ trên cơ sở dữ liệu, điều đó thường có nghĩa là *một* người theo dõi là đồng bộ và những người khác là không đồng bộ.  Nếu bộ theo dõi đồng bộ không khả dụng hoặc chậm thì một trong những bộ theo dõi không đồng bộ sẽ được chuyển sang chế độ đồng bộ.  Điều này đảm bảo rằng bạn có bản sao dữ liệu cập nhật trên ít nhất hai nút:

người dẫn đầu và một người theo dõi đồng bộ.  Cấu hình này đôi khi còn được gọi là*bán đồng bộ* \[7\].

Thông thường, sao chép dựa trên chỉ huy được cấu hình hoàn toàn không đồng bộ. Trong trường hợp này, nếu người dẫn đầu thất bại và không thể phục hồi được thì bất kỳ thao tác ghi nào chưa được sao chép cho người theo dõi đều bị mất. Điều này có nghĩa là việc ghi không được đảm bảo sẽ bền, ngay cả khi nó đã được xác nhận với khách hàng. Tuy nhiên, cấu hình hoàn toàn không đồng bộ có ưu điểm là người dẫn đầu có thể tiếp tục xử lý việc ghi, ngay cả khi tất cả những người theo dõi nó bị tụt lại phía sau. Sự suy yếu độ bền có thể giống như một sự đánh đổi tồi tệ, tuy nhiên việc sao chép không đồng bộ vẫn được sử dụng rộng rãi, đặc biệt nếu có nhiều người theo dõi hoặc nếu họ phân bố theo địa lý.  Chúng tôi sẽ quay lại vấn đề này trong phần “Các vấn đề về độ trễ sao chép” ở trang 161.

### Nghiên cứu về nhân rộng

Việc các hệ thống được sao chép không đồng bộ sẽ mất dữ liệu nếu lỗi dẫn đầu có thể là một vấn đề nghiêm trọng, vì vậy các nhà nghiên cứu đã tiếp tục nghiên cứu các phương pháp sao chép không làm mất dữ liệu nhưng vẫn cung cấp hiệu suất và tính khả dụng tốt. Ví dụ: *sao chép chuỗi* \[8, 9\] là một biến thể của sao chép đồng bộ đã được triển khai thành công trong một số hệ thống như Microsoft Azure Storage \[10, 11\]. Có một mối liên hệ chặt chẽ giữa tính nhất quán của việc sao chép và *sự đồng thuận* (có được một số nút nhất trí về một giá trị) và chúng ta sẽ khám phá lĩnh vực lý thuyết này chi tiết hơn trong Chương 9. Trong chương này, chúng ta sẽ tập trung vào các hình thức sao chép đơn giản hơn được sử dụng phổ biến nhất trong cơ sở dữ liệu trong thực tế.

### Thiết lập người theo dõi mới

Đôi khi, bạn cần thiết lập những người theo dõi mới—có thể để tăng số lượng bản sao hoặc để thay thế các nút bị lỗi. Làm thế nào để bạn đảm bảo rằng người theo dõi mới có bản sao chính xác dữ liệu của người dẫn đầu?

Việc chỉ sao chép các tệp dữ liệu từ nút này sang nút khác thường là không đủ: máy khách liên tục ghi vào cơ sở dữ liệu và dữ liệu luôn thay đổi, do đó, một bản sao tệp tiêu chuẩn sẽ thấy các phần khác nhau của cơ sở dữ liệu tại các thời điểm khác nhau. Kết quả có thể không có ý nghĩa gì.

Bạn có thể làm cho các tệp trên đĩa nhất quán bằng cách khóa cơ sở dữ liệu (làm cho cơ sở dữ liệu không sẵn sàng để ghi), nhưng điều đó sẽ đi ngược lại mục tiêu của chúng tôi về tính sẵn sàng cao. May mắn thay, việc thiết lập người theo dõi thường có thể được thực hiện mà không có thời gian chết.  Về mặt khái niệm, quá trình này trông như thế này:

**Leaders and Followers** **|** **155**

1. Chụp ảnh nhanh nhất quán cơ sở dữ liệu của người lãnh đạo tại một thời điểm nào đó—nếu có thể, mà không cần khóa toàn bộ cơ sở dữ liệu. Hầu hết các cơ sở dữ liệu đều có tính năng này vì nó cũng cần thiết cho việc sao lưu.  Trong một số trường hợp, cần có các công cụ của bên thứ ba, chẳng hạn như *innobackupex* cho MySQL \[12\].
2. Sao chép ảnh chụp nhanh sang nút người theo dõi mới.
3. Người theo dõi kết nối với người dẫn đầu và yêu cầu tất cả các thay đổi dữ liệu đã xảy ra kể từ khi chụp ảnh nhanh. Điều này yêu cầu ảnh chụp nhanh được liên kết với một vị trí chính xác trong nhật ký sao chép của người chỉ huy. Vị trí đó có nhiều tên khác nhau: ví dụ: PostgreSQL gọi nó là  *số thứ tự nhật ký* và MySQL gọi nó là *tọa độ binlog*.
4. Khi người theo dõi đã xử lý xong các thay đổi dữ liệu tồn đọng kể từ khi chụp nhanh, chúng tôi nói rằng nó đã  *bắt kịp*.  Bây giờ nó có thể tiếp tục xử lý các thay đổi dữ liệu từ người dẫn đầu khi chúng xảy ra.

Các bước thực tế của việc thiết lập người theo dõi khác nhau đáng kể tùy theo cơ sở dữ liệu.  Trong một số hệ thống, quy trình này hoàn toàn tự động, trong khi ở những hệ thống khác, quy trình này có thể là một quy trình làm việc gồm nhiều bước phức tạp cần được quản trị viên thực hiện theo cách thủ công. **Handling Node Outages** Bất kỳ nút nào trong hệ thống đều có thể ngừng hoạt động, có thể do lỗi bất ngờ, nhưng cũng có thể do bảo trì theo kế hoạch (ví dụ: khởi động lại máy để cài đặt bản vá bảo mật kernel). Khả năng khởi động lại các nút riêng lẻ mà không có thời gian ngừng hoạt động là một lợi thế lớn cho hoạt động và bảo trì. Do đó, mục tiêu của chúng tôi là giữ cho toàn bộ hệ thống hoạt động bất chấp lỗi của từng nút riêng lẻ và giữ cho tác động của việc ngừng hoạt động của nút ở mức nhỏ nhất có thể.

Làm thế nào để bạn đạt được tính sẵn sàng cao với tính năng sao chép dựa trên người chỉ huy?

**Lỗi của người theo dõi: Khôi phục bắt kịp** Trên đĩa cục bộ của mình, mỗi người theo dõi sẽ lưu giữ nhật ký về những thay đổi dữ liệu mà họ nhận được từ người dẫn đầu. Nếu người theo dõi gặp sự cố và được khởi động lại hoặc nếu mạng giữa người dẫn đầu và người theo dõi tạm thời bị gián đoạn, người theo dõi có thể khôi phục khá dễ dàng: từ nhật ký của nó, nó biết giao dịch cuối cùng được xử lý trước khi xảy ra lỗi. Do đó, người theo dõi có thể kết nối với người lãnh đạo và yêu cầu tất cả các thay đổi dữ liệu xảy ra trong thời gian người theo dõi bị ngắt kết nối. Khi nó đã áp dụng những thay đổi này, nó đã bắt kịp người dẫn đầu và có thể tiếp tục nhận luồng dữ liệu thay đổi như trước.

### Leader failure: Failover

Xử lý thất bại của người lãnh đạo sẽ phức tạp hơn: một trong những người theo dõi cần được thăng chức thành người lãnh đạo mới, khách hàng cần được cấu hình lại để gửi bài viết của họ cho người lãnh đạo mới và những người theo dõi khác cần bắt đầu sử dụng các thay đổi dữ liệu từ người lãnh đạo mới. Quá trình này được gọi là *chuyển* *đổi dự phòng*. Chuyển đổi dự phòng có thể diễn ra theo cách thủ công (quản trị viên được thông báo rằng người lãnh đạo đã thất bại và thực hiện các bước cần thiết để tạo người lãnh đạo mới) hoặc tự động. Quá trình chuyển đổi dự phòng tự động thường bao gồm các bước sau:

1. *Xác định rằng người lãnh đạo đã thất bại.* Có rất nhiều điều có thể xảy ra sai sót: sự cố, mất điện, sự cố mạng, v.v.  Không có cách nào rõ ràng để phát hiện điều gì sai sót, vì vậy hầu hết các hệ thống chỉ đơn giản sử dụng thời gian chờ: các nút thường gửi các thông điệp qua lại với nhau và nếu một nút không phản hồi trong một khoảng thời gian—chẳng hạn như 30 giây—thì nút đó được coi là đã chết. (Nếu người dẫn đầu bị cố tình gỡ xuống để bảo trì theo kế hoạch thì điều này không áp dụng.)
2. *Chọn người lãnh đạo mới.* Việc này có thể được thực hiện thông qua quy trình bầu cử (trong đó người lãnh đạo được chọn bởi đa số các bản sao còn lại) hoặc người lãnh đạo mới có thể được chỉ định bởi *nút điều khiển* đã được bầu trước đó. Ứng cử viên tốt nhất cho vị trí lãnh đạo thường là bản sao có những thay đổi dữ liệu cập nhật nhất từ người dẫn đầu cũ (để giảm thiểu bất kỳ sự mất mát dữ liệu nào).  Làm cho tất cả các nút đồng ý về một nhà lãnh đạo mới là một vấn đề đồng thuận, được thảo luận chi tiết trong Chương 9.
3. *Cấu hình lại hệ thống để sử dụng chỉ huy mới.* Bây giờ khách hàng cần gửi yêu cầu ghi của họ đến chỉ huy mới (chúng ta thảo luận vấn đề này trong phần “Định tuyến yêu cầu” trên trang 214). Nếu thủ lĩnh cũ quay lại, nó có thể vẫn tin rằng đó là thủ lĩnh mà không nhận ra rằng các bản sao khác đã buộc nó phải từ chức.  Hệ thống cần đảm bảo rằng người lãnh đạo cũ trở thành người đi theo và thừa nhận người lãnh đạo mới.

Chuyển đổi dự phòng có rất nhiều thứ có thể sai sót:

- Nếu sử dụng bản sao không đồng bộ, chỉ huy mới có thể chưa nhận được tất cả các thao tác ghi từ chỉ huy cũ trước khi thất bại. Nếu người lãnh đạo cũ tham gia lại cụm sau khi người lãnh đạo mới được chọn, điều gì sẽ xảy ra với những lần viết đó? Người lãnh đạo mới có thể đã nhận được những bài viết mâu thuẫn trong thời gian chờ đợi. Giải pháp phổ biến nhất là loại bỏ các bài viết không được sao chép của người chỉ huy cũ, điều này có thể vi phạm kỳ vọng về độ bền của khách hàng.
- Việc loại bỏ ghi đặc biệt nguy hiểm nếu các hệ thống lưu trữ khác bên ngoài cơ sở dữ liệu cần được phối hợp với nội dung cơ sở dữ liệu. Ví dụ, trong một sự cố tại GitHub \[13\], một người theo dõi MySQL lỗi thời đã được thăng chức lên lãnh đạo. Cơ sở dữ liệu sử dụng bộ đếm tự động tăng để gán khóa chính cho khóa mới

**Leaders and Followers** **|** **157** hàng, nhưng do bộ đếm của người lãnh đạo mới tụt hậu so với người lãnh đạo cũ nên nó sử dụng lại một số khóa chính đã được người lãnh đạo cũ gán trước đó. Các khóa chính này cũng được sử dụng trong cửa hàng Redis, do đó việc sử dụng lại các khóa chính đã dẫn đến sự không nhất quán giữa MySQL và Redis, khiến một số dữ liệu riêng tư bị tiết lộ cho sai người dùng.

- Trong một số trường hợp lỗi nhất định (xem Chương 8), có thể xảy ra trường hợp cả hai nút đều tin rằng họ là nút dẫn đầu. Tình trạng này được gọi là *tách não* và rất nguy hiểm: nếu cả hai nhà lãnh đạo đều chấp nhận ghi và không có quy trình giải quyết xung đột (xem “Sao chép nhiều nhà lãnh đạo” ở trang 168), dữ liệu có thể bị mất hoặc bị hỏng. Để đảm bảo an toàn, một số hệ thống có cơ chế tắt một nút nếu phát hiện thấy hai nút dẫn đầu.ii Tuy nhiên, nếu cơ chế này không được thiết kế cẩn thận, bạn có thể dẫn đến việc cả hai nút đều bị tắt \[14\].
- Thời gian chờ thích hợp trước khi người lãnh đạo được tuyên bố là đã chết là bao lâu? Thời gian chờ dài hơn có nghĩa là thời gian phục hồi lâu hơn trong trường hợp người dẫn đầu thất bại. Tuy nhiên, nếu thời gian chờ quá ngắn, có thể xảy ra những lỗi chuyển đổi dự phòng không cần thiết. Ví dụ: mức tải tạm thời tăng đột biến có thể khiến thời gian phản hồi của nút tăng lên quá thời gian chờ hoặc trục trặc mạng có thể khiến các gói bị trễ.  Nếu hệ thống đang gặp khó khăn với tải cao hoặc vấn đề về mạng, việc chuyển đổi dự phòng không cần thiết có thể làm cho tình hình trở nên tồi tệ hơn chứ không tốt hơn.

Không có giải pháp dễ dàng cho những vấn đề này.  Vì lý do này, một số nhóm vận hành thích thực hiện chuyển đổi dự phòng theo cách thủ công, ngay cả khi phần mềm hỗ trợ chuyển đổi dự phòng tự động.

Những vấn đề này—lỗi nút; mạng không đáng tin cậy; và sự cân bằng xung quanh tính nhất quán, độ bền, tính khả dụng và độ trễ của bản sao—trên thực tế là những vấn đề cơ bản trong hệ thống phân tán.  Trong Chương 8 và Chương 9 chúng ta sẽ thảo luận sâu hơn về chúng.

## Triển khai nhật ký sao chép

Việc nhân rộng dựa trên người lãnh đạo hoạt động như thế nào?  Một số phương pháp sao chép khác nhau được sử dụng trong thực tế, vì vậy chúng ta hãy xem xét ngắn gọn từng phương pháp.

### Sao chép dựa trên câu lệnh

Trong trường hợp đơn giản nhất, lệnh dẫn đầu sẽ ghi lại mọi yêu cầu ghi (*câu lệnh*) mà nó thực thi và gửi nhật ký câu lệnh đó cho những người theo dõi nó.  Đối với cơ sở dữ liệu quan hệ, điều này có nghĩa là mọi câu lệnh `INSERT`, `UPDATE` hoặc `DELETE` đều được chuyển tiếp đến những người theo dõi và mỗi câu lệnh

ii. This approach is known as *fencing* or, more emphatically, *Shoot The Other Node In The Head* (STONITH). We will discuss fencing in more detail in “The leader and the lock” on page 301.

người theo dõi phân tích cú pháp và thực thi câu lệnh SQL đó như thể nó đã được nhận từ máy khách.

Mặc dù điều này nghe có vẻ hợp lý nhưng có nhiều cách khác nhau để phương pháp nhân rộng này có thể bị phá vỡ:

- Bất kỳ câu lệnh nào gọi hàm không xác định, chẳng hạn như `NOW()` để lấy ngày và giờ hiện tại hoặc `RAND()` để lấy số ngẫu nhiên, đều có khả năng tạo ra một giá trị khác nhau trên mỗi bản sao.
- Nếu các câu lệnh sử dụng cột tự động tăng hoặc nếu chúng phụ thuộc vào dữ liệu hiện có trong cơ sở dữ liệu (ví dụ: `UPDATE … WHERE``<some condition>`), thì chúng phải được thực thi theo cùng một thứ tự trên mỗi bản sao, nếu không chúng có thể có tác dụng khác.  Điều này có thể bị hạn chế khi có nhiều giao dịch được thực hiện đồng thời.
- Các câu lệnh có tác dụng phụ (ví dụ: trình kích hoạt, thủ tục lưu trữ, hàm do người dùng xác định) có thể dẫn đến các tác dụng phụ khác nhau xảy ra trên mỗi bản sao, trừ khi các tác dụng phụ đó hoàn toàn mang tính quyết định.

Có thể giải quyết những vấn đề đó—ví dụ: người lãnh đạo có thể thay thế bất kỳ lệnh gọi hàm không xác định nào bằng một giá trị trả về cố định khi câu lệnh được ghi lại để tất cả những người theo dõi đều nhận được cùng một giá trị. Tuy nhiên, do có quá nhiều trường hợp phức tạp nên các phương pháp sao chép khác hiện nay thường được ưa chuộng hơn. Sao chép dựa trên câu lệnh đã được sử dụng trong MySQL trước phiên bản 5.1. Ngày nay nó vẫn đôi khi được sử dụng vì nó khá nhỏ gọn, nhưng theo mặc định, MySQL hiện chuyển sang sao chép dựa trên hàng (sẽ được thảo luận sau) nếu có bất kỳ tính chất không xác định nào trong một câu lệnh. VoltDB sử dụng sao chép dựa trên câu lệnh và đảm bảo an toàn bằng cách yêu cầu các giao dịch phải mang tính xác định \[15\].

**Vận chuyển nhật ký ghi trước (WAL)**

Trong Chương 3, chúng ta đã thảo luận về cách các công cụ lưu trữ thể hiện dữ liệu trên đĩa và chúng ta thấy rằng thông thường mọi thao tác ghi đều được thêm vào nhật ký:

- Trong trường hợp công cụ lưu trữ có cấu trúc nhật ký (xem “SSTables và LSM-Cây” trên trang 76), nhật ký này là nơi lưu trữ chính. Các phân đoạn nhật ký được nén và thu gom rác ở chế độ nền.
- Trong trường hợp cây B (xem “B-Trees” trên trang 79), ghi đè các khối đĩa riêng lẻ, mọi sửa đổi trước tiên được ghi vào nhật ký ghi trước để chỉ mục có thể được khôi phục về trạng thái nhất quán sau sự cố.

Trong cả hai trường hợp, nhật ký là một chuỗi byte chỉ nối thêm chứa tất cả các lần ghi vào cơ sở dữ liệu. Chúng ta có thể sử dụng cùng một nhật ký để xây dựng một bản sao trên một nút khác: bên cạnh việc ghi nhật ký vào đĩa, nút chính còn gửi nó qua mạng tới những người theo dõi nó.

**Leaders and Followers** **|** **159**

Khi người theo dõi xử lý nhật ký này, nó sẽ tạo một bản sao của cấu trúc dữ liệu giống hệt như được tìm thấy trên người dẫn đầu.

Phương pháp sao chép này được sử dụng trong PostgreSQL và Oracle, cùng với các phương pháp khác \[16\]. Nhược điểm chính là nhật ký mô tả dữ liệu ở mức rất thấp: WAL chứa thông tin chi tiết về byte nào đã được thay đổi trong khối đĩa nào. Điều này làm cho việc sao chép được kết hợp chặt chẽ với công cụ lưu trữ. Nếu cơ sở dữ liệu thay đổi định dạng lưu trữ từ phiên bản này sang phiên bản khác thì thông thường không thể chạy các phiên bản khác nhau của phần mềm cơ sở dữ liệu trên người dẫn đầu và người theo dõi. Điều đó có vẻ giống như một chi tiết triển khai nhỏ nhưng nó có thể có tác động lớn đến hoạt động. Nếu giao thức sao chép cho phép người theo dõi sử dụng phiên bản phần mềm mới hơn phiên bản dẫn đầu, bạn có thể thực hiện nâng cấp không có thời gian ngừng hoạt động của phần mềm cơ sở dữ liệu bằng cách trước tiên nâng cấp những người theo dõi, sau đó thực hiện chuyển đổi dự phòng để biến một trong các nút được nâng cấp thành nút dẫn đầu mới. Nếu giao thức sao chép không cho phép phiên bản này không khớp, như trường hợp thường xảy ra với việc vận chuyển WAL, thì những nâng cấp như vậy sẽ cần có thời gian ngừng hoạt động.

**Sao chép nhật ký logic (dựa trên hàng)**

Một cách khác là sử dụng các định dạng nhật ký khác nhau để sao chép và cho công cụ lưu trữ, cho phép tách nhật ký sao chép khỏi phần bên trong của công cụ lưu trữ. Loại nhật ký sao chép này được gọi là *nhật ký logic*, để phân biệt với biểu diễn dữ liệu (*vật lý*) của công cụ lưu trữ.

Nhật ký logic cho cơ sở dữ liệu quan hệ thường là một chuỗi các bản ghi mô tả việc ghi vào các bảng cơ sở dữ liệu ở mức độ chi tiết của một hàng:

- Đối với một hàng được chèn, nhật ký chứa các giá trị mới của tất cả các cột.
- Đối với một hàng đã xóa, nhật ký chứa đủ thông tin để xác định duy nhất hàng đã bị xóa. Thông thường, đây sẽ là khóa chính, nhưng nếu không có khóa chính trên bảng thì các giá trị cũ của tất cả các cột cần phải được ghi lại.
- Đối với hàng được cập nhật, nhật ký chứa đủ thông tin để xác định duy nhất hàng được cập nhật và giá trị mới của tất cả các cột (hoặc ít nhất là giá trị mới của tất cả các cột đã thay đổi).

Một giao dịch sửa đổi một số hàng sẽ tạo ra một số bản ghi nhật ký như vậy, theo sau là một bản ghi cho biết giao dịch đã được thực hiện.  Binlog của MySQL (khi được định cấu hình để sử dụng sao chép theo hàng) sử dụng phương pháp này \[17\].

Vì nhật ký logic được tách rời khỏi phần bên trong của công cụ lưu trữ nên nó có thể được giữ tương thích ngược dễ dàng hơn, cho phép người dẫn đầu và người theo dõi chạy các phiên bản khác nhau của phần mềm cơ sở dữ liệu hoặc thậm chí các công cụ lưu trữ khác nhau. Định dạng nhật ký logic cũng giúp các ứng dụng bên ngoài phân tích cú pháp dễ dàng hơn. Khía cạnh này rất hữu ích nếu bạn muốn gửi nội dung của cơ sở dữ liệu tới một hệ thống bên ngoài, chẳng hạn như hệ thống dữ liệu.

kho để phân tích ngoại tuyến hoặc để xây dựng các chỉ mục và bộ đệm tùy chỉnh \[18\]. Kỹ thuật này được gọi là *thu thập dữ liệu thay đổi* và chúng ta sẽ quay lại kỹ thuật này ở Chương 11.

**Sao chép dựa trên trình kích hoạt** Các phương pháp sao chép được mô tả cho đến nay được hệ thống cơ sở dữ liệu triển khai mà không liên quan đến bất kỳ mã ứng dụng nào.  Trong nhiều trường hợp, đó là điều bạn muốn—nhưng có một số trường hợp cần linh hoạt hơn.  Ví dụ: nếu bạn chỉ muốn sao chép một tập hợp con dữ liệu hoặc muốn sao chép từ loại cơ sở dữ liệu này sang loại cơ sở dữ liệu khác hoặc nếu bạn cần logic giải quyết xung đột (xem “Xử lý xung đột ghi” trên trang 171), thì bạn có thể cần di chuyển bản sao lên lớp ứng dụng.

Một số công cụ, chẳng hạn như Oracle GoldenGate \[19\], có thể cung cấp các thay đổi dữ liệu cho ứng dụng bằng cách đọc nhật ký cơ sở dữ liệu.  Một cách khác là sử dụng các tính năng có sẵn trong nhiều cơ sở dữ liệu quan hệ: *trình kích hoạt* và *thủ tục* *được lưu trữ*. Trình kích hoạt cho phép bạn đăng ký mã ứng dụng tùy chỉnh được thực thi tự động khi xảy ra thay đổi dữ liệu (giao dịch ghi) trong hệ thống cơ sở dữ liệu. Trình kích hoạt có cơ hội ghi lại thay đổi này vào một bảng riêng biệt, từ đó một quy trình bên ngoài có thể đọc được nó. Sau đó, quy trình bên ngoài đó có thể áp dụng bất kỳ logic ứng dụng cần thiết nào và sao chép thay đổi dữ liệu sang hệ thống khác.  Ví dụ: Databus cho Oracle \[20\] và Bucardo cho Postgres \[21\] hoạt động như thế này.

Sao chép dựa trên trình kích hoạt thường có chi phí cao hơn các phương pháp sao chép khác và dễ gặp lỗi và hạn chế hơn so với sao chép tích hợp của cơ sở dữ liệu. Tuy nhiên, nó vẫn có thể hữu ích do tính linh hoạt của nó.

## Các vấn đề về độ trễ sao chép

Khả năng chịu đựng các lỗi nút chỉ là một lý do để muốn nhân rộng.  Như đã đề cập trong phần giới thiệu Phần II, các lý do khác là khả năng mở rộng (xử lý nhiều yêu cầu hơn mức một máy có thể xử lý) và độ trễ (đặt các bản sao gần hơn về mặt địa lý với người dùng).

Sao chép dựa trên chỉ huy yêu cầu tất cả quá trình ghi phải đi qua một nút duy nhất, nhưng các truy vấn chỉ đọc có thể đi tới bất kỳ bản sao nào.  Đối với khối lượng công việc chủ yếu bao gồm các lần đọc và chỉ một tỷ lệ nhỏ ghi (một mẫu phổ biến trên web), có một tùy chọn hấp dẫn: tạo nhiều người theo dõi và phân phối các yêu cầu đọc cho những người theo dõi đó. Điều này loại bỏ tải khỏi người dẫn đầu và cho phép các bản sao lân cận phục vụ các yêu cầu đọc.

Trong kiến trúc *tỷ lệ đọc* này, bạn có thể tăng khả năng phục vụ các yêu cầu chỉ đọc chỉ bằng cách thêm nhiều người theo dõi hơn. Tuy nhiên, cách tiếp cận này chỉ hoạt động trên thực tế với sao chép không đồng bộ—nếu bạn cố gắng sao chép đồng bộ cho tất cả người theo dõi, một lỗi nút hoặc mất mạng sẽ khiến toàn bộ hệ thống bị ảnh hưởng.

**Problems with Replication Lag** **|** **161** không có khả năng viết. Và bạn càng có nhiều nút thì càng có nhiều khả năng một nút sẽ ngừng hoạt động, do đó, cấu hình hoàn toàn đồng bộ sẽ rất không đáng tin cậy.

Thật không may, nếu một ứng dụng đọc từ một người theo dõi *không đồng bộ*, nó có thể thấy thông tin lỗi thời nếu người theo dõi bị tụt lại phía sau. Điều này dẫn đến sự mâu thuẫn rõ ràng trong cơ sở dữ liệu: nếu bạn chạy cùng một truy vấn trên người dẫn đầu và người theo dõi cùng một lúc, bạn có thể nhận được các kết quả khác nhau, vì không phải tất cả các thao tác ghi đều được phản ánh trong người theo dõi. Sự không nhất quán này chỉ là trạng thái tạm thời—nếu bạn ngừng ghi vào cơ sở dữ liệu và đợi một lúc, những người theo dõi cuối cùng sẽ bắt kịp và trở nên nhất quán với người dẫn đầu. Vì lý do đó, hiệu ứng này được gọi là *sự nhất quán cuối cùng* \[22, 23\].iii Thuật ngữ “cuối cùng” có chủ ý mơ hồ: nói chung, không có giới hạn nào về việc một bản sao có thể bị tụt lại phía sau bao xa. Trong hoạt động bình thường, độ trễ giữa việc ghi xảy ra trên phần đầu tiên và được phản ánh trên phần theo sau—*độ trễ* *sao chép*—có thể chỉ là một phần của giây và không đáng chú ý trong thực tế. Tuy nhiên, nếu hệ thống đang hoạt động gần hết công suất hoặc nếu mạng gặp sự cố, độ trễ có thể dễ dàng tăng lên vài giây hoặc thậm chí vài phút.

Khi độ trễ quá lớn, sự không nhất quán mà nó gây ra không chỉ là vấn đề lý thuyết mà còn là vấn đề thực sự đối với các ứng dụng. Trong phần này, chúng tôi sẽ nêu bật ba ví dụ về các vấn đề có thể xảy ra khi có độ trễ sao chép và phác thảo một số phương pháp để giải quyết chúng.

### Đọc bài viết của chính bạn

Nhiều ứng dụng cho phép người dùng gửi một số dữ liệu và sau đó xem những gì họ đã gửi. Đây có thể là một bản ghi trong cơ sở dữ liệu khách hàng hoặc một nhận xét về chuỗi thảo luận hoặc nội dung nào đó tương tự. Khi dữ liệu mới được gửi, nó phải được gửi cho người lãnh đạo, nhưng khi người dùng xem dữ liệu, nó có thể được đọc từ người theo dõi. Điều này đặc biệt thích hợp nếu dữ liệu được xem thường xuyên nhưng chỉ thỉnh thoảng được ghi. Với sao chép không đồng bộ, có một vấn đề, được minh họa trong Hình 5-3: nếu người dùng xem dữ liệu ngay sau khi ghi, dữ liệu mới có thể chưa đến được bản sao. Đối với người dùng, có vẻ như dữ liệu họ gửi đã bị mất nên họ sẽ không hài lòng là điều dễ hiểu.

iii. The term *eventual consistency* was coined by Douglas Terry et al. \[24\], popularized by Werner Vogels \[22\], and became the battle cry of many NoSQL projects. However, not only NoSQL databases are eventually consistent: followers in an asynchronously replicated relational database have the same characteristics.

![Hình](/img/p185-42.jpg)

*Hình 5-3. Người dùng thực hiện viết, sau đó đọc từ bản sao cũ. Để ngăn chặn* *hiện tượng bất thường này, chúng tôi cần tính nhất quán trong từng lần đọc sau* *khi ghi.* Trong tình huống này, chúng ta cần *tính nhất quán đọc sau khi ghi*, còn được gọi là *tính nhất quán đọc-ghi của bạn* \[24\]. Đây là sự đảm bảo rằng nếu người dùng tải lại trang, họ sẽ luôn thấy mọi cập nhật mà họ đã tự gửi. Nó không hứa hẹn gì về những người dùng khác: các cập nhật của người dùng khác có thể không hiển thị cho đến một thời gian sau.  Tuy nhiên, nó trấn an người dùng rằng thông tin đầu vào của họ đã được lưu chính xác. Làm cách nào chúng tôi có thể triển khai tính nhất quán đọc sau khi ghi trong một hệ thống có tính năng sao chép dựa trên chỉ huy? Có nhiều kỹ thuật khác nhau có thể. Để đề cập đến một vài:

- Khi đọc nội dung nào đó mà người dùng có thể đã sửa đổi, hãy đọc nó từ người dẫn đầu; nếu không, hãy đọc nó từ một người theo dõi. Điều này đòi hỏi bạn phải có một số cách để biết liệu điều gì đó có thể đã được sửa đổi mà không cần thực sự truy vấn nó hay không.  Ví dụ: thông tin hồ sơ người dùng trên mạng xã hội thường chỉ có thể được chỉnh sửa bởi chủ sở hữu hồ sơ chứ không phải bất kỳ ai khác. Do đó, một quy tắc đơn giản là: luôn đọc hồ sơ của chính người dùng từ người dẫn đầu và bất kỳ hồ sơ nào của người dùng khác từ người theo dõi.
- Nếu hầu hết mọi thứ trong ứng dụng đều có khả năng được người dùng chỉnh sửa thì cách tiếp cận đó sẽ không hiệu quả vì hầu hết mọi thứ sẽ phải được đọc từ người chỉ huy (phủ nhận lợi ích của việc chia tỷ lệ đọc).  Trong trường hợp đó, các tiêu chí khác có thể được sử dụng để quyết định xem có nên đọc từ người lãnh đạo hay không. Ví dụ: bạn có thể theo dõi thời gian của lần cập nhật cuối cùng và trong một phút sau lần cập nhật cuối cùng, hãy thực hiện tất cả các lần đọc từ người dẫn đầu. Bạn cũng có thể theo dõi độ trễ sao chép của những người theo dõi và ngăn các truy vấn đối với bất kỳ người theo dõi nào chậm hơn người dẫn đầu hơn một phút.
- Máy khách có thể nhớ dấu thời gian của lần ghi gần đây nhất—sau đó hệ thống có thể đảm bảo rằng bản sao phục vụ bất kỳ lần đọc nào cho người dùng đó phản ánh các bản cập nhật ít nhất cho đến dấu thời gian đó. Nếu một bản sao không được cập nhật đầy đủ thì việc đọc có thể được xử lý bởi một bản sao khác hoặc truy vấn có thể đợi cho đến khi bản sao đó được cập nhật.

**Problems with Replication Lag** **|** **163** bắt kịp. Dấu thời gian có thể là *dấu thời gian logic* (thứ gì đó cho biết thứ tự ghi, chẳng hạn như số thứ tự nhật ký) hoặc đồng hồ hệ thống thực tế (trong trường hợp đồng bộ hóa đồng hồ trở nên quan trọng; xem “Đồng hồ không đáng tin cậy” trên trang 287).

- Nếu bản sao của bạn được phân phối trên nhiều trung tâm dữ liệu (vì khoảng cách địa lý với người dùng hoặc vì tính khả dụng), thì sẽ phức tạp hơn. Bất kỳ yêu cầu nào cần được người lãnh đạo phục vụ đều phải được định tuyến đến trung tâm dữ liệu chứa người lãnh đạo.

Một sự phức tạp khác phát sinh khi cùng một người dùng truy cập dịch vụ của bạn từ nhiều thiết bị, ví dụ như trình duyệt web trên máy tính để bàn và ứng dụng di động. Trong trường hợp này, bạn có thể muốn cung cấp tính nhất quán đọc sau khi ghi trên *thiết bị chéo*: nếu người dùng nhập một số thông tin trên một thiết bị và sau đó xem thông tin đó trên một thiết bị khác, họ sẽ thấy thông tin họ vừa nhập.

Trong trường hợp này, có một số vấn đề bổ sung cần xem xét:

- Các phương pháp yêu cầu ghi nhớ dấu thời gian của lần cập nhật gần đây nhất của người dùng trở nên khó khăn hơn vì mã chạy trên một thiết bị không biết những cập nhật nào đã xảy ra trên thiết bị kia. Siêu dữ liệu này sẽ cần phải được tập trung.
- Nếu bản sao của bạn được phân phối trên các trung tâm dữ liệu khác nhau thì không có gì đảm bảo rằng các kết nối từ các thiết bị khác nhau sẽ được định tuyến đến cùng một trung tâm dữ liệu. (Ví dụ: nếu máy tính để bàn của người dùng sử dụng kết nối băng thông rộng tại nhà và thiết bị di động của họ sử dụng mạng dữ liệu di động thì các tuyến mạng của thiết bị có thể hoàn toàn khác nhau.) Nếu cách tiếp cận của bạn yêu cầu đọc từ người dẫn đầu, trước tiên bạn có thể cần định tuyến các yêu cầu từ tất cả các thiết bị của người dùng đến cùng một trung tâm dữ liệu.

## Đọc đơn điệu

Ví dụ thứ hai của chúng tôi về điều bất thường có thể xảy ra khi đọc từ những người theo dõi không đồng bộ là người dùng có thể thấy mọi thứ *di chuyển ngược thời gian*.

Điều này có thể xảy ra nếu người dùng thực hiện nhiều lần đọc từ các bản sao khác nhau.  Ví dụ: Hình 5-4 cho thấy người dùng 2345 thực hiện cùng một truy vấn hai lần, đầu tiên là với người theo dõi có độ trễ nhỏ, sau đó đến người theo dõi có độ trễ lớn hơn.  (Kịch bản này rất có thể xảy ra nếu người dùng làm mới một trang web và mỗi yêu cầu được chuyển đến một máy chủ ngẫu nhiên.) Truy vấn đầu tiên trả về một nhận xét được người dùng 1234 thêm gần đây, nhưng truy vấn thứ hai không trả về bất cứ điều gì vì người theo dõi chậm trễ vẫn chưa nhận được nội dung đó. Trên thực tế, truy vấn thứ hai đang quan sát hệ thống tại một thời điểm sớm hơn truy vấn đầu tiên.  Điều này sẽ không tệ lắm nếu truy vấn đầu tiên không trả về bất cứ thứ gì, bởi vì người dùng 2345 có thể sẽ không biết rằng người dùng 1234 gần đây đã thêm com- tâm trí. Tuy nhiên, người dùng 2345 sẽ rất khó hiểu nếu lần đầu tiên họ thấy bình luận của người dùng 1234 xuất hiện và sau đó lại thấy nó biến mất.

![Hình](/img/p187-43.jpg)

*Hình 5-4. Đầu tiên người dùng đọc từ một bản sao mới, sau đó đọc từ một bản sao cũ. Thời* *gian dường như đang quay ngược lại. Để ngăn chặn sự bất thường này, chúng ta cần đọc đơn* *điệu.*

*Đọc đơn điệu* \[23\] là sự đảm bảo rằng loại bất thường này không xảy ra. Đó là một sự đảm bảo ít hơn sự nhất quán mạnh mẽ, nhưng là một sự đảm bảo mạnh mẽ hơn sự nhất quán cuối cùng. Khi bạn đọc dữ liệu, bạn có thể thấy một giá trị cũ; đọc đơn điệu chỉ có nghĩa là nếu một người dùng thực hiện nhiều lần đọc theo trình tự, họ sẽ không thấy thời gian quay ngược— tức là họ sẽ không đọc dữ liệu cũ hơn sau khi đã đọc dữ liệu mới hơn trước đó. Một cách để đạt được các lần đọc đơn điệu là đảm bảo rằng mỗi người dùng luôn thực hiện các lần đọc của họ từ cùng một bản sao (những người dùng khác nhau có thể đọc từ các bản sao khác nhau). Ví dụ: bản sao có thể được chọn dựa trên hàm băm của ID người dùng, thay vì ngẫu nhiên. Tuy nhiên, nếu bản sao đó không thành công, các truy vấn của người dùng sẽ cần được định tuyến lại đến một bản sao khác.

### Số lần đọc tiền tố nhất quán

Ví dụ thứ ba của chúng tôi về sự bất thường của độ trễ sao chép liên quan đến việc vi phạm quan hệ nhân quả. Hãy tưởng tượng đoạn hội thoại ngắn sau đây giữa ông Poons và bà Cake: *Ông. Poons* Bà có thể nhìn thấy tương lai bao xa, bà Cake?

*Bà. Bánh* Thông thường khoảng mười giây, ông Poons.

**Problems with Replication Lag** **|** **165**

Giữa hai câu đó có mối quan hệ nhân quả: Bà Cake nghe câu hỏi của ông Poons và trả lời.

Bây giờ, hãy tưởng tượng người thứ ba đang nghe cuộc trò chuyện này thông qua những người theo dõi. Những điều bà Cake nói đi qua một người theo dõi có độ trễ nhỏ, nhưng những điều ông Poons nói có độ trễ sao chép dài hơn (xem Hình 5-5). Người quan sát này sẽ nghe thấy những điều sau đây:

*Bà. Bánh* Thông thường khoảng mười giây, ông Poons.

*Ông. Poons* Bà có thể nhìn thấy tương lai bao xa, bà Cake?

Đối với người quan sát, có vẻ như bà Cake đang trả lời câu hỏi trước khi ông Poons kịp hỏi. Những năng lực tâm linh như vậy thật ấn tượng nhưng cũng rất khó hiểu \[25\].

![Hình](/img/p188-44.jpg)

*Hình 5-5. Nếu một số phân vùng được sao chép chậm hơn những phân vùng khác,* *người quan sát có thể thấy câu trả lời trước khi họ nhìn thấy câu hỏi.*

Việc ngăn chặn loại bất thường này đòi hỏi một loại bảo đảm khác: *đọc tiền tố nhất* *quán* \[23\]. Sự đảm bảo này nói rằng nếu một chuỗi các lần ghi diễn ra theo một thứ tự nhất định thì bất kỳ ai đọc những lần ghi đó sẽ thấy chúng xuất hiện theo cùng một thứ tự. Đây là một vấn đề cụ thể trong cơ sở dữ liệu được phân vùng (phân mảnh), mà chúng ta sẽ thảo luận trong Chương 6. Nếu cơ sở dữ liệu luôn áp dụng ghi theo cùng một thứ tự, thì các lần đọc luôn thấy tiền tố nhất quán, vì vậy sự bất thường này không thể xảy ra.  Tuy nhiên, ở nhiều nơi phân phối cơ sở dữ liệu, các phân vùng khác nhau hoạt động độc lập, do đó không có thứ tự ghi chung: khi người dùng đọc từ cơ sở dữ liệu, họ có thể thấy một số phần của cơ sở dữ liệu ở trạng thái cũ hơn và một số ở trạng thái mới hơn.

Một giải pháp là đảm bảo rằng mọi hoạt động ghi có liên quan nhân quả với nhau đều được ghi vào cùng một phân vùng—nhưng trong một số ứng dụng thì việc đó không thể thực hiện hiệu quả. Ngoài ra còn có các thuật toán theo dõi rõ ràng sự phụ thuộc nhân quả, một chủ đề mà chúng ta sẽ quay lại trong “Mối quan hệ “xảy ra trước” và sự tương tranh” ở trang 186.

### Giải pháp cho độ trễ nhân rộng

Khi làm việc với một hệ thống nhất quán, điều đáng suy nghĩ là ứng dụng sẽ hoạt động như thế nào nếu độ trễ sao chép tăng lên vài phút hoặc thậm chí vài giờ. Nếu câu trả lời là “không vấn đề gì” thì thật tuyệt. Tuy nhiên, nếu kết quả là trải nghiệm không tốt cho người dùng thì điều quan trọng là phải thiết kế hệ thống để cung cấp sự đảm bảo mạnh mẽ hơn, chẳng hạn như đọc sau khi ghi. Giả vờ rằng bản sao là đồng bộ trong khi thực tế nó không đồng bộ là công thức dẫn đến các vấn đề về sau.

Như đã thảo luận trước đó, có nhiều cách mà ứng dụng có thể cung cấp sự đảm bảo mạnh mẽ hơn cơ sở dữ liệu cơ bản—ví dụ: bằng cách thực hiện một số loại đọc nhất định trên đường dẫn đầu.  Tuy nhiên, việc giải quyết những vấn đề này trong mã ứng dụng rất phức tạp và dễ mắc sai lầm.

Sẽ tốt hơn nếu các nhà phát triển ứng dụng không phải lo lắng về các vấn đề sao chép tinh vi và có thể tin tưởng cơ sở dữ liệu của họ sẽ “làm điều đúng đắn”.  Đây là lý do tại sao *giao dịch* tồn tại: chúng là cách để cơ sở dữ liệu cung cấp sự đảm bảo mạnh mẽ hơn để ứng dụng có thể đơn giản hơn.

Giao dịch một nút đã tồn tại từ lâu. Tuy nhiên, trong quá trình chuyển sang cơ sở dữ liệu phân tán (được sao chép và phân vùng), nhiều hệ thống đã từ bỏ chúng, cho rằng các giao dịch quá tốn kém về mặt hiệu suất và tính sẵn sàng, đồng thời khẳng định rằng tính nhất quán cuối cùng là không thể tránh khỏi trong một hệ thống có thể mở rộng.  Tuyên bố đó có phần đúng, nhưng nó quá đơn giản và chúng ta sẽ phát triển một quan điểm sâu sắc hơn trong suốt phần còn lại của cuốn sách này. Chúng ta sẽ quay lại chủ đề giao dịch trong Chương 7 và 9, đồng thời chúng ta sẽ thảo luận về một số cơ chế thay thế trong Phần III.

**Problems with Replication Lag** **|** **167**

## Sao chép nhiều thủ lĩnh

Cho đến nay trong chương này chúng ta chỉ xem xét các kiến trúc sao chép sử dụng một đường dẫn duy nhất. Mặc dù đó là một cách tiếp cận phổ biến nhưng vẫn có những lựa chọn thay thế thú vị. Sao chép dựa trên đường dẫn đầu có một nhược điểm lớn: chỉ có một đường dẫn đầu và tất cả quá trình ghi đều phải thông qua nó.iv Nếu bạn không thể kết nối với đường dẫn đầu vì bất kỳ lý do gì, chẳng hạn như do gián đoạn mạng giữa bạn và đường dẫn đầu, bạn không thể ghi vào cơ sở dữ liệu.

Một phần mở rộng tự nhiên của mô hình sao chép dựa trên chỉ huy là cho phép nhiều nút chấp nhận ghi. Việc sao chép vẫn diễn ra theo cách tương tự: mỗi nút xử lý việc ghi phải chuyển tiếp thay đổi dữ liệu đó tới tất cả các nút khác.  Chúng tôi gọi đây là cấu hình*nhiều* *người lãnh đạo* (còn được gọi là *master–master* hoặc *sao chép hoạt động/hoạt động*). Trong thiết lập này, mỗi nhà lãnh đạo đồng thời đóng vai trò là người theo sau các nhà lãnh đạo khác.

**Các trường hợp sử dụng để nhân rộng nhiều thủ lĩnh** Việc sử dụng thiết lập nhiều người lãnh đạo trong một trung tâm dữ liệu duy nhất hiếm khi có ý nghĩa vì lợi ích hiếm khi lớn hơn độ phức tạp gia tăng.  Tuy nhiên, có một số trường hợp cấu hình này là hợp lý.

**Hoạt động đa trung tâm dữ liệu** Hãy tưởng tượng bạn có một cơ sở dữ liệu với các bản sao ở một số trung tâm dữ liệu khác nhau (có lẽ để bạn có thể chịu đựng được lỗi của toàn bộ trung tâm dữ liệu hoặc có lẽ để gần gũi hơn với người dùng của bạn). Với thiết lập sao chép dựa trên đơn vị chỉ huy thông thường, đơn vị chỉ huy phải ở *một* trong số các trung tâm dữ liệu và tất cả hoạt động ghi phải đi qua trung tâm dữ liệu đó. Trong cấu hình nhiều người lãnh đạo, bạn có thể có một người lãnh đạo trong *mỗi* trung tâm dữ liệu. Hình 5-6 cho thấy kiến trúc này trông như thế nào. Trong mỗi trung tâm dữ liệu, bản sao người dẫn đầu-người theo dõi thường xuyên được sử dụng;  giữa các trung tâm dữ liệu, người lãnh đạo của mỗi trung tâm dữ liệu sẽ sao chép các thay đổi của nó đối với người lãnh đạo trong các trung tâm dữ liệu khác.

iv. If the database is partitioned (see Chapter 6), each partition has one leader. Different partitions may have their leaders on different nodes, but each partition must nevertheless have one leader node.

![Hình](/img/p191-45.jpg)

*Hình 5-6. Sao chép nhiều nhà lãnh đạo trên nhiều trung tâm dữ liệu.*

Hãy so sánh giá trị của cấu hình một người lãnh đạo và nhiều người lãnh đạo trong quá trình triển khai nhiều trung tâm dữ liệu:

*Hiệu suất* Trong cấu hình một người lãnh đạo, mọi thao tác ghi đều phải qua internet đến trung tâm dữ liệu có người lãnh đạo. Điều này có thể làm tăng độ trễ đáng kể khi ghi và có thể đi ngược lại mục đích ban đầu là có nhiều trung tâm dữ liệu.  Trong cấu hình nhiều nhà lãnh đạo, mọi thao tác ghi có thể được xử lý trong trung tâm dữ liệu cục bộ và được sao chép không đồng bộ sang các trung tâm dữ liệu khác. Do đó, độ trễ của mạng liên trung tâm dữ liệu bị ẩn khỏi người dùng, điều đó có nghĩa là hiệu suất được cảm nhận có thể tốt hơn.

*Khả năng chịu sự cố ngừng hoạt động của trung tâm dữ liệu* Trong cấu hình một người lãnh đạo, nếu trung tâm dữ liệu có người dẫn đầu bị lỗi, quá trình chuyển đổi dự phòng có thể thăng cấp người theo dõi ở một trung tâm dữ liệu khác lên làm người dẫn đầu. Trong cấu hình nhiều nhà lãnh đạo, mỗi trung tâm dữ liệu có thể tiếp tục hoạt động độc lập với các trung tâm khác và quá trình sao chép sẽ bắt kịp khi trung tâm dữ liệu bị lỗi hoạt động trở lại.

*Khả năng chịu đựng sự cố mạng* Lưu lượng truy cập giữa các trung tâm dữ liệu thường đi qua mạng internet công cộng, mạng này có thể kém tin cậy hơn mạng cục bộ trong trung tâm dữ liệu. Cấu hình một người lãnh đạo rất nhạy cảm với các vấn đề trong liên kết giữa các trung tâm dữ liệu này, vì việc ghi được thực hiện đồng bộ trên liên kết này. Cấu hình nhiều nhà lãnh đạo với bản sao không đồng bộ thường có thể xử lý các sự cố mạng tốt hơn: sự gián đoạn mạng tạm thời không ngăn cản quá trình ghi được xử lý.

**Multi-Leader Replication** **|** **169**

Một số cơ sở dữ liệu hỗ trợ cấu hình nhiều nhà lãnh đạo theo mặc định, nhưng nó cũng thường được triển khai bằng các công cụ bên ngoài, chẳng hạn như Tungsten Replicator cho MySQL \[26\], BDR cho PostgreSQL \[27\] và GoldenGate cho Oracle \[19\]. Mặc dù sao chép đa lãnh đạo có những ưu điểm nhưng nó cũng có nhược điểm lớn: cùng một dữ liệu có thể được sửa đổi đồng thời ở hai trung tâm dữ liệu khác nhau và những xung đột ghi đó phải được giải quyết (được biểu thị là “giải quyết xung đột” trong Hình 5-6). Chúng ta sẽ thảo luận vấn đề này trong phần “Xử lý xung đột ghi” ở trang 171. Vì sao chép nhiều chỉ huy là một tính năng được trang bị thêm phần nào trong nhiều cơ sở dữ liệu nên thường có những cạm bẫy cấu hình tinh vi và các tương tác đáng ngạc nhiên với các tính năng cơ sở dữ liệu khác. Ví dụ: các khóa tự động tăng, trình kích hoạt và các ràng buộc toàn vẹn có thể gặp vấn đề. Vì lý do này, việc nhân rộng nhiều nhà lãnh đạo thường được coi là lãnh thổ nguy hiểm cần tránh nếu có thể \[28\].

**Khách hàng hoạt động ngoại tuyến** Một tình huống khác trong đó việc sao chép nhiều nhà lãnh đạo là phù hợp là nếu bạn có một ứng dụng cần tiếp tục hoạt động trong khi nó bị ngắt kết nối Internet.

Ví dụ: hãy xem xét các ứng dụng lịch trên điện thoại di động, máy tính xách tay và các thiết bị khác của bạn.  Bạn cần có khả năng xem các cuộc họp của mình (thực hiện yêu cầu đọc) và tham gia các cuộc họp mới (thực hiện yêu cầu ghi) bất kỳ lúc nào, bất kể thiết bị của bạn hiện có kết nối internet hay không. Nếu bạn thực hiện bất kỳ thay đổi nào khi ngoại tuyến, chúng cần được đồng bộ hóa với máy chủ và các thiết bị khác của bạn khi thiết bị trực tuyến lần tiếp theo.

Trong trường hợp này, mọi thiết bị đều có cơ sở dữ liệu cục bộ đóng vai trò là người dẫn đầu (chấp nhận yêu cầu ghi) và có một quy trình sao chép (đồng bộ) nhiều người lãnh đạo không đồng bộ giữa các bản sao lịch trên tất cả các thiết bị của bạn. Độ trễ sao chép có thể là hàng giờ hoặc thậm chí vài ngày, tùy thuộc vào thời điểm bạn có quyền truy cập Internet. Từ quan điểm kiến trúc, thiết lập này về cơ bản giống như việc sao chép nhiều lãnh đạo giữa các trung tâm dữ liệu, ở mức cực đoan: mỗi thiết bị là một “trung tâm dữ liệu” và kết nối mạng giữa chúng cực kỳ không đáng tin cậy.  Như lịch sử phong phú của việc triển khai đồng bộ hóa lịch bị lỗi đã chứng minh, việc sao chép nhiều nhà lãnh đạo là một điều khó thực hiện đúng.

Có những công cụ nhằm mục đích làm cho kiểu cấu hình nhiều người lãnh đạo này trở nên dễ dàng hơn. Ví dụ: CouchDB được thiết kế cho chế độ hoạt động này \[29\].

### Cộng tác chỉnh sửa

*Ứng dụng chỉnh sửa cộng tác theo thời gian thực* cho phép nhiều người chỉnh sửa tài liệu cùng một lúc.  Ví dụ: Etherpad \[30\] và Google Docs \[31\] cho phép nhiều người đồng thời chỉnh sửa một tài liệu văn bản hoặc bảng tính (thuật toán được thảo luận ngắn gọn trong “Giải quyết xung đột tự động” trên trang 174).

Chúng tôi thường không coi việc chỉnh sửa cộng tác là một vấn đề sao chép cơ sở dữ liệu, nhưng nó có nhiều điểm chung với trường hợp sử dụng chỉnh sửa ngoại tuyến đã đề cập trước đó. Khi một người dùng chỉnh sửa tài liệu, các thay đổi sẽ được áp dụng ngay lập tức cho bản sao cục bộ của họ (trạng thái của tài liệu trong trình duyệt web hoặc ứng dụng khách của họ) và được sao chép không đồng bộ tới máy chủ và bất kỳ người dùng nào khác đang chỉnh sửa cùng một tài liệu. Nếu bạn muốn đảm bảo rằng sẽ không có xung đột chỉnh sửa, ứng dụng phải có khóa tài liệu trước khi người dùng có thể chỉnh sửa nó. Nếu người dùng khác muốn chỉnh sửa cùng một tài liệu, trước tiên họ phải đợi cho đến khi người dùng đầu tiên thực hiện các thay đổi của họ và giải phóng khóa. Mô hình cộng tác này tương đương với việc sao chép một nhà lãnh đạo với các giao dịch trên nhà lãnh đạo.

Tuy nhiên, để cộng tác nhanh hơn, bạn có thể muốn đơn vị thay đổi rất nhỏ (ví dụ: một lần nhấn phím) và tránh bị khóa. Cách tiếp cận này cho phép nhiều người dùng chỉnh sửa đồng thời, nhưng nó cũng mang đến tất cả những thách thức của việc nhân rộng nhiều nhà lãnh đạo, bao gồm cả việc yêu cầu giải quyết xung đột \[32\].

## Xử lý xung đột ghi

Vấn đề lớn nhất với việc sao chép nhiều nhà lãnh đạo là có thể xảy ra xung đột ghi, điều đó có nghĩa là cần phải giải quyết xung đột.

Ví dụ, hãy xem xét một trang wiki đang được chỉnh sửa đồng thời bởi hai người dùng, như trong Hình 5-7.  Người dùng 1 thay đổi tiêu đề của trang từ A thành B và người dùng 2 thay đổi tiêu đề từ A thành C cùng một lúc.  Mỗi thay đổi của người dùng được áp dụng thành công cho lãnh đạo địa phương của họ. Tuy nhiên, khi các thay đổi được sao chép không đồng bộ, xung đột sẽ được phát hiện \[33\]. Vấn đề này không xảy ra trong cơ sở dữ liệu một người lãnh đạo.

![Hình](/img/p193-46.jpg)

*Hình 5-7. Xung đột ghi xảy ra do hai người đứng đầu cùng cập nhật cùng một* *bản ghi.*

**Multi-Leader Replication** **|** **171**

### Phát hiện xung đột đồng bộ và không đồng bộ

Trong cơ sở dữ liệu một người lãnh đạo, người viết thứ hai sẽ chặn và đợi lần ghi đầu tiên hoàn thành hoặc hủy bỏ giao dịch ghi thứ hai, buộc người dùng phải thử ghi lại. Mặt khác, trong thiết lập nhiều người lãnh đạo, cả hai lần ghi đều thành công và xung đột chỉ được phát hiện không đồng bộ tại một số thời điểm sau đó. Khi đó có thể đã quá muộn để yêu cầu người dùng giải quyết xung đột.

Về nguyên tắc, bạn có thể thực hiện đồng bộ hóa việc phát hiện xung đột—tức là đợi quá trình ghi được sao chép sang tất cả các bản sao trước khi thông báo cho người dùng rằng quá trình ghi đã thành công. Tuy nhiên, bằng cách đó, bạn sẽ mất đi lợi thế chính của việc sao chép nhiều đầu: cho phép mỗi bản sao chấp nhận việc ghi một cách độc lập. Nếu bạn muốn phát hiện xung đột đồng bộ, bạn cũng có thể chỉ cần sử dụng bản sao chỉ huy đơn. **Tránh xung đột** Chiến lược đơn giản nhất để giải quyết xung đột là tránh chúng: nếu ứng dụng có thể đảm bảo rằng tất cả việc ghi cho một bản ghi cụ thể đều được thực hiện bởi cùng một người chỉ huy thì xung đột sẽ không thể xảy ra.  Do nhiều triển khai của bản sao đa lãnh đạo xử lý xung đột khá kém nên tránh xung đột là cách tiếp cận thường được khuyến nghị \[34\]. Ví dụ: trong một ứng dụng mà người dùng có thể chỉnh sửa dữ liệu của riêng họ, bạn có thể đảm bảo rằng các yêu cầu từ một người dùng cụ thể luôn được định tuyến đến cùng một trung tâm dữ liệu và sử dụng đường dẫn đầu trong trung tâm dữ liệu đó để đọc và ghi. Những người dùng khác nhau có thể có các trung tâm dữ liệu “gia đình” khác nhau (có thể được chọn dựa trên khoảng cách địa lý với người dùng), nhưng theo quan điểm của bất kỳ người dùng nào thì cấu hình về cơ bản là một người dẫn đầu.

Tuy nhiên, đôi khi bạn có thể muốn thay đổi người dẫn đầu được chỉ định cho một bản ghi— có thể do một trung tâm dữ liệu bị lỗi và bạn cần định tuyến lại lưu lượng truy cập đến một trung tâm dữ liệu khác hoặc có thể do người dùng đã chuyển đến một vị trí khác và hiện ở gần một trung tâm dữ liệu khác hơn. Trong tình huống này, việc tránh xung đột bị phá vỡ và bạn phải đối mặt với khả năng đồng thời viết về các nhà lãnh đạo khác nhau.

### Hội tụ về một trạng thái nhất quán

Cơ sở dữ liệu một người lãnh đạo áp dụng việc ghi theo thứ tự tuần tự: nếu có một số cập nhật cho cùng một trường, lần ghi cuối cùng sẽ xác định giá trị cuối cùng của trường. Trong cấu hình nhiều nhà lãnh đạo, không có thứ tự ghi được xác định, vì vậy không rõ giá trị cuối cùng sẽ là gì. Trong Hình 5-7, ở đầu 1, tiêu đề đầu tiên được cập nhật thành B rồi đến C; ở vị trí dẫn đầu 2, đầu tiên nó được cập nhật lên C rồi đến B. Không có thứ tự nào “đúng” hơn thứ tự nào.

Nếu mỗi bản sao chỉ áp dụng thao tác ghi theo thứ tự ghi thì cơ sở dữ liệu sẽ ở trạng thái không nhất quán: giá trị cuối cùng sẽ là C ở vị trí dẫn đầu 1 và B ở vị trí dẫn đầu

2. Điều đó không thể chấp nhận được—mọi sơ đồ sao chép phải đảm bảo rằng dữ liệu cuối cùng giống nhau ở tất cả các bản sao. Vì vậy, cơ sở dữ liệu phải giải quyết xung đột theo cách *cách hội tụ*, có nghĩa là tất cả các bản sao phải đạt đến cùng một giá trị cuối cùng khi tất cả các thay đổi đã được sao chép.

Có nhiều cách khác nhau để đạt được giải pháp xung đột hội tụ:

- Cung cấp cho mỗi lần viết một ID duy nhất (ví dụ: dấu thời gian, số ngẫu nhiên dài, UUID hoặc hàm băm của khóa và giá trị), chọn lần viết có ID cao nhất làm *người chiến thắng* và loại bỏ lần viết còn lại. Nếu sử dụng dấu thời gian, kỹ thuật này được gọi là  *lần ghi cuối cùng* (LWW).  Mặc dù cách tiếp cận này phổ biến nhưng nó rất dễ bị mất dữ liệu \[35\].  Chúng ta sẽ thảo luận về LWW chi tiết hơn ở cuối chương này (“Phát hiện các thao tác ghi đồng thời” trên trang 184).
- Cung cấp cho mỗi bản sao một ID duy nhất và cho phép các lần ghi bắt nguồn từ bản sao được đánh số cao hơn luôn được ưu tiên hơn các lần ghi bắt nguồn từ bản sao được đánh số thấp hơn. Cách tiếp cận này cũng ngụ ý mất dữ liệu.
- Bằng cách nào đó hợp nhất các giá trị lại với nhau—ví dụ: sắp xếp chúng theo thứ tự bảng chữ cái và sau đó ghép chúng lại (trong Hình 5-7, tiêu đề được hợp nhất có thể giống như “B/C”).
- Ghi lại xung đột trong cấu trúc dữ liệu rõ ràng để lưu giữ tất cả thông tin và viết mã ứng dụng để giải quyết xung đột sau đó (có thể bằng cách nhắc người dùng).

**Logic giải quyết xung đột tùy chỉnh** Vì cách thích hợp nhất để giải quyết xung đột có thể phụ thuộc vào ứng dụng, nên hầu hết các công cụ sao chép đa chỉ huy đều cho phép bạn viết logic giải quyết xung đột bằng mã ứng dụng. Mã đó có thể được thực thi khi ghi hoặc đọc:

*Khi viết* Ngay khi hệ thống cơ sở dữ liệu phát hiện xung đột trong nhật ký của các thay đổi được sao chép, nó sẽ gọi trình xử lý xung đột. Ví dụ: Bucardo cho phép bạn viết một đoạn Perl cho mục đích này. Trình xử lý này thường không thể nhắc người dùng—nó chạy trong một tiến trình nền và phải thực thi nhanh chóng.

*Đang đọc* Khi phát hiện xung đột, tất cả các lần ghi xung đột sẽ được lưu trữ.  Lần tiếp theo dữ liệu được đọc, nhiều phiên bản dữ liệu này sẽ được trả về ứng dụng. Ứng dụng có thể nhắc người dùng hoặc tự động giải quyết xung đột và ghi kết quả trở lại cơ sở dữ liệu. Ví dụ, CouchDB hoạt động theo cách này.

Lưu ý rằng giải quyết xung đột thường áp dụng ở cấp độ một hàng hoặc tài liệu riêng lẻ chứ không phải cho toàn bộ giao dịch \[36\]. Do đó, nếu bạn có một giao dịch thực hiện một số lần ghi khác nhau (xem Chương 7), mỗi lần ghi vẫn được xem xét riêng biệt nhằm mục đích giải quyết xung đột.

**Multi-Leader Replication** **|** **173**

### Giải quyết xung đột tự động

Các quy tắc giải quyết xung đột có thể nhanh chóng trở nên phức tạp và mã tùy chỉnh có thể dễ bị lỗi. Amazon là một ví dụ thường được trích dẫn về những tác động đáng ngạc nhiên do trình xử lý giải quyết xung đột: đôi khi, logic giải quyết xung đột trên giỏ hàng sẽ giữ nguyên các mặt hàng được thêm vào giỏ hàng chứ không phải các mặt hàng đã bị xóa khỏi giỏ hàng. Vì vậy, khách hàng đôi khi sẽ thấy các mặt hàng xuất hiện trở lại trong giỏ hàng của mình mặc dù trước đó chúng đã bị xóa \[37\]. Đã có một số nghiên cứu thú vị về việc tự động giải quyết xung đột do sửa đổi dữ liệu đồng thời gây ra. Một số dòng nghiên cứu đáng được đề cập:

- *Các kiểu dữ liệu được sao chép không xung đột* (CRDT) \[32, 38\] là một họ cấu trúc dữ liệu cho các tập hợp, bản đồ, danh sách theo thứ tự, bộ đếm, v.v. có thể được nhiều người dùng chỉnh sửa đồng thời và tự động giải quyết xung đột theo những cách hợp lý. Một số CRDT đã được triển khai trong Riak 2.0 \[39, 40\].
- *Cấu trúc dữ liệu liên tục có thể hợp nhất* \[41\] theo dõi lịch sử một cách rõ ràng, tương tự như hệ thống kiểm soát phiên bản Git và sử dụng chức năng hợp nhất ba chiều (trong khi CRDT sử dụng hợp nhất hai chiều).
- *Chuyển đổi hoạt động* \[42\] là thuật toán giải quyết xung đột đằng sau các ứng dụng chỉnh sửa cộng tác như Etherpad \[30\] và Google Docs \[31\].  Nó được thiết kế đặc biệt để chỉnh sửa đồng thời một danh sách các mục có thứ tự, chẳng hạn như danh sách các ký tự tạo thành tài liệu văn bản.

Việc triển khai các thuật toán này trong cơ sở dữ liệu vẫn còn non trẻ, nhưng có khả năng chúng sẽ được tích hợp vào nhiều hệ thống dữ liệu được nhân rộng hơn trong tương lai.  Giải quyết xung đột tự động có thể giúp việc đồng bộ hóa dữ liệu nhiều nhà lãnh đạo trở nên đơn giản hơn nhiều đối với các ứng dụng.

### Xung đột là gì?

Một số loại xung đột là hiển nhiên. Trong ví dụ ở Hình 5-7, hai lần ghi đồng thời sửa đổi cùng một trường trong cùng một bản ghi, đặt nó thành hai giá trị khác nhau. Có rất ít nghi ngờ rằng đây là một cuộc xung đột.

Các loại xung đột khác có thể khó phát hiện hơn. Ví dụ: hãy xem xét một hệ thống đặt phòng họp: nó theo dõi phòng nào được đặt bởi nhóm người nào vào thời điểm nào. Ứng dụng này cần đảm bảo rằng mỗi phòng chỉ được đặt bởi một nhóm người tại một thời điểm (tức là không được có bất kỳ lượt đặt phòng trùng lặp nào cho cùng một phòng). Trong trường hợp này, xung đột có thể phát sinh nếu hai lượt đặt phòng khác nhau được tạo cho cùng một phòng cùng lúc. Ngay cả khi ứng dụng kiểm tra tính khả dụng trước cho phép người dùng thực hiện đặt chỗ, có thể xảy ra xung đột nếu hai lượt đặt chỗ được thực hiện trên hai người đứng đầu khác nhau.

Không có câu trả lời sẵn có nhanh chóng, nhưng trong các chương tiếp theo, chúng ta sẽ vạch ra con đường để hiểu rõ vấn đề này. Chúng ta sẽ xem thêm một số ví dụ về xung đột trong Chương 7 và trong Chương 12, chúng ta sẽ thảo luận về các phương pháp có thể mở rộng để phát hiện và giải quyết xung đột trong một hệ thống được nhân rộng.

### Cấu trúc liên kết sao chép đa lãnh đạo

*Cấu trúc liên kết sao chép* mô tả các đường dẫn truyền thông dọc theo đó quá trình ghi được truyền từ nút này sang nút khác.  Nếu bạn có hai đường dẫn đầu, như trong Hình 5-7, thì chỉ có một cấu trúc liên kết hợp lý: đường dẫn đầu 1 phải gửi tất cả các bài viết của nó cho đường dẫn 2 và ngược lại. Với nhiều hơn hai nhà lãnh đạo, có thể có nhiều cấu trúc liên kết khác nhau. Một số ví dụ được minh họa trong Hình 5-8.

![Hình](/img/p197-47.jpg)

*Hình 5-8. Ba cấu trúc liên kết ví dụ trong đó có thể thiết lập sao chép nhiều nhà lãnh đạo.*

Cấu trúc liên kết tổng quát nhất là *tất cả đến tất cả* (Hình 5-8 \[c\]), trong đó mỗi nhà lãnh đạo gửi bài viết của mình cho mọi nhà lãnh đạo khác.  Tuy nhiên, các cấu trúc liên kết hạn chế hơn cũng được sử dụng: ví dụ: MySQL theo mặc định chỉ hỗ trợ cấu trúc liên kết vòng tròn  \[34\], trong đó mỗi nút nhận các thao tác ghi từ một nút và chuyển tiếp các thao tác ghi đó (cộng với bất kỳ thao tác ghi nào của chính nó) sang một nút khác. Một cấu trúc liên kết phổ biến khác có hình dạng *ngôi sao*:v một nút gốc được chỉ định sẽ chuyển tiếp ghi vào tất cả các nút khác. Cấu trúc liên kết sao có thể được khái quát hóa thành một cây. Trong cấu trúc liên kết hình tròn và hình sao, một thao tác ghi có thể cần phải đi qua một số nút trước khi đến được tất cả các bản sao.  Do đó, các nút cần chuyển tiếp những thay đổi dữ liệu mà chúng nhận được từ các nút khác. Để ngăn chặn các vòng lặp sao chép vô hạn, mỗi nút được cấp một mã định danh duy nhất và trong nhật ký sao chép, mỗi lần ghi được gắn thẻ với mã định danh của tất cả các nút mà nó đã đi qua \[43\]. Khi một nút nhận được một thay đổi dữ liệu được gắn thẻ

v. Not to be confused with a *star schema* (see “Stars and Snowflakes: Schemas for Analytics” on page 93), which describes the structure of a data model, not the communication topology between nodes.

**Multi-Leader Replication** **|** **175** với mã định danh riêng của nó, sự thay đổi dữ liệu đó sẽ bị bỏ qua vì nút biết rằng nó đã được xử lý.

Một vấn đề với cấu trúc liên kết hình tròn và hình sao là nếu chỉ một nút bị lỗi, nó có thể làm gián đoạn luồng thông báo sao chép giữa các nút khác, khiến chúng không thể giao tiếp cho đến khi nút đó được khắc phục. Cấu trúc liên kết có thể được cấu hình lại để hoạt động xung quanh nút bị lỗi, nhưng trong hầu hết các hoạt động triển khai, việc cấu hình lại như vậy sẽ phải được thực hiện thủ công. Khả năng chịu lỗi của cấu trúc liên kết được kết nối dày đặc hơn (chẳng hạn như tất cả với tất cả) sẽ tốt hơn vì nó cho phép các thông điệp truyền theo các đường dẫn khác nhau, tránh được một điểm lỗi duy nhất. Mặt khác, cấu trúc liên kết tất cả với tất cả cũng có thể có vấn đề. Đặc biệt, một số liên kết mạng có thể nhanh hơn các liên kết khác (ví dụ do tắc nghẽn mạng), kết quả là một số thông báo sao chép có thể “vượt qua” các thông báo khác, như minh họa trong Hình 5-9.

![Hình](/img/p198-48.jpg)

*Hình 5-9. Với bản sao nhiều đầu, việc ghi có thể đến sai thứ tự ở một số bản sao.*

Trong Hình 5-9, khách hàng A chèn một hàng vào một bảng trên lãnh đạo 1 và khách hàng B cập nhật hàng đó trên lãnh đạo 3. Tuy nhiên, lãnh đạo 2 có thể nhận được nội dung ghi theo một thứ tự khác: trước tiên nó có thể nhận được bản cập nhật (theo quan điểm của nó, là một bản cập nhật cho một hàng không tồn tại trong cơ sở dữ liệu) và chỉ sau đó mới nhận được phần chèn tương ứng (mà lẽ ra phải có trước bản cập nhật). Đây là một vấn đề về quan hệ nhân quả, tương tự như vấn đề chúng ta đã thấy trong “Đọc tiền tố nhất quán” trên trang 165: bản cập nhật phụ thuộc vào lần chèn trước đó, vì vậy chúng ta cần đảm bảo rằng tất cả các nút đều xử lý phần chèn trước rồi đến bản cập nhật. Chỉ cần đính kèm dấu thời gian vào mỗi lần ghi là không đủ, vì không thể tin cậy đồng hồ đủ đồng bộ để sắp xếp chính xác các sự kiện này ở vị trí dẫn đầu 2 (xem Chương 8).

Để sắp xếp các sự kiện này một cách chính xác, có thể sử dụng một kỹ thuật gọi là *vectơ phiên bản* mà chúng ta sẽ thảo luận sau trong chương này (xem “Phát hiện các bản ghi đồng thời” trên trang 184). Tuy nhiên, các kỹ thuật phát hiện xung đột được triển khai kém trong nhiều hệ thống sao chép đa lãnh đạo.  Ví dụ: tại thời điểm viết bài, PostgreSQL BDR không cung cấp thứ tự nguyên nhân của việc ghi \[27\] và Trình sao chép vonfram cho MySQL thậm chí không cố gắng phát hiện xung đột \[34\].

Nếu bạn đang sử dụng một hệ thống có bản sao nhiều chỉ huy, bạn cần lưu ý những vấn đề này, đọc kỹ tài liệu và kiểm tra kỹ lưỡng cơ sở dữ liệu của mình để đảm bảo rằng nó thực sự cung cấp những đảm bảo mà bạn tin rằng nó có.

## Leaderless Replication

Các phương pháp sao chép mà chúng ta đã thảo luận cho đến nay trong chương này—sao chép một nút chỉ huy và nhiều nút chỉ huy—dựa trên ý tưởng rằng máy khách gửi yêu cầu ghi đến một nút (nút chỉ huy) và hệ thống cơ sở dữ liệu sẽ đảm nhiệm việc sao chép việc ghi đó vào các bản sao khác. Người lãnh đạo xác định thứ tự ghi sẽ được xử lý và những người theo dõi áp dụng thao tác viết của người lãnh đạo theo cùng thứ tự. Một số hệ thống lưu trữ dữ liệu có cách tiếp cận khác, loại bỏ khái niệm về người dẫn đầu và cho phép bất kỳ bản sao nào trực tiếp chấp nhận ghi từ khách hàng. Một số hệ thống dữ liệu được sao chép sớm nhất không có người lãnh đạo \[1, 44\], nhưng ý tưởng này hầu như đã bị lãng quên trong thời kỳ thống trị của cơ sở dữ liệu quan hệ. Nó một lần nữa trở thành kiến trúc thời thượng cho cơ sở dữ liệu sau khi Amazon sử dụng nó cho hệ thống *Dynamo* nội bộ của mình \[37\].vi Riak, Cassandra và Voldemort là các kho dữ liệu nguồn mở với các mô hình sao chép không có người lãnh đạo lấy cảm hứng từ Dynamo, vì vậy loại cơ sở dữ liệu này còn được gọi là *kiểu Dynamo*.

Trong một số triển khai không có người chỉ huy, máy khách trực tiếp gửi lệnh ghi của mình tới một số bản sao, trong khi ở những nơi khác, nút điều phối thực hiện việc này thay mặt cho máy khách. Tuy nhiên, không giống như cơ sở dữ liệu lãnh đạo, điều phối viên đó không thực thi một thứ tự ghi cụ thể. Như chúng ta sẽ thấy, sự khác biệt trong thiết kế này có những hậu quả sâu sắc đối với cách sử dụng cơ sở dữ liệu.

## Ghi vào cơ sở dữ liệu khi nút bị hỏng

Hãy tưởng tượng bạn có một cơ sở dữ liệu với ba bản sao và một trong các bản sao hiện không khả dụng—có thể nó đang được khởi động lại để cài đặt bản cập nhật hệ thống. Trong cơ chế dựa trên người lãnh đạo

vi. Dynamo is not available to users outside of Amazon. Confusingly, AWS offers a hosted database product called *DynamoDB*, which uses a completely different architecture: it is based on single-leader replication.

cấu hình, nếu bạn muốn tiếp tục xử lý việc ghi, bạn có thể cần thực hiện chuyển đổi dự phòng (xem “Xử lý sự cố ngừng hoạt động của nút” trên trang 156).

Mặt khác, trong cấu hình không có người lãnh đạo, chuyển đổi dự phòng không tồn tại. Hình 5-10 cho thấy điều gì sẽ xảy ra: máy khách (người dùng 1234) gửi bản ghi song song đến cả ba bản sao và hai bản sao có sẵn chấp nhận bản ghi nhưng bản sao không khả dụng sẽ bỏ lỡ. Giả sử rằng chỉ cần hai trong số ba bản sao xác nhận thao tác ghi là đủ: sau khi người dùng 1234 nhận được hai phản hồi *ok*, chúng tôi coi việc ghi là thành công. Khách hàng chỉ đơn giản bỏ qua thực tế là một trong các bản sao đã thiếu phần ghi.

![Hình](/img/p200-49.jpg)

*Hình 5-10. Sửa chữa ghi, đọc và đọc đại biểu sau khi nút ngừng hoạt động.*

Bây giờ hãy tưởng tượng rằng nút không khả dụng trở lại trực tuyến và khách hàng bắt đầu đọc từ nút đó.  Bất kỳ thao tác ghi nào xảy ra khi nút ngừng hoạt động đều bị thiếu trong nút đó.  Do đó, nếu bạn đọc từ nút đó, bạn có thể nhận được các giá trị  *cũ* (lỗi thời) dưới dạng phản hồi.

Để giải quyết vấn đề đó, khi máy khách đọc từ cơ sở dữ liệu, nó không chỉ gửi yêu cầu của mình đến một bản sao: *các yêu cầu đọc cũng được gửi song song đến một số* *nút*. Khách hàng có thể nhận được phản hồi khác nhau từ các nút khác nhau; tức là giá trị cập nhật từ một nút và giá trị cũ từ nút khác.  Số phiên bản được sử dụng để xác định giá trị nào mới hơn (xem “Phát hiện ghi đồng thời” trên trang 184).

**Đọc sửa chữa và chống entropy** Sơ đồ sao chép phải đảm bảo rằng cuối cùng tất cả dữ liệu được sao chép vào mọi bản sao.  Sau khi một nút không khả dụng trở lại trực tuyến, làm thế nào nó có thể bắt kịp các phần ghi mà nó đã bỏ lỡ?

Hai cơ chế thường được sử dụng trong kho dữ liệu kiểu Dynamo:

*Đọc sửa chữa* Khi máy khách thực hiện đọc song song từ nhiều nút, nó có thể phát hiện bất kỳ phản hồi cũ nào. Ví dụ: trong Hình 5-10, người dùng 2345 nhận giá trị phiên bản 6 từ bản sao 3 và giá trị phiên bản 7 từ bản sao 1 và 2. Máy khách thấy rằng bản sao 3 có giá trị cũ và ghi giá trị mới hơn vào bản sao đó. Cách tiếp cận này hoạt động tốt đối với các giá trị thường xuyên được đọc.

*Quy trình phản entropy* Ngoài ra, một số kho dữ liệu có quy trình nền liên tục tìm kiếm sự khác biệt trong dữ liệu giữa các bản sao và sao chép mọi dữ liệu bị thiếu từ bản sao này sang bản sao khác.  Không giống như nhật ký sao chép trong sao chép dựa trên chỉ dẫn,  *quy trình chống entropy* này không sao chép việc ghi theo bất kỳ thứ tự cụ thể nào và có thể có độ trễ đáng kể trước khi dữ liệu được sao chép.

Không phải tất cả các hệ thống đều thực hiện cả hai điều này; ví dụ, Voldemort hiện không có quy trình phản entropy. Lưu ý rằng nếu không có quy trình chống entropy, các giá trị hiếm khi được đọc có thể bị thiếu trong một số bản sao và do đó làm giảm độ bền vì việc sửa chữa đọc chỉ được thực hiện khi ứng dụng đọc một giá trị.

### Tiêu chí đọc và viết

Trong ví dụ của Hình 5-10, chúng tôi coi việc ghi là thành công mặc dù nó chỉ được xử lý ở hai trong số ba bản sao. Điều gì sẽ xảy ra nếu chỉ một trong ba bản sao chấp nhận ghi? Chúng ta có thể đẩy điều này đi bao xa?

Nếu chúng ta biết rằng mọi bản ghi thành công đều được đảm bảo có mặt trên ít nhất hai trong số ba bản sao, điều đó có nghĩa là nhiều nhất một bản sao có thể bị cũ. Vì vậy, nếu chúng ta đọc từ ít nhất hai bản sao, chúng ta có thể chắc chắn rằng ít nhất một trong hai bản đã được cập nhật. Nếu bản sao thứ ba không hoạt động hoặc phản hồi chậm, các lần đọc vẫn có thể tiếp tục trả về giá trị cập nhật.

Tổng quát hơn, nếu có *n* bản sao thì mỗi lần ghi phải được xác nhận bởi các nút *w* để được coi là thành công và chúng tôi phải truy vấn ít nhất các nút  *r* cho mỗi lần đọc. (Trong ví dụ của chúng tôi, *n* = 3, *w* = 2, *r* = 2.) Miễn là *w* + *r* > *n*, chúng tôi mong đợi nhận được giá trị cập nhật khi đọc, vì ít nhất một trong các nút *r* mà chúng ta đang đọc phải được cập nhật. Việc đọc và viết tuân theo các giá trị *r* và *w* này được gọi là *quorum* đọc và viết \[44\].vii Bạn có thể coi *r* và *w* là số phiếu bầu tối thiểu cần thiết để việc đọc hoặc viết hợp lệ.

vii. Sometimes this kind of quorum is called a *strict quorum*, to contrast with *sloppy quorums* (discussed in “Sloppy Quorums and Hinted Handoff” on page 183).

Trong cơ sở dữ liệu kiểu Dynamo, các tham số *n*, *w* và *r* thường có thể cấu hình được. Một lựa chọn phổ biến là đặt  *n* thành số lẻ (thường là 3 hoặc 5) và đặt  *w* =  *r* = (*n* + 1)/2 (làm tròn).  Tuy nhiên, bạn có thể thay đổi số lượng khi thấy phù hợp.  Ví dụ: khối lượng công việc có ít lần ghi và nhiều lần đọc có thể được hưởng lợi từ việc cài đặt *w* = *n* và *r* = 1. Điều này giúp đọc nhanh hơn nhưng có nhược điểm là chỉ một nút bị lỗi cũng có thể khiến tất cả quá trình ghi cơ sở dữ liệu không thành công.

Có thể có nhiều hơn *n* nút trong cụm, nhưng mọi giá trị đã cho chỉ được lưu trữ trên các nút *n*. Điều này cho phép phân vùng tập dữ liệu, hỗ trợ các tập dữ liệu lớn hơn mức bạn có thể chứa trên một nút. Chúng ta sẽ quay lại việc phân vùng trong Chương 6.

Điều kiện đại biểu, *w* + *r* > *n*, cho phép hệ thống chấp nhận các nút không khả dụng như sau:

- Nếu *w* &lt;*n*, chúng tôi vẫn có thể xử lý việc ghi nếu nút không khả dụng.
- Nếu *r* &lt; *n*, chúng tôi vẫn có thể xử lý các lần đọc nếu nút không khả dụng.
- Với *n* = 3, *w* = 2, *r* = 2 chúng ta có thể chấp nhận một nút không khả dụng.
- Với *n* = 5, *w* = 3, *r* = 3 chúng ta có thể chấp nhận hai nút không khả dụng. Trường hợp này được minh họa trong Hình 5-11.
- Thông thường, việc đọc và ghi luôn được gửi song song tới tất cả  *n* bản sao. Các tham số *w* và *r* xác định số lượng nút mà chúng tôi chờ đợi—tức là có bao nhiêu nút trong số *n* cần báo cáo thành công trước khi chúng tôi coi việc đọc hoặc ghi là thành công.

![Hình](/img/p202-50.jpg)

*Hình 5-11. Nếu w + r > n, ít nhất một trong các bản sao r mà bạn đã đọc phải có lần* *viết thành công gần đây nhất.*

Nếu có ít hơn số nút *w* hoặc *r* cần thiết, việc ghi hoặc đọc sẽ trả về lỗi. Một nút có thể không khả dụng vì nhiều lý do: do nút bị hỏng (bị hỏng, bị tắt nguồn), do lỗi thực thi thao tác (không thể ghi vì đĩa đầy), do gián đoạn mạng giữa máy khách và nút hoặc vì bất kỳ lý do nào khác.  Chúng tôi chỉ quan tâm liệu nút có trả về phản hồi thành công hay không và không cần phân biệt giữa các loại lỗi khác nhau.

### Hạn chế của tính nhất quán của số đại biểu

Nếu bạn có *n* bản sao và bạn chọn *w* và *r* sao cho *w* + *r* > *n*, thông thường bạn có thể mong đợi mọi lần đọc đều trả về giá trị gần đây nhất được ghi cho một khóa. Điều này xảy ra vì tập hợp các nút mà bạn đã viết vào và tập hợp các nút mà bạn đã đọc phải trùng nhau. Nghĩa là, trong số các nút bạn đọc phải có ít nhất một nút có giá trị mới nhất (minh họa trong Hình 5-11).

Thông thường,  *r* và  *w* được chọn là đa số (nhiều hơn  *n*/2) của các nút, vì điều đó đảm bảo *w* +*r* > *n* trong khi vẫn chịu được tối đa *n*/2 lỗi nút. Nhưng số đại biểu không nhất thiết phải là đa số—điều quan trọng duy nhất là tập hợp các nút được sử dụng bởi các hoạt động đọc và ghi chồng lên nhau trong ít nhất một nút. Có thể thực hiện các phép gán số đại biểu khác, điều này cho phép sự linh hoạt nhất định trong việc thiết kế các thuật toán phân tán \[45\]. Bạn cũng có thể đặt *w* và *r* thành các số nhỏ hơn, sao cho *w* + *r* ≤ *n* (tức là điều kiện đại biểu không được thỏa mãn). Trong trường hợp này, việc đọc và ghi sẽ vẫn được gửi đến *n* nút, nhưng cần có số lượng phản hồi thành công nhỏ hơn để hoạt động thành công. Với  *w* và  *r* nhỏ hơn, bạn có nhiều khả năng đọc các giá trị cũ hơn vì nhiều khả năng việc đọc của bạn không bao gồm nút có giá trị mới nhất. Mặt khác, cấu hình này cho phép độ trễ thấp hơn và tính khả dụng cao hơn: nếu mạng bị gián đoạn và nhiều bản sao không thể truy cập được thì bạn có nhiều khả năng có thể tiếp tục xử lý việc đọc và ghi.  Chỉ sau khi số lượng bản sao có thể truy cập giảm xuống dưới  *w* hoặc  *r* thì cơ sở dữ liệu mới không thể ghi hoặc đọc tương ứng.

Tuy nhiên, ngay cả với *w* + *r* > *n*, vẫn có khả năng xảy ra các trường hợp khó khăn trong đó các giá trị cũ được trả về. Những điều này phụ thuộc vào việc triển khai, nhưng các tình huống có thể xảy ra bao gồm:

- Nếu sử dụng số đại biểu cẩu thả (xem “Số đại biểu cẩu thả và chuyển giao gợi ý” ở trang 183), thao tác ghi *w* có thể kết thúc trên các nút khác với nút *r* đọc, do đó không còn sự chồng chéo được đảm bảo giữa nút *r* và nút *w* \[46\].
- Nếu hai lần ghi xảy ra đồng thời thì không rõ cái nào xảy ra trước. Trong trường hợp này, giải pháp an toàn duy nhất là hợp nhất các thao tác ghi đồng thời (xem “Xử lý xung đột ghi” trên trang 171). Nếu người chiến thắng được chọn dựa trên dấu thời gian (lần ghi cuối cùng thắng), lần ghi có thể bị mất do độ lệch đồng hồ \[35\]. Chúng ta sẽ quay lại chủ đề này trong phần “Phát hiện các thao tác ghi đồng thời” ở trang 184.
- Nếu quá trình ghi xảy ra đồng thời với quá trình đọc, quá trình ghi có thể chỉ được phản ánh trên một số bản sao. Trong trường hợp này, việc đọc trả về giá trị cũ hay giá trị mới vẫn chưa được xác định.
- Nếu quá trình ghi thành công trên một số bản sao nhưng không thành công trên các bản sao khác (ví dụ: vì đĩa trên một số nút đã đầy) và nhìn chung thành công trên ít hơn *w* bản sao thì nó sẽ không được khôi phục trên các bản sao đã thành công. Điều này có nghĩa là nếu một lần ghi được báo cáo là không thành công thì các lần đọc tiếp theo có thể trả về hoặc không trả về giá trị từ lần ghi đó \[47\].
- Nếu một nút mang giá trị mới bị lỗi và dữ liệu của nó được khôi phục từ một bản sao mang giá trị cũ thì số lượng bản sao lưu trữ giá trị mới có thể giảm xuống dưới *w*, phá vỡ điều kiện đại biểu.
- Ngay cả khi mọi thứ đều hoạt động chính xác, vẫn có những trường hợp khó khăn mà bạn có thể gặp rủi ro về thời gian, như chúng ta sẽ thấy trong “Khả năng tuyến tính hóa và số đại biểu” ở trang 334.

Do đó, mặc dù số đại biểu dường như đảm bảo rằng một lần đọc sẽ trả về giá trị được viết mới nhất, nhưng trên thực tế, điều đó không đơn giản như vậy. Cơ sở dữ liệu kiểu động lực thường được tối ưu hóa cho các trường hợp sử dụng có thể chấp nhận được tính nhất quán cuối cùng. Các tham số *w* và *r* cho phép bạn điều chỉnh xác suất đọc các giá trị cũ, nhưng tốt nhất là không nên coi chúng là sự đảm bảo tuyệt đối.

Đặc biệt, bạn thường không nhận được những đảm bảo được thảo luận trong “Các vấn đề về độ trễ sao chép” trên trang 161 (đọc các bản ghi của bạn, các lần đọc đơn điệu hoặc các lần đọc tiền tố nhất quán), vì vậy những bất thường đã đề cập trước đó có thể xảy ra trong các ứng dụng.  Những đảm bảo mạnh mẽ hơn thường yêu cầu các giao dịch hoặc sự đồng thuận. Chúng ta sẽ quay lại những chủ đề này trong Chương 7 và Chương 9. **Theo dõi độ cũ** Từ góc độ vận hành, điều quan trọng là phải theo dõi xem cơ sở dữ liệu của bạn có trả về kết quả cập nhật hay không. Ngay cả khi ứng dụng của bạn có thể chấp nhận việc đọc cũ, bạn vẫn cần lưu ý đến tình trạng bản sao của mình.  Nếu nó tụt lại phía sau đáng kể, nó sẽ cảnh báo bạn để bạn có thể điều tra nguyên nhân (ví dụ: sự cố trong mạng hoặc nút quá tải).

Đối với sao chép dựa trên chỉ huy, cơ sở dữ liệu thường hiển thị các số liệu về độ trễ sao chép mà bạn có thể đưa vào hệ thống giám sát. Điều này có thể thực hiện được vì việc ghi được áp dụng cho nút dẫn đầu và cho những người theo dõi theo cùng một thứ tự và mỗi nút có một vị trí trong nhật ký sao chép (số lượng ghi mà nó đã áp dụng cục bộ).  Bằng cách trừ vị trí hiện tại của người theo dõi khỏi vị trí hiện tại của người dẫn đầu, bạn có thể đo lường mức độ trễ sao chép.

Tuy nhiên, trong các hệ thống có bản sao không có chỉ dẫn, không có thứ tự cố định nào được áp dụng cho việc ghi, điều này khiến việc giám sát trở nên khó khăn hơn. Hơn nữa, nếu cơ sở dữ liệu chỉ sử dụng sửa chữa đọc (không có tính năng chống entropy), không có giới hạn về độ tuổi của một giá trị—nếu một giá trị chỉ được đọc không thường xuyên thì giá trị được trả về bởi một bản sao cũ có thể là giá trị cũ.

Đã có một số nghiên cứu về đo lường độ ổn định của bản sao trong cơ sở dữ liệu với sao chép không có đầu mối và dự đoán tỷ lệ phần trăm đọc cũ dự kiến tùy thuộc vào các tham số *n*, *w* và *r* \[48\]. Rất tiếc, đây chưa phải là thông lệ phổ biến, nhưng sẽ tốt hơn nếu đưa các phép đo độ ổn định vào bộ số liệu tiêu chuẩn cho cơ sở dữ liệu. Tính nhất quán cuối cùng là một sự đảm bảo mơ hồ có chủ ý, nhưng đối với khả năng hoạt động, điều quan trọng là có thể định lượng được “cuối cùng”.

### Số đại biểu cẩu thả và sự chuyển giao được gợi ý

Cơ sở dữ liệu với số đại biểu được cấu hình phù hợp có thể chấp nhận lỗi của các nút riêng lẻ mà không cần phải chuyển đổi dự phòng. Chúng cũng có thể cho phép các nút riêng lẻ chạy chậm vì các yêu cầu không phải đợi tất cả các nút *n* phản hồi—chúng có thể quay lại khi các nút *w* hoặc *r* phản hồi. Những đặc điểm này làm cho cơ sở dữ liệu có tính năng sao chép không có chỉ huy trở nên hấp dẫn đối với các trường hợp sử dụng yêu cầu tính sẵn sàng cao và độ trễ thấp, đồng thời có thể chấp nhận việc đọc cũ không thường xuyên. Tuy nhiên, số đại biểu (như được mô tả cho đến nay) không có khả năng chịu lỗi tốt như mong đợi. Sự gián đoạn mạng có thể dễ dàng cắt đứt một máy khách khỏi một số lượng lớn các nút cơ sở dữ liệu.  Mặc dù các nút đó vẫn còn hoạt động và các máy khách khác có thể kết nối với chúng, nhưng với một máy khách bị cắt khỏi các nút cơ sở dữ liệu, chúng cũng có thể đã chết. Trong trường hợp này, có khả năng chỉ còn lại ít hơn *w* hoặc *r* nút có thể truy cập, do đó máy khách không thể đạt được số lượng tối thiểu được nữa. Trong một cụm lớn (có nhiều hơn đáng kể *n* nút), có khả năng máy khách có thể kết nối với  *một số* nút cơ sở dữ liệu trong thời gian mạng bị gián đoạn, chỉ là không kết nối với các nút mà nó cần để tập hợp đại biểu cho một giá trị cụ thể. Trong trường hợp đó, các nhà thiết kế cơ sở dữ liệu phải đối mặt với sự đánh đổi:

- Có tốt hơn không nếu trả lại lỗi cho tất cả các yêu cầu mà chúng tôi không thể đạt được số lượng nút  *w* hoặc *r*?
- Hay chúng ta vẫn nên chấp nhận việc ghi và ghi chúng vào một số nút có thể truy cập được nhưng không nằm trong số các nút *n* mà giá trị thường tồn tại trên đó?

Cái sau được gọi là  *số đại biểu cẩu thả* \[37\]: việc ghi và đọc vẫn yêu cầu  *w* và  *r* phản hồi thành công, nhưng những phản hồi đó có thể bao gồm các nút không nằm trong số các nút "nhà"  *n* được chỉ định cho một giá trị. Bằng cách tương tự, nếu bạn nhốt mình ở ngoài nhà, bạn có thể gõ cửa nhà hàng xóm và hỏi liệu bạn có thể ở trên ghế của họ tạm thời không.

Sau khi sự cố gián đoạn mạng được khắc phục, mọi thao tác ghi mà một nút tạm thời được chấp nhận thay mặt cho một nút khác sẽ được gửi đến các nút “nhà” thích hợp. Đây là được gọi là  *chuyển giao gợi ý*.  (Sau khi bạn tìm lại được chìa khóa nhà, người hàng xóm lịch sự yêu cầu bạn rời khỏi ghế của họ và về nhà.)

Số đại biểu cẩu thả đặc biệt hữu ích trong việc tăng khả năng ghi: miễn là có *bất kỳ* *nút w* nào có sẵn thì cơ sở dữ liệu có thể chấp nhận việc ghi. Tuy nhiên, điều này có nghĩa là ngay cả khi  *w* +  *r* >  *n*, bạn không thể chắc chắn đọc được giá trị mới nhất cho một khóa, vì giá trị mới nhất có thể đã được ghi tạm thời vào một số nút bên ngoài *n* \[47\]. Vì vậy, số đại biểu cẩu thả thực sự không phải là số đại biểu theo nghĩa truyền thống. Đó chỉ là sự đảm bảo về độ bền, cụ thể là dữ liệu được lưu trữ trên các nút  *w* ở đâu đó. Không có gì đảm bảo rằng việc đọc các nút *r* sẽ nhìn thấy nó cho đến khi quá trình chuyển giao gợi ý hoàn tất.

Số đại biểu cẩu thả là tùy chọn trong tất cả các hoạt động triển khai Dynamo thông thường. Trong Riak, chúng được bật theo mặc định, còn trong Cassandra và Voldemort, chúng bị tắt theo mặc định \[46, 49, 50\].

**Hoạt động đa trung tâm dữ liệu** Trước đây chúng tôi đã thảo luận về sao chép giữa các trung tâm dữ liệu như một trường hợp sử dụng cho sao chép nhiều nhà lãnh đạo (xem “Sao chép nhiều nhà lãnh đạo” trên trang 168).  Sao chép không có chỉ huy cũng phù hợp cho hoạt động của nhiều trung tâm dữ liệu vì nó được thiết kế để chịu đựng xung đột khi ghi đồng thời, gián đoạn mạng và độ trễ tăng đột biến. Cassandra và Voldemort triển khai hỗ trợ đa trung tâm dữ liệu của họ trong mô hình không có chỉ huy thông thường: số lượng bản sao *n* bao gồm các nút trong tất cả các trung tâm dữ liệu và trong cấu hình, bạn có thể chỉ định số lượng *n* bản sao mà bạn muốn có trong mỗi trung tâm dữ liệu. Mỗi lần ghi từ máy khách sẽ được gửi đến tất cả các bản sao, bất kể trung tâm dữ liệu, nhưng máy khách thường chỉ chờ xác nhận từ một số nút trong trung tâm dữ liệu cục bộ của nó để nó không bị ảnh hưởng bởi sự chậm trễ và gián đoạn trên liên kết giữa các trung tâm dữ liệu. Việc ghi có độ trễ cao hơn vào các trung tâm dữ liệu khác thường được cấu hình để diễn ra không đồng bộ, mặc dù có một số tính linh hoạt trong cấu hình \[50, 51\].

Riak giữ tất cả thông tin liên lạc giữa máy khách và nút cơ sở dữ liệu cục bộ trong một trung tâm dữ liệu, do đó *n* mô tả số lượng bản sao trong một trung tâm dữ liệu. Sao chép chéo trung tâm dữ liệu giữa các cụm cơ sở dữ liệu xảy ra không đồng bộ ở chế độ nền, theo kiểu tương tự như sao chép nhiều nhà lãnh đạo \[52\].

### Phát hiện việc ghi đồng thời

Cơ sở dữ liệu kiểu Dynamo cho phép nhiều máy khách ghi đồng thời vào cùng một khóa, điều đó có nghĩa là xung đột sẽ xảy ra ngay cả khi sử dụng số đại biểu nghiêm ngặt. Tình huống tương tự như sao chép nhiều đường dẫn (xem “Xử lý xung đột ghi” trên trang 171), mặc dù trong cơ sở dữ liệu kiểu Dynamo, xung đột cũng có thể phát sinh trong quá trình sửa chữa đọc hoặc chuyển giao gợi ý.

Vấn đề là các sự kiện có thể đến theo thứ tự khác nhau tại các nút khác nhau, do độ trễ mạng thay đổi và lỗi một phần. Ví dụ: Hình 5-12 cho thấy hai khách hàng, A và B, đồng thời ghi vào khóa *X* trong kho dữ liệu ba nút:

- Nút 1 nhận được bản ghi từ A, nhưng không bao giờ nhận được bản ghi từ B do mất điện tạm thời.
- Nút 2 trước tiên nhận được bản ghi từ A, sau đó là bản ghi từ B.
- Nút 3 trước tiên nhận được bản ghi từ B, sau đó là bản ghi từ A.

![Hình](/img/p207-51.jpg)

*Hình 5-12. Ghi đồng thời trong kho dữ liệu kiểu Dynamo: không có thứ tự được* *xác định rõ ràng.*

Nếu mỗi nút chỉ ghi đè giá trị cho một khóa bất cứ khi nào nó nhận được yêu cầu ghi từ máy khách thì các nút đó sẽ vĩnh viễn không nhất quán, như được thể hiện trong yêu cầu *get* cuối cùng trong Hình 5-12: nút 2 cho rằng giá trị cuối cùng của *X* là B, trong khi các nút khác cho rằng giá trị đó là A.

Để cuối cùng trở nên nhất quán, các bản sao phải hội tụ về cùng một giá trị.  Họ làm điều đó bằng cách nào?  Người ta có thể hy vọng rằng cơ sở dữ liệu được sao chép sẽ tự động xử lý việc này, nhưng tiếc là hầu hết việc triển khai đều khá kém: nếu muốn tránh mất dữ liệu, bạn—nhà phát triển ứng dụng—cần biết nhiều về nội bộ của việc xử lý xung đột trong cơ sở dữ liệu của bạn.

Chúng ta đã đề cập ngắn gọn về một số kỹ thuật giải quyết xung đột trong phần “Xử lý xung đột khi viết” ở trang 171. Trước khi kết thúc chương này, hãy khám phá vấn đề chi tiết hơn một chút.

**Bài viết cuối cùng thắng (loại bỏ bài viết đồng thời)**

Một cách tiếp cận để đạt được sự hội tụ cuối cùng là tuyên bố rằng mỗi bản sao chỉ cần lưu trữ giá trị “gần đây” nhất và cho phép các giá trị “cũ hơn” được ghi đè và loại bỏ.  Sau đó, miễn là chúng ta có cách nào đó để xác định rõ ràng bản ghi nào là “gần đây” hơn và mỗi bản ghi cuối cùng đều được sao chép sang mọi bản sao, các bản sao cuối cùng sẽ hội tụ về cùng một giá trị.

Như được chỉ ra bởi các trích dẫn xung quanh “gần đây”, ý tưởng này thực sự khá sai lệch. Trong ví dụ ở Hình 5-12, cả hai máy khách đều không biết về máy khách kia khi gửi yêu cầu ghi tới các nút cơ sở dữ liệu, vì vậy không rõ máy khách nào xảy ra trước.  Trên thực tế, sẽ không thực sự có ý nghĩa khi nói rằng điều đó xảy ra “đầu tiên”: chúng tôi nói rằng các thao tác ghi là *đồng thời*, do đó thứ tự của chúng không được xác định. Mặc dù việc viết không có thứ tự tự nhiên, nhưng chúng ta có thể áp đặt một thứ tự tùy ý lên chúng.  Ví dụ: chúng ta có thể đính kèm dấu thời gian cho mỗi lần ghi, chọn dấu thời gian lớn nhất là “gần đây” nhất và loại bỏ bất kỳ lần ghi nào có dấu thời gian trước đó. Thuật toán giải quyết xung đột này, được gọi là  *lần ghi cuối cùng* (LWW), là phương pháp giải quyết xung đột được hỗ trợ duy nhất trong Cassandra \[53\] và là một tính năng tùy chọn trong Riak \[35\].

LWW đạt được mục tiêu hội tụ cuối cùng, nhưng phải trả giá bằng độ bền: nếu có nhiều lần ghi đồng thời vào cùng một khóa, ngay cả khi tất cả chúng đều được báo cáo là thành công cho khách hàng (vì chúng được ghi vào *w* bản sao), chỉ một trong số các lần ghi sẽ tồn tại và những lần ghi khác sẽ bị âm thầm loại bỏ. Hơn nữa, LWW thậm chí có thể loại bỏ các thao tác ghi không đồng thời, như chúng ta sẽ thảo luận trong “Dấu thời gian để sắp xếp các sự kiện” ở trang 291.

Có một số tình huống, chẳng hạn như bộ nhớ đệm, trong đó việc ghi bị mất có thể được chấp nhận. Nếu việc mất dữ liệu là không thể chấp nhận được thì LWW là một lựa chọn không tốt để giải quyết xung đột. Cách an toàn duy nhất để sử dụng cơ sở dữ liệu với LWW là đảm bảo rằng một khóa chỉ được ghi một lần và sau đó được coi là không thể thay đổi, do đó tránh mọi cập nhật đồng thời cho cùng một khóa.  Ví dụ: cách sử dụng Cassandra được khuyến nghị là sử dụng UUID làm khóa, do đó cung cấp cho mỗi thao tác ghi một khóa duy nhất \[53\].

### Mối quan hệ “xảy ra trước” và sự tương tranh

Làm thế nào để chúng ta quyết định xem hai hoạt động có đồng thời hay không?  Để phát triển trực giác, chúng ta hãy xem một số ví dụ:

- Trong Hình 5-9, hai lần ghi không đồng thời: Việc chèn  *của A xảy ra trước* số tăng của B, bởi vì giá trị được B tăng lên là giá trị được A chèn vào. Nói cách khác, hoạt động của B được xây dựng dựa trên hoạt động của A, do đó hoạt động của B phải xảy ra sau đó. Ta cũng nói rằng B *phụ thuộc nhân quả* vào A.
- Mặt khác, cả hai thao tác ghi trong Hình 5-12 đều diễn ra đồng thời: khi mỗi máy khách bắt đầu thao tác, nó không biết rằng một máy khách khác cũng đang thực hiện một thao tác trên cùng một khóa. Vì vậy, không có sự phụ thuộc nhân quả giữa các hoạt động.

Một thao tác A *xảy ra trước* một thao tác B khác nếu B biết về A hoặc phụ thuộc vào A hoặc xây dựng dựa trên A theo một cách nào đó. Liệu một thao tác có xảy ra trước một thao tác khác hay không là chìa khóa để xác định ý nghĩa của đồng thời. Trên thực tế, chúng ta có thể nói một cách đơn giản rằng hai thao tác  *đồng thời* nếu không có thao tác nào xảy ra trước thao tác kia (tức là không biết về thao tác kia) \[54\].

Do đó, bất cứ khi nào bạn có hai thao tác A và B, có ba khả năng xảy ra: A xảy ra trước B hoặc B xảy ra trước A hoặc A và B đồng thời. Điều chúng ta cần là một thuật toán để cho chúng ta biết liệu hai thao tác có đồng thời hay không. Nếu một thao tác xảy ra trước một thao tác khác thì thao tác sau sẽ ghi đè lên thao tác trước đó, nhưng nếu các thao tác này diễn ra đồng thời thì chúng ta có xung đột cần được giải quyết.

### Sự đồng thời, thời gian và tính tương đối

Có vẻ như hai thao tác nên được gọi là đồng thời nếu chúng xảy ra “cùng một lúc”—nhưng trên thực tế, việc chúng có trùng lặp về thời gian hay không không quan trọng. Do các vấn đề về đồng hồ trong hệ thống phân tán, thực sự rất khó để biết liệu hai sự việc có xảy ra cùng một lúc hay không - vấn đề này chúng ta sẽ thảo luận chi tiết hơn trong Chương 8.

Để xác định sự tương tranh, thời gian chính xác không thành vấn đề: chúng ta chỉ cần gọi hai thao tác đồng thời nếu cả hai đều không biết về nhau, bất kể thời gian vật lý mà chúng xảy ra.  Đôi khi người ta tạo ra mối liên hệ giữa nguyên lý này và thuyết tương đối đặc biệt trong vật lý \[54\], lý thuyết đưa ra ý tưởng rằng thông tin không thể truyền đi nhanh hơn tốc độ ánh sáng.  Do đó, hai sự kiện xảy ra cách nhau một khoảng không thể ảnh hưởng lẫn nhau nếu thời gian giữa các sự kiện ngắn hơn thời gian ánh sáng truyền đi khoảng cách giữa chúng. Trong hệ thống máy tính, hai thao tác có thể xảy ra đồng thời mặc dù về nguyên tắc tốc độ ánh sáng đã cho phép một thao tác này ảnh hưởng đến thao tác kia. Ví dụ: nếu mạng chậm hoặc bị gián đoạn vào thời điểm đó, hai thao tác có thể xảy ra cách nhau một khoảng thời gian và vẫn đồng thời, vì sự cố mạng đã khiến một thao tác không thể biết về thao tác kia.

### Nắm bắt mối quan hệ xảy ra trước đây

Chúng ta hãy xem xét một thuật toán xác định xem hai thao tác có xảy ra đồng thời hay không hoặc liệu một thao tác này xảy ra trước một thao tác khác. Để giữ mọi thứ đơn giản, hãy bắt đầu với dữ liệu- cơ sở chỉ có một bản sao. Sau khi tìm ra cách thực hiện việc này trên một bản sao, chúng tôi có thể khái quát hóa cách tiếp cận cơ sở dữ liệu không có người lãnh đạo với nhiều bản sao.

Hình 5-13 cho thấy hai khách hàng đồng thời thêm các mặt hàng vào cùng một giỏ hàng. (Nếu ví dụ đó khiến bạn thấy quá ngớ ngẩn, thay vào đó hãy tưởng tượng hai nhân viên kiểm soát không lưu đang đồng thời thêm máy bay vào khu vực họ đang theo dõi.) Ban đầu, xe đẩy trống. Giữa chúng, khách hàng thực hiện năm lần ghi vào cơ sở dữ liệu:

1. Khách hàng 1 thêm `milk` vào giỏ hàng. Đây là lần đầu tiên ghi vào khóa đó, do đó máy chủ lưu trữ thành công và gán cho nó phiên bản 1. Máy chủ cũng phản hồi giá trị này cho máy khách, cùng với số phiên bản.
2. Khách hàng 2 thêm `eggs` vào giỏ hàng mà không biết rằng khách hàng 1 đồng thời thêm `milk` (khách hàng 2 tưởng rằng `eggs` của nó là mặt hàng duy nhất trong giỏ hàng). Máy chủ chỉ định phiên bản 2 cho lần ghi này và lưu trữ `eggs` và `milk` dưới dạng hai giá trị riêng biệt. Sau đó, nó trả về các giá trị *cả hai* cho máy khách, cùng với số phiên bản là 2.
3. Khách hàng 1, không biết khách hàng 2 viết gì, muốn thêm `flour` vào giỏ hàng, vì vậy nó cho rằng nội dung giỏ hàng hiện tại phải là `[milk, flour]`.  Nó gửi giá trị này đến máy chủ, cùng với phiên bản số 1 mà máy chủ đã cung cấp cho máy khách 1 trước đó. Máy chủ có thể biết từ số phiên bản rằng việc ghi `[milk, flour]` thay thế giá trị trước đó của `[milk]` nhưng nó đồng thời với `[eggs]`. Do đó, máy chủ gán phiên bản 3 cho `[milk, flour]`, ghi đè giá trị phiên bản 1 `[milk]`, nhưng vẫn giữ giá trị phiên bản 2 `[eggs]` và trả về cả hai giá trị còn lại cho máy khách.
4. Trong khi đó, khách hàng 2 muốn thêm `ham` vào giỏ hàng mà không biết rằng khách hàng 1 vừa thêm `flour`. Máy khách 2 đã nhận được hai giá trị `[milk]` và `[eggs]` từ máy chủ trong phản hồi cuối cùng, vì vậy máy khách hiện hợp nhất các giá trị đó và thêm `ham` để tạo thành một giá trị mới, `[eggs, milk, ham]`. Nó gửi giá trị đó đến máy chủ, cùng với số phiên bản 2 trước đó. Máy chủ phát hiện phiên bản 2 ghi đè `[eggs]` nhưng đồng thời với `[milk, flour]`, vì vậy hai giá trị còn lại là `[milk, flour]` với phiên bản 3 và `[eggs, milk, ham]` với phiên bản 4.
5. Cuối cùng, khách hàng 1 muốn thêm `bacon`.  Trước đó nó đã nhận được `[milk, flour]` và `[eggs]` từ máy chủ ở phiên bản 3, vì vậy nó hợp nhất chúng, thêm `bacon` và gửi giá trị cuối cùng `[milk, flour, eggs, bacon]` đến máy chủ, cùng với phiên bản số 3. Điều này sẽ ghi đè `[milk, flour]` (lưu ý rằng `[eggs]` đã được ghi đè ở bước cuối cùng) nhưng đồng thời với `[eggs, milk, ham]`, do đó máy chủ sẽ giữ hai giá trị đồng thời đó.

![Hình](/img/p211-52.jpg)

*Hình 5-13. Nắm bắt sự phụ thuộc nhân quả giữa hai khách hàng đồng thời chỉnh* *sửa giỏ hàng.*

Luồng dữ liệu giữa các hoạt động trong Hình 5-13 được minh họa bằng đồ họa trong Hình 5-14. Các mũi tên chỉ ra thao tác nào *xảy ra trước* thao tác nào khác, theo nghĩa là thao tác sau *biết về* hoặc *phụ thuộc vào* thao tác trước đó. Trong ví dụ này, máy khách không bao giờ được cập nhật đầy đủ dữ liệu trên máy chủ vì luôn có một hoạt động khác diễn ra đồng thời. Nhưng các phiên bản cũ của giá trị cuối cùng sẽ bị ghi đè và không có lần ghi nào bị mất.

![Hình](/img/p211-53.jpg)

*Hình 5-14. Đồ thị phụ thuộc nhân quả ở hình 5-13.*

Lưu ý rằng máy chủ có thể xác định xem hai thao tác có đồng thời hay không bằng cách xem số phiên bản—nó không cần phải tự diễn giải giá trị đó (vì vậy giá trị có thể là bất kỳ cấu trúc dữ liệu nào). Thuật toán hoạt động như sau:

- Máy chủ duy trì số phiên bản cho mỗi khóa, tăng số phiên bản mỗi khi khóa đó được ghi và lưu trữ số phiên bản mới cùng với giá trị được ghi.
- Khi máy khách đọc một khóa, máy chủ sẽ trả về tất cả các giá trị chưa bị ghi đè cũng như số phiên bản mới nhất.  Khách hàng phải đọc khóa trước khi viết.
- Khi một máy khách viết một khóa, nó phải bao gồm số phiên bản từ lần đọc trước và nó phải hợp nhất tất cả các giá trị mà nó nhận được trong lần đọc trước đó lại với nhau. (Phản hồi từ một yêu cầu ghi có thể giống như một lần đọc, trả về tất cả các giá trị hiện tại, điều này cho phép chúng ta xâu chuỗi nhiều lần ghi như trong ví dụ về giỏ hàng.)
- Khi máy chủ nhận được một lệnh ghi với một số phiên bản cụ thể, nó có thể ghi đè lên tất cả các giá trị có số phiên bản đó hoặc thấp hơn (vì nó biết rằng chúng đã được hợp nhất thành giá trị mới), nhưng nó phải giữ tất cả các giá trị có số phiên bản cao hơn (vì những giá trị đó đồng thời với lần ghi đến).

Khi một lần ghi bao gồm số phiên bản từ lần đọc trước, điều đó cho chúng ta biết trạng thái ghi trước đó dựa trên trạng thái nào.  Nếu bạn thực hiện một lần ghi mà không bao gồm số phiên bản, thì nó sẽ diễn ra đồng thời với tất cả các lần ghi khác, vì vậy nó sẽ không ghi đè lên bất cứ thứ gì—nó sẽ chỉ được trả về dưới dạng một trong các giá trị trong các lần đọc tiếp theo.

**Hợp nhất các giá trị được ghi đồng thời** Thuật toán này đảm bảo rằng không có dữ liệu nào bị xóa một cách âm thầm, nhưng thật không may, nó yêu cầu máy khách thực hiện thêm một số công việc: nếu một số thao tác xảy ra đồng thời, máy khách phải dọn sạch sau đó bằng cách hợp nhất các giá trị được ghi đồng thời.  Riak gọi những giá trị đồng thời này là *anh chị em*.

Việc hợp nhất các giá trị anh chị em về cơ bản là cùng một vấn đề như giải quyết xung đột trong quá trình sao chép nhiều nhà lãnh đạo mà chúng ta đã thảo luận trước đây (xem “Xử lý xung đột ghi” trên trang 171).  Một cách tiếp cận đơn giản là chỉ chọn một trong các giá trị dựa trên số phiên bản hoặc dấu thời gian (lần ghi cuối cùng sẽ thắng), nhưng điều đó có nghĩa là mất dữ liệu.  Vì vậy, bạn có thể cần phải làm điều gì đó thông minh hơn trong mã ứng dụng. Với ví dụ về một chiếc xe đẩy hàng, một cách tiếp cận hợp lý để hợp nhất anh chị em là chỉ lấy công đoàn. Trong Hình 5-14, hai anh chị em cuối cùng là `[milk, flour, eggs,bacon]` và `[eggs, milk, ham]`;  lưu ý rằng `milk` và `eggs` xuất hiện trong cả hai, mặc dù mỗi cái chỉ được viết một lần. Giá trị được hợp nhất có thể giống như `[milk, flour, eggs, bacon, ham]`, không trùng lặp.

Tuy nhiên, nếu bạn muốn cho phép mọi người cũng *xóa* đồ khỏi giỏ hàng của họ chứ không chỉ thêm đồ, thì việc kết hợp các xe anh chị em có thể không mang lại kết quả đúng: nếu bạn hợp nhất hai xe đẩy anh chị em và một mặt hàng chỉ bị xóa trong một trong số chúng, thì mặt hàng bị xóa sẽ xuất hiện trở lại trong kết hợp của anh chị em \[37\].  Để ngăn chặn vấn đề này vì thế, một mục không thể bị xóa khỏi cơ sở dữ liệu một cách đơn giản khi nó bị xóa; thay vào đó, hệ thống phải để lại điểm đánh dấu với số phiên bản phù hợp để cho biết mục đó đã bị xóa khi sáp nhập anh chị em. Điểm đánh dấu xóa như vậy được gọi là *bia mộ*. (Trước đây chúng tôi đã thấy bia mộ trong bối cảnh nén khúc gỗ trong “Chỉ mục băm” ở trang 72.)

Vì việc hợp nhất các anh chị em trong mã ứng dụng rất phức tạp và dễ xảy ra lỗi, nên có một số nỗ lực nhằm thiết kế các cấu trúc dữ liệu có thể thực hiện việc hợp nhất này một cách tự động, như đã thảo luận trong “Giải quyết xung đột tự động” trên trang 174. Ví dụ, hỗ trợ kiểu dữ liệu của Riak sử dụng một họ cấu trúc dữ liệu được gọi là CRDT \[38, 39, 55\] có thể tự động hợp nhất các anh chị em theo những cách hợp lý, bao gồm cả việc duy trì việc xóa.

**Vectơ phiên bản** Ví dụ trong Hình 5-13 chỉ sử dụng một bản sao duy nhất.  Thuật toán thay đổi như thế nào khi có nhiều bản sao nhưng không có người dẫn đầu?

Hình 5-13 sử dụng một số phiên bản duy nhất để nắm bắt sự phụ thuộc giữa các hoạt động, nhưng điều đó là không đủ khi có nhiều bản sao chấp nhận ghi đồng thời. Thay vào đó, chúng ta cần sử dụng số phiên bản  *cho mỗi bản sao* cũng như cho mỗi khóa. Mỗi bản sao tăng số phiên bản của riêng nó khi xử lý thao tác ghi và cũng theo dõi số phiên bản mà nó đã thấy từ mỗi bản sao khác. Thông tin này cho biết giá trị nào cần ghi đè và giá trị nào cần giữ làm anh em.

Tập hợp số phiên bản từ tất cả các bản sao được gọi là *vectơ phiên bản* \[56\]. Một vài biến thể của ý tưởng này đang được sử dụng, nhưng thú vị nhất có lẽ là *vector phiên bản chấm* \[57\], được sử dụng trong Riak 2.0 \[58, 59\]. Chúng tôi sẽ không đi sâu vào chi tiết nhưng cách nó hoạt động khá giống với những gì chúng tôi đã thấy trong ví dụ về giỏ hàng của mình. Giống như số phiên bản trong Hình 5-13, vectơ phiên bản được gửi từ bản sao cơ sở dữ liệu đến máy khách khi giá trị được đọc và cần được gửi trở lại cơ sở dữ liệu khi giá trị được ghi sau đó. (Riak mã hóa vectơ phiên bản dưới dạng một chuỗi mà nó gọi là *bối cảnh nhân quả*.) Vectơ phiên bản cho phép cơ sở dữ liệu phân biệt giữa ghi đè và ghi đồng thời.

Ngoài ra, giống như trong ví dụ về bản sao đơn, ứng dụng có thể cần hợp nhất các anh chị em. Cấu trúc vectơ phiên bản đảm bảo rằng việc đọc từ một bản sao là an toàn và sau đó ghi lại vào một bản sao khác. Làm như vậy có thể tạo ra các anh chị em nhưng không có dữ liệu nào bị mất miễn là các anh chị em được hợp nhất một cách chính xác.

**Phiên bản vectơ và đồng hồ vectơ**

*Vectơ phiên bản* đôi khi còn được gọi là *đồng hồ vectơ*, mặc dù chúng không hoàn toàn giống nhau. Sự khác biệt rất nhỏ—vui lòng xem tài liệu tham khảo để biết chi tiết \[57, 60, 61\].  Tóm lại, khi so sánh trạng thái của các bản sao, vectơ phiên bản là cấu trúc dữ liệu phù hợp để sử dụng.

## Tóm tắt

Trong chương này chúng ta đã xem xét vấn đề sao chép.  Việc sao chép có thể phục vụ một số mục đích:

*Tính sẵn sàng cao* Duy trì hệ thống hoạt động ngay cả khi một máy (hoặc một số máy hoặc toàn bộ trung tâm dữ liệu) ngừng hoạt động

*Hoạt động bị ngắt kết nối* Cho phép ứng dụng tiếp tục hoạt động khi mạng bị gián đoạn

*Độ trễ* Đặt dữ liệu gần người dùng về mặt địa lý để người dùng có thể tương tác với nó nhanh hơn

*Khả năng mở rộng* Có thể xử lý khối lượng đọc cao hơn mức mà một máy đơn lẻ có thể xử lý bằng cách thực hiện đọc trên các bản sao Mặc dù mục tiêu đơn giản là giữ một bản sao của cùng một dữ liệu trên nhiều máy nhưng việc sao chép hóa ra lại là một vấn đề cực kỳ phức tạp. Nó đòi hỏi phải suy nghĩ cẩn thận về tính đồng thời và về tất cả những điều có thể sai sót cũng như giải quyết hậu quả của những lỗi đó. Ở mức tối thiểu, chúng ta cần xử lý các nút không khả dụng và tình trạng gián đoạn mạng (và điều đó thậm chí còn chưa tính đến các loại lỗi nguy hiểm hơn, chẳng hạn như hỏng dữ liệu thầm lặng do lỗi phần mềm).

Chúng tôi đã thảo luận ba cách tiếp cận chính để nhân rộng:

*Sao chép đơn lãnh đạo* Khách hàng gửi tất cả các lần ghi vào một nút duy nhất (người dẫn đầu), nút này sẽ gửi một luồng sự kiện thay đổi dữ liệu đến các bản sao khác (người theo dõi). Việc đọc có thể được thực hiện trên bất kỳ bản sao nào, nhưng việc đọc từ những người theo dõi có thể đã cũ. *Sao chép đa lãnh đạo* Khách hàng gửi từng bản ghi đến một trong số các nút lãnh đạo, bất kỳ nút nào trong số đó đều có thể chấp nhận bản ghi. Các nút dẫn đầu gửi các luồng sự kiện thay đổi dữ liệu cho nhau và tới bất kỳ nút theo dõi nào.

*Sao chép không có người lãnh đạo* Khách hàng gửi từng bản ghi đến một số nút và đọc song song từ một số nút để phát hiện và sửa các nút có dữ liệu cũ.

Mỗi cách tiếp cận đều có ưu điểm và nhược điểm. Sự sao chép của một người lãnh đạo đơn lẻ rất phổ biến vì nó khá dễ hiểu và không cần phải lo lắng về giải pháp xung đột. Sự sao chép đa lãnh đạo và không có lãnh đạo có thể mạnh mẽ hơn khi có sự hiện diện của các nút bị lỗi, gián đoạn mạng và độ trễ tăng đột biến—với cái giá là khó lý giải hơn và chỉ cung cấp những đảm bảo về tính nhất quán rất yếu.

Bản sao có thể đồng bộ hoặc không đồng bộ, điều này có ảnh hưởng sâu sắc đến hoạt động của hệ thống khi có lỗi. Mặc dù quá trình sao chép không đồng bộ có thể diễn ra nhanh chóng khi hệ thống chạy trơn tru nhưng điều quan trọng là phải tìm hiểu điều gì sẽ xảy ra khi độ trễ sao chép tăng lên và máy chủ bị lỗi.  Nếu người dẫn đầu không thành công và bạn thăng cấp người theo dõi được cập nhật không đồng bộ thành người dẫn đầu mới thì dữ liệu đã cam kết gần đây có thể bị mất.

Chúng tôi đã xem xét một số hiệu ứng lạ có thể gây ra bởi độ trễ sao chép và chúng tôi đã thảo luận về một số mô hình nhất quán hữu ích để quyết định cách ứng dụng sẽ hoạt động trong độ trễ sao chép:

*Tính nhất quán của việc đọc sau khi ghi* Người dùng phải luôn xem dữ liệu mà họ đã tự gửi ừ.

*Đọc đơn điệu* Sau khi người dùng đã xem dữ liệu tại một thời điểm, sau này họ sẽ không xem dữ liệu từ một thời điểm nào đó trước đó.

*Số lần đọc tiền tố nhất quán* Người dùng sẽ xem dữ liệu ở trạng thái có ý nghĩa nhân quả: ví dụ: xem câu hỏi và câu trả lời theo đúng thứ tự.

Cuối cùng, chúng tôi đã thảo luận về các vấn đề tương tranh vốn có trong các phương pháp sao chép đa đường dẫn và không có đường dẫn: vì chúng cho phép nhiều lần ghi xảy ra đồng thời nên xung đột có thể xảy ra. Chúng tôi đã kiểm tra một thuật toán mà cơ sở dữ liệu có thể sử dụng để xác định xem một thao tác này xảy ra trước một thao tác khác hay chúng xảy ra đồng thời. Chúng tôi cũng đã đề cập đến các phương pháp giải quyết xung đột bằng cách hợp nhất các bản cập nhật đồng thời với nhau.

Trong chương tiếp theo, chúng ta sẽ tiếp tục xem xét dữ liệu được phân phối trên nhiều máy, thông qua phương pháp sao chép: chia một tập dữ liệu lớn thành *phân* *vùng*.

### References

\[1\] Bruce G. Lindsay, Patricia Griffiths Selinger, C. Galtieri, và những người khác: “Ghi chú về Cơ sở dữ liệu phân tán,” Nghiên cứu của IBM, Báo cáo nghiên cứu RJ2571(33471), tháng 7 năm 1979.

\[2\] “Bảo vệ dữ liệu hoạt động của Oracle Bảo vệ và tính khả dụng của dữ liệu theo thời gian thực,” Sách trắng của Oracle, tháng 6 năm 2013.

\[3\] “Luôn bật các nhóm sẵn có,” trong *Sách SQL Server Trực tuyến*, Microsoft, 2012.

\[4\] Lin Qiao, Kapil Surlaker, Shirshanka Das, và những người khác: “Về pha cà phê Espresso tươi: Nền tảng phục vụ dữ liệu phân tán của LinkedIn,” tại *Hội nghị quốc tế* *ACM về quản lý dữ liệu* (SIGMOD), tháng 6 năm 2013.

\[5\] Jun Rao: “Sao chép nội cụm cho Apache Kafka,” tại  *ApacheCon Bắc Mỹ*, tháng 2 năm 2013.

\[6\] “Hàng đợi có tính khả dụng cao” trong *Tài liệu máy chủ RabbitMQ*, Pivotal Software, Inc., 2014.

\[7\] Yoshinori Matsunobu: “Sao chép bán đồng bộ tại Facebook,”  *yoshinori-* *matsunobu.blogspot.co.uk*, ngày 1 tháng 4 năm 2014.

\[8\] Robbert van Renesse và Fred B. Schneider: “Nhân rộng chuỗi để hỗ trợ thông lượng và tính sẵn sàng cao,” tại *Hội nghị chuyên đề USENIX lần thứ 6 về thiết kế và* *triển khai hệ điều hành* (OSDI), tháng 12 năm 2004.

\[9\] Jeff Terrace và Michael J. Freedman: “Lưu trữ đối tượng trên CRAQ: Sao chép chuỗi thông lượng cao cho khối lượng công việc đọc chủ yếu,” tại  *Hội nghị kỹ thuật* *thường niên USENIX* (ATC), tháng 6 năm 2009.

\[10\] Brad Calder, Ju Wang, Aaron Ogus và những người khác: “Bộ lưu trữ Windows Azure: Dịch vụ lưu trữ đám mây có tính sẵn sàng cao với tính nhất quán cao,” tại *Hội* *nghị chuyên đề ACM lần thứ 23 về Nguyên tắc hệ điều hành* (SOSP), tháng 10 năm 2011. \[11\] Andrew Wang: “Bộ lưu trữ Windows Azure,” *umbrant.com*, ngày 4 tháng 2 năm 2016.

\[12\] “Percona Xtrabackup - Tài liệu,” Percona LLC, 2014.

\[13\] Jesse Newland: “Có sẵn GitHub trong tuần này,”  *github.com*, ngày 14 tháng 9 năm 2012.

\[14\] Đánh dấu tôimbriaco: “Thời gian ngừng hoạt động Thứ bảy tuần trước,” *github.com*, ngày 26 tháng 12 năm 2012.

\[15\] John Hugg: “‘Tất cả tham gia’ với Chủ nghĩa xác định về hiệu suất và thử nghiệm trong các hệ thống phân tán,” tại *Vòng lặp kỳ lạ*, tháng 9 năm 2015.

\[16\] Amit Kapila: “WAL Nội bộ của PostgreSQL,” tại  *Hội nghị PostgreSQL* (PGCon), tháng 5 năm 2012.

\[17\] *Sổ tay hướng dẫn nội bộ MySQL*. Oracle, 2014.

\[18\] Yogeshwer Sharma, Philippe Ajoux, Petchean Ang, và những người khác: “Wormhole: Pub-Sub đáng tin cậy để hỗ trợ các dịch vụ Internet được nhân rộng theo địa lý,” tại  *Hội nghị* *chuyên đề USENIX lần thứ 12 về Thiết kế và Triển khai Hệ thống Mạng* (NSDI), tháng 5 năm 2015. \[19\] “Oracle GoldenGate 12c: Truy cập thời gian thực vào thông tin thời gian thực,” Sách trắng của Oracle, tháng 10 năm 2013.

\[20\] Shirshanka Das, Chavdar Botev, Kapil Surlaker, và những người khác: “Tất cả trên xe buýt dữ liệu!” tại *Hội nghị chuyên đề ACM về điện toán đám mây* (SoCC), tháng 10 năm 2012.

\[21\] Greg Sabino Mullane: “Phiên bản 5 của Hệ thống sao chép cơ sở dữ liệu Bucardo,” *blog.endpoint.com*, ngày 23 tháng 6 năm 2014.

\[22\] Werner Vogels: “Cuối cùng nhất quán,”  *Hàng đợi ACM*, tập 6, số 6, trang 14–19, tháng 10 năm 2008. doi:10.1145/1466443.1466448 \[23\] Douglas B. Terry: “Giải thích tính nhất quán của dữ liệu được sao chép thông qua môn bóng chày,” Nghiên cứu của Microsoft, Báo cáo kỹ thuật MSR-TR-2011-137, tháng 10 năm 2011. \[24\] Douglas B. Terry, Alan J. Demers, Karin Petersen, và cộng sự: “Đảm bảo phiên cho dữ liệu được sao chép nhất quán yếu,” tại *Hội nghị quốc tế lần thứ 3 về Hệ thống* *thông tin song song và phân tán* (PDIS), tháng 9 năm 1994. doi:10.1109/PDIS. 1994.331722 \[25\] Terry Pratchett:  *Reaper Man: Tiểu thuyết về thế giới đĩa*.  Victor Gollancz, 1991. ISBN: 978-0-575-04979-6 \[26\] “Máy tái tạo vonfram,” Continuent, Inc., 2014.

\[27\] “Tài liệu BDR 0.10.0,” Nhóm Phát triển Toàn cầu PostgreSQL, *bdr-project.org*, 2015.

\[28\] Robert Hodges: “Nếu bạn \*Phải\* Triển khai bản sao đa chủ, hãy đọc phần này trước,” *scale-out-blog.blogspot.co.uk*, ngày 30 tháng 3 năm 2012.

\[29\] J. Chris Anderson, Jan Lehnardt và Noah Slater:  *CouchDB: Hướng dẫn dứt* *khoát*. O'Reilly Media, 2010. ISBN: 978-0-596-15589-6 \[30\] AppJet, Inc.: “Sổ tay kỹ thuật Etherpad và EasySync,” *github.com*, ngày 26 tháng 3 năm 2011.

\[31\] John Day-Richter: “Có gì khác biệt về Google Documents mới: Giúp cộng tác nhanh chóng,” *googledrive.blogspot.com*, ngày 23 tháng 9 năm 2010.

\[32\] Martin Kleppmann và Alastair R. Beresford: “Một kiểu dữ liệu JSON được sao chép không có xung đột,” arXiv:1608.03960, ngày 13 tháng 8 năm 2016.

\[33\] Frazer Clement: “Sự nhất quán cuối cùng – Phát hiện xung đột,”  *messagepass-* *ing.blogspot.co.uk*, ngày 20 tháng 10 năm 2011.

\[34\] Robert Hodges: “Hiện đại về Sao chép nhiều chủ của MySQL,” tại *Per‐ cona* *Live: Hội nghị & Triển lãm MySQL*, tháng 4 năm 2013.

\[35\] John Daily: “Đồng hồ rất tệ, hoặc Chào mừng bạn đến với thế giới tuyệt vời của các hệ thống phân tán,” *basho.com*, ngày 12 tháng 11 năm 2013.

\[36\] Riley Berton: “Bản sao hai chiều (BDR) trong Postgres có mang tính giao dịch không?,” *sdf.org*, ngày 4 tháng 1 năm 2016.

\[37\] Giuseppe DeCandia, Deniz Hastorun, Madan Jampani, và những người khác: “Dynamo: Kho lưu trữ giá trị khóa có tính sẵn sàng cao của Amazon,” tại *Hội nghị* *chuyên đề ACM lần thứ 21 về Nguyên tắc hệ điều hành* (SOSP), tháng 10 năm 2007.

\[38\] Marc Shapiro, Nuno Preguiça, Carlos Baquero và Marek Zawirski: “Một nghiên cứu toàn diện về các loại dữ liệu được nhân rộng hội tụ và giao hoán,” Báo cáo nghiên cứu INRIA số. 7506, tháng 1 năm 2011.

\[39\] Sam Elliott: “CRDTs: CẬP NHẬT (hoặc có thể chỉ là PUT),” tại *RICON West*, tháng 10 năm 2013.

\[40\] Russell Brown: “Hướng dẫn lừa đảo về CRDT ở Riak,” *Gist.github.com*, ngày 28 tháng 10 năm 2013.

\[41\] Benjamin Farinier, Thomas Gazagnaire và Anil Madhavapeddy: “Cấu trúc dữ liệu liên tục có thể hợp nhất,” tại *Hội nghị tiếng Pháp lần thứ 26 về ngôn ngữ ứng* *dụng* (JFLA), tháng 1 năm 2015.

\[42\] Chengzheng Sun và Clarence Ellis: “Sự chuyển đổi hoạt động trong các biên tập viên nhóm thời gian thực: Các vấn đề, thuật toán và thành tựu,” tại *Hội nghị ACM về* *công việc hợp tác được hỗ trợ bởi máy tính* (CSCW), tháng 11 năm 1998.

\[43\] Lars Hofhansl: “HBASE-7709: Có thể lặp lại vô hạn trong Bản sao chính/bản sao chính,” *issues.apache.org*, ngày 29 tháng 1 năm 2013.

\[44\] David K. Gifford: “Bỏ phiếu có trọng số cho dữ liệu được sao chép,” tại *Hội* *nghị chuyên đề ACM lần thứ 7 về Nguyên tắc hệ điều hành* (SOSP), tháng 12 năm 1979. doi: 10.1145/800215.806583 \[45\] Heidi Howard, Dahlia Malkhi và Alexander Spiegelman: “Paxos linh hoạt: Xem lại giao lộ đại biểu,” *arXiv:1608.06696*, ngày 24 tháng 8 năm 2016.

\[46\] Joseph Blomstedt: “Re: Tuyệt đối nhất quán,” gửi email tới danh sách gửi thư của *riak-users*, *lists.basho.com*, ngày 11 tháng 1 năm 2012.

\[47\]  Joseph  Blomstedt:  “Bringing  Consistency  to  Riak,”  at  *RICON  West*, October 2012.

\[48\]  Peter  Bailis,  Shivaram  Venkataraman,  Michael  J.  Franklin,  et  al.: “Quantifying Eventual Consistency with PBS,” *Communications of the ACM*, volume 57, number 8, pages 93–102, August 2014. doi:10.1145/2632792

\[49\] Jonathan Ellis: “Sự chuyển giao gợi ý hiện đại,” *datastax.com*, ngày 11 tháng 12 năm 2012.

\[50\] “Dự án Voldemort Wiki,” *github.com*, 2013.

\[51\] “Tài liệu về Apache Cassandra 2.0,” DataStax, Inc., 2014.

\[52\] “Riak Enterprise: Sao chép đa trung tâm dữ liệu.”  Sách trắng kỹ thuật, Basho Technologies, Inc., tháng 9 năm 2014.

\[53\] Jonathan Ellis: “Tại sao Cassandra không cần đồng hồ Vector,”  *datastax.com*, ngày 2 tháng 9 năm 2013.

\[54\] Leslie Lamport: “Thời gian, Đồng hồ và Thứ tự các Sự kiện trong Hệ thống Phân tán,” *Truyền thông của ACM*, tập 21, số 7, trang 558–565, tháng 7 năm 1978. doi:10.1145/359545.359563

\[55\] Joel Jacobson: “Riak 2.0: Kiểu dữ liệu,” *blog.joeljacobson.com*, ngày 23 tháng 3 năm 2014.

\[56\] D. Stott Parker Jr., Gerald J. Popek, Gerard Rudisin, và các cộng sự: “Phát hiện sự không nhất quán lẫn nhau trong các hệ thống phân tán,”  *Giao dịch của IEEE về* *Kỹ thuật phần mềm*, tập 9, số 3, trang 240–247, tháng 5 năm 1983. doi:10.1109/TSE.1983.236733 \[57\] Nuno Preguiça, Carlos Baquero, Paulo Sérgio Almeida, và những người khác: “Vectơ phiên bản chấm: Đồng hồ logic để nhân rộng lạc quan,” arXiv:1011.5808, ngày 26 tháng 11 năm 2010.

\[58\] Sean Cribbs: “Lược sử thời gian ở Riak,” tại *RICON*, tháng 10 năm 2014.

\[59\] Russell Brown: “Xem lại Đồng hồ Vector Phần 2: Vectors phiên bản chấm,” *basho.com*, ngày 10 tháng 11 năm 2015.

\[60\] Carlos Baquero: “Vectơ phiên bản không phải là đồng hồ vectơ,”  *haslab.word‐* *press.com*, ngày 8 tháng 7 năm 2011.

\[61\] Reinhard Schwarz và Friedemann Mattern: “Phát hiện mối quan hệ nhân quả trong tính toán phân tán: Tìm kiếm chén thánh,” *Tính toán phân tán*, tập 7, số 3, trang 149–174, tháng 3 năm 1994. doi:10.1007/BF02277859

![Hình](/img/p220-54.jpg)

